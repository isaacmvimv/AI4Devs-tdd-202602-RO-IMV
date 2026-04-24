/* Singleton compartido por todos los `new PrismaClient()` de los modelos de dominio. */
// eslint-disable-next-line no-var
var mockPrismaSingleton: {
    candidate: { create: jest.Mock; update: jest.Mock; findUnique: jest.Mock };
    education: { create: jest.Mock; update: jest.Mock };
    workExperience: { create: jest.Mock; update: jest.Mock };
    resume: { create: jest.Mock };
};

jest.mock('@prisma/client', () => {
    const actual = jest.requireActual('@prisma/client');
    mockPrismaSingleton = {
        candidate: {
            create: jest.fn(),
            update: jest.fn(),
            findUnique: jest.fn(),
        },
        education: {
            create: jest.fn(),
            update: jest.fn(),
        },
        workExperience: {
            create: jest.fn(),
            update: jest.fn(),
        },
        resume: {
            create: jest.fn(),
        },
    };
    return {
        ...actual,
        PrismaClient: jest.fn(() => mockPrismaSingleton),
    };
});

import { addCandidate } from '../application/services/candidateService';

describe('addCandidate con Prisma mockeado', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockPrismaSingleton.candidate.create.mockResolvedValue({
            id: 42,
            firstName: 'Ana',
            lastName: 'Ruiz',
            email: 'ana@example.com',
            phone: null,
            address: null,
        });
        mockPrismaSingleton.education.create.mockResolvedValue({ id: 1 });
        mockPrismaSingleton.workExperience.create.mockResolvedValue({ id: 1 });
        mockPrismaSingleton.resume.create.mockResolvedValue({ id: 1 });
    });

    it('guarda candidato mínimo y solo invoca candidate.create', async () => {
        const payload = {
            firstName: 'Ana',
            lastName: 'Ruiz',
            email: 'ana@example.com',
        };
        const result = await addCandidate(payload);
        expect(mockPrismaSingleton.candidate.create).toHaveBeenCalledTimes(1);
        expect(result.id).toBe(42);
        expect(mockPrismaSingleton.education.create).not.toHaveBeenCalled();
    });

    it('mapea P2002 a mensaje de email duplicado', async () => {
        mockPrismaSingleton.candidate.create.mockRejectedValueOnce({ code: 'P2002' });
        const payload = {
            firstName: 'Ana',
            lastName: 'Ruiz',
            email: 'dup@example.com',
        };
        await expect(addCandidate(payload)).rejects.toThrow('The email already exists in the database');
    });

    it('propaga error genérico de candidate.create', async () => {
        mockPrismaSingleton.candidate.create.mockRejectedValueOnce(new Error('connection reset'));
        const payload = {
            firstName: 'Ana',
            lastName: 'Ruiz',
            email: 'ana@example.com',
        };
        await expect(addCandidate(payload)).rejects.toThrow('connection reset');
    });

    it('tras crear candidato, persiste educación con candidateId devuelto', async () => {
        const payload = {
            firstName: 'Ana',
            lastName: 'Ruiz',
            email: 'ana@example.com',
            educations: [
                {
                    institution: 'UB',
                    title: 'Informática',
                    startDate: '2018-09-01',
                    endDate: '2022-06-30',
                },
            ],
        };
        await addCandidate(payload);
        expect(mockPrismaSingleton.candidate.create).toHaveBeenCalledTimes(1);
        expect(mockPrismaSingleton.education.create).toHaveBeenCalledTimes(1);
        const createArg = mockPrismaSingleton.education.create.mock.calls[0][0] as {
            data: { candidateId: number };
        };
        expect(createArg.data.candidateId).toBe(42);
    });

    it('no trata P2002 de education.create como email duplicado', async () => {
        mockPrismaSingleton.education.create.mockRejectedValueOnce({ code: 'P2002' });
        const payload = {
            firstName: 'Ana',
            lastName: 'Ruiz',
            email: 'ana@example.com',
            educations: [
                {
                    institution: 'UB',
                    title: 'Informática',
                    startDate: '2018-09-01',
                    endDate: '2022-06-30',
                },
            ],
        };
        let caught: Error | undefined;
        try {
            await addCandidate(payload);
        } catch (e: unknown) {
            caught = e instanceof Error ? e : new Error(String(e));
        }
        expect(caught).toBeDefined();
        expect(caught!.message).not.toMatch(/email already exists/i);
    });
});
