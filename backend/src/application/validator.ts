const NAME_REGEX = /^[a-zA-ZñÑáéíóúÁÉÍÓÚ \-'.]+$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const SPANISH_MOBILE_REGEX = /^(6|7|9)\d{8}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/** Digits only; strips leading country code 34 when present (e.g. +34 612 345 678). */
const normalizeSpanishMobileDigits = (phone: string): string => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length >= 11 && digits.startsWith('34')) {
        return digits.slice(-9);
    }
    return digits;
};

//Length validations according to the database schema

const validateName = (name: string) => {
    if (!name || name.length < 2 || name.length > 100 || !NAME_REGEX.test(name)) {
        throw new Error('Invalid name');
    }
};

const validateEmail = (email: string) => {
    if (!email || !EMAIL_REGEX.test(email)) {
        throw new Error('Invalid email');
    }
};

/** Returns normalized 9-digit Spanish mobile, or undefined if empty (for persistence under VARCHAR(15)). */
export const normalizeCandidatePhone = (phone: string | undefined): string | undefined => {
    if (phone === undefined || phone === null || String(phone).trim() === '') {
        return undefined;
    }
    const normalized = normalizeSpanishMobileDigits(String(phone));
    if (!SPANISH_MOBILE_REGEX.test(normalized)) {
        throw new Error('Invalid phone');
    }
    return normalized;
};

const validateDate = (date: string) => {
    if (!date || !DATE_REGEX.test(date)) {
        throw new Error('Invalid date');
    }
};

const validateAddress = (address: string) => {
    if (address && address.length > 100) {
        throw new Error('Invalid address');
    }
};

const hasMeaningfulDate = (value: unknown): boolean => {
    if (value === undefined || value === null) return false;
    if (value instanceof Date) return !Number.isNaN(value.getTime());
    if (typeof value === 'string') return value.trim() !== '';
    return true;
};

const isEducationRowEmpty = (education: any): boolean => {
    const institution = String(education.institution ?? '').trim();
    const title = String(education.title ?? '').trim();
    return (
        !institution &&
        !title &&
        !hasMeaningfulDate(education.startDate) &&
        !hasMeaningfulDate(education.endDate)
    );
};

const isExperienceRowEmpty = (experience: any): boolean => {
    const company = String(experience.company ?? '').trim();
    const position = String(experience.position ?? '').trim();
    const description = String(experience.description ?? '').trim();
    return (
        !company &&
        !position &&
        !description &&
        !hasMeaningfulDate(experience.startDate) &&
        !hasMeaningfulDate(experience.endDate)
    );
};

const validateEducation = (education: any) => {
    if (!education.institution || education.institution.length > 100) {
        throw new Error('Invalid institution');
    }

    if (!education.title || education.title.length > 250) {
        throw new Error('Invalid title');
    }

    validateDate(education.startDate);

    if (education.endDate && !DATE_REGEX.test(education.endDate)) {
        throw new Error('Invalid end date');
    }
};

const validateExperience = (experience: any) => {
    if (!experience.company || experience.company.length > 100) {
        throw new Error('Invalid company');
    }

    if (!experience.position || experience.position.length > 100) {
        throw new Error('Invalid position');
    }

    if (experience.description && experience.description.length > 200) {
        throw new Error('Invalid description');
    }

    validateDate(experience.startDate);

    if (experience.endDate && !DATE_REGEX.test(experience.endDate)) {
        throw new Error('Invalid end date');
    }
};

const validateCV = (cv: any) => {
    if (typeof cv !== 'object' || !cv.filePath || typeof cv.filePath !== 'string' || !cv.fileType || typeof cv.fileType !== 'string') {
        throw new Error('Invalid CV data');
    }
};

export const validateCandidateData = (data: any) => {
    if (data.id) {
        // If id is provided, we are editing an existing candidate, so fields are not mandatory
        return;
    }

    validateName(data.firstName); 
    validateName(data.lastName); 
    validateEmail(data.email);
    const normalizedPhone = normalizeCandidatePhone(data.phone);
    if (normalizedPhone !== undefined) {
        data.phone = normalizedPhone;
    } else {
        data.phone = undefined;
    }
    validateAddress(data.address);

    if (data.educations) {
        data.educations = data.educations.filter((e: any) => !isEducationRowEmpty(e));
        for (const education of data.educations) {
            validateEducation(education);
        }
    }

    if (data.workExperiences) {
        data.workExperiences = data.workExperiences.filter((e: any) => !isExperienceRowEmpty(e));
        for (const experience of data.workExperiences) {
            validateExperience(experience);
        }
    }

    if (data.cv && Object.keys(data.cv).length > 0) {
        validateCV(data.cv);
    }
};