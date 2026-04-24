import { validateCandidateData } from '../application/validator';

describe('validateCandidateData', () => {
    const minimalValid = () => ({
        firstName: 'María',
        lastName: 'García-López',
        email: 'maria.garcia@example.com',
    });

    it('acepta candidato mínimo válido sin teléfono ni colecciones', () => {
        const data = minimalValid();
        expect(() => validateCandidateData(data)).not.toThrow();
    });

    it('omite validación obligatoria cuando viene id (edición)', () => {
        const data = { id: 1, firstName: '', lastName: '', email: 'no-es-email' };
        expect(() => validateCandidateData(data)).not.toThrow();
    });

    it('rechaza email sin formato válido', () => {
        const data = { ...minimalValid(), email: 'sinarroba.com' };
        expect(() => validateCandidateData(data)).toThrow('Invalid email');
    });

    it('acepta email con espacios extremos tras normalizar', () => {
        const data = { ...minimalValid(), email: '  maria.garcia@example.com  ' };
        expect(() => validateCandidateData(data)).not.toThrow();
        expect(data.email).toBe('maria.garcia@example.com');
    });

    it('rechaza nombre con dígitos', () => {
        const data = { ...minimalValid(), firstName: 'Juan2' };
        expect(() => validateCandidateData(data)).toThrow('Invalid name');
    });

    it('normaliza teléfono móvil con prefijo +34', () => {
        const data = { ...minimalValid(), phone: '+34 612 345 678' };
        validateCandidateData(data);
        expect(data.phone).toBe('612345678');
    });

    it('rechaza teléfono que no es móvil español válido', () => {
        const data = { ...minimalValid(), phone: '512345678' };
        expect(() => validateCandidateData(data)).toThrow('Invalid phone');
    });

    it('filtra filas de educación vacías y valida el resto', () => {
        const data = {
            ...minimalValid(),
            educations: [
                { institution: '', title: '', startDate: '', endDate: '' },
                {
                    institution: 'Universidad',
                    title: 'Grado',
                    startDate: '2020-01-01',
                    endDate: '2024-06-30',
                },
            ],
        };
        expect(() => validateCandidateData(data)).not.toThrow();
        expect(data.educations).toHaveLength(1);
    });
});
