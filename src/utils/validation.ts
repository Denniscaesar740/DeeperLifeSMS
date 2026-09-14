// DL Schools Management System — Enterprise Validation Engine (Ghana)
// Handles validation rules, regex patterns, sanitization, and real-time field checking

export interface ValidationResult {
    isValid: boolean;
    error: string | null;
}

// 1. Ghana Mobile Phone Number Validation
// Validates 10-digit local format (e.g. 0241234567, 0551234567, 0201234567) or international format (+233241234567)
export function validateGhanaPhone(phone: string): ValidationResult {
    if (!phone || !phone.trim()) {
        return { isValid: false, error: 'Phone number is required' };
    }
    const cleaned = phone.trim().replace(/\s+/g, '');

    // Check local Ghana 10-digit format (02x, 05x, 03x)
    const localRegex = /^0(2[0346789]|5[03456789]|3[0-9])[0-9]{7}$/;
    // Check international +233 format
    const intlRegex = /^\+233(2[0346789]|5[03456789]|3[0-9])[0-9]{7}$/;

    if (localRegex.test(cleaned) || intlRegex.test(cleaned)) {
        return { isValid: true, error: null };
    }
    return {
        isValid: false,
        error: 'Invalid Ghana phone number (e.g. 0241234567 or +233241234567)',
    };
}

// 2. Email Address Validation
export function validateEmail(email: string): ValidationResult {
    if (!email || !email.trim()) {
        return { isValid: false, error: 'Email address is required' };
    }
    const cleaned = email.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (emailRegex.test(cleaned)) {
        return { isValid: true, error: null };
    }
    return { isValid: false, error: 'Please enter a valid email address (e.g. user@school.edu.gh)' };
}

// 3. Ghana Card (NIA National ID) Validation
// Format: GHA-123456789-0
export function validateGhanaCard(cardNo: string): ValidationResult {
    if (!cardNo || !cardNo.trim()) {
        return { isValid: false, error: 'Ghana Card ID is required' };
    }
    const cleaned = cardNo.trim().toUpperCase();
    const cardRegex = /^GHA-[0-9]{9}-[0-9]{1}$/;

    if (cardRegex.test(cleaned)) {
        return { isValid: true, error: null };
    }
    return {
        isValid: false,
        error: 'Invalid Ghana Card number format. Use GHA-123456789-0',
    };
}

// 4. Ghana Tax Identification Number (TIN) / GRA ID Validation
// Format: P0012345678 or 11/13 digit numeric tax ID
export function validateGhanaTIN(tin: string): ValidationResult {
    if (!tin || !tin.trim()) {
        return { isValid: false, error: 'Tax Identification Number (TIN) is required' };
    }
    const cleaned = tin.trim().toUpperCase();
    const tinRegex = /^(P[0-9]{10}|[0-9]{11,13})$/;

    if (tinRegex.test(cleaned)) {
        return { isValid: true, error: null };
    }
    return { isValid: false, error: 'Invalid GRA TIN format (e.g. P0012345678)' };
}

// 5. Full Name Validation (First Name, Last Name, Surname)
export function validateName(name: string, fieldLabel = 'Name'): ValidationResult {
    if (!name || !name.trim()) {
        return { isValid: false, error: `${fieldLabel} is required` };
    }
    const cleaned = name.trim();
    if (cleaned.length < 2) {
        return { isValid: false, error: `${fieldLabel} must be at least 2 characters` };
    }
    if (cleaned.length > 60) {
        return { isValid: false, error: `${fieldLabel} cannot exceed 60 characters` };
    }
    // Allow letters, spaces, hyphens, apostrophes
    const nameRegex = /^[a-zA-ZÀ-ÖØ-öø-ÿ\s'-]+$/;
    if (!nameRegex.test(cleaned)) {
        return { isValid: false, error: `${fieldLabel} can only contain letters, spaces, hyphens, and apostrophes` };
    }
    return { isValid: true, error: null };
}

// 6. Currency / GHS Amount Validation
export function validateAmount(amount: number | string, min = 0.01, max = 1000000): ValidationResult {
    if (amount === undefined || amount === null || amount === '') {
        return { isValid: false, error: 'Amount is required' };
    }
    const num = typeof amount === 'number' ? amount : parseFloat(amount);
    if (isNaN(num)) {
        return { isValid: false, error: 'Please enter a valid numeric amount' };
    }
    if (num < min) {
        return { isValid: false, error: `Amount must be at least GHS ${min.toFixed(2)}` };
    }
    if (num > max) {
        return { isValid: false, error: `Amount cannot exceed GHS ${max.toLocaleString()}` };
    }
    return { isValid: true, error: null };
}

// 7. Academic Assessment Score Validation (0 to 100%)
export function validateAcademicScore(score: number | string): ValidationResult {
    if (score === undefined || score === null || score === '') {
        return { isValid: false, error: 'Score is required' };
    }
    const num = typeof score === 'number' ? score : parseFloat(score);
    if (isNaN(num)) {
        return { isValid: false, error: 'Score must be a number' };
    }
    if (num < 0 || num > 100) {
        return { isValid: false, error: 'Score must be between 0 and 100' };
    }
    return { isValid: true, error: null };
}

// 8. Student Age & Birth Date Validation
export function validateDateOfBirth(dob: string, minAge = 2, maxAge = 30): ValidationResult {
    if (!dob || !dob.trim()) {
        return { isValid: false, error: 'Date of Birth is required' };
    }
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) {
        return { isValid: false, error: 'Invalid date format' };
    }

    const today = new Date();
    if (birthDate > today) {
        return { isValid: false, error: 'Date of Birth cannot be in the future' };
    }

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    if (age < minAge) {
        return { isValid: false, error: `Student must be at least ${minAge} years old` };
    }
    if (age > maxAge) {
        return { isValid: false, error: `Student age cannot exceed ${maxAge} years` };
    }

    return { isValid: true, error: null };
}

// 9. Password Strength & Security Validation
export function validatePassword(password: string): ValidationResult & { strength: 'weak' | 'medium' | 'strong' } {
    if (!password) {
        return { isValid: false, error: 'Password is required', strength: 'weak' };
    }
    if (password.length < 8) {
        return { isValid: false, error: 'Password must be at least 8 characters long', strength: 'weak' };
    }

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    const matchCount = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;

    if (matchCount < 2) {
        return {
            isValid: false,
            error: 'Password must contain a mix of uppercase, lowercase, numbers, or symbols',
            strength: 'weak',
        };
    }

    const strength = matchCount >= 4 && password.length >= 10 ? 'strong' : 'medium';
    return { isValid: true, error: null, strength };
}

// 10. Generic Required Field Validation
export function validateRequired(value: any, fieldLabel = 'Field'): ValidationResult {
    if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) {
        return { isValid: false, error: `${fieldLabel} is required` };
    }
    return { isValid: true, error: null };
}

// 11. XSS Input Sanitization
export function sanitizeInput(input: string): string {
    if (!input) return '';
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

// 12. Complete Form Validator Helper
export interface FormSchema {
    [field: string]: (value: any) => ValidationResult;
}

export function validateForm(formData: Record<string, any>, schema: FormSchema): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};
    let isValid = true;

    for (const field of Object.keys(schema)) {
        const value = formData[field];
        const result = schema[field](value);
        if (!result.isValid && result.error) {
            errors[field] = result.error;
            isValid = false;
        }
    }

    return { isValid, errors };
}

// 13. WAEC Grading System Calculator
export function calculateWaecGrade(totalScore: number): { grade: string; remark: string } {
    if (totalScore >= 80) return { grade: 'A1', remark: 'Excellent mastery of concepts' };
    if (totalScore >= 75) return { grade: 'B2', remark: 'Very Good performance' };
    if (totalScore >= 70) return { grade: 'B3', remark: 'Good performance' };
    if (totalScore >= 65) return { grade: 'C4', remark: 'Credit performance' };
    if (totalScore >= 60) return { grade: 'C5', remark: 'Credit performance' };
    if (totalScore >= 55) return { grade: 'C6', remark: 'Credit performance' };
    if (totalScore >= 50) return { grade: 'D7', remark: 'Pass' };
    if (totalScore >= 45) return { grade: 'E8', remark: 'Pass' };
    return { grade: 'F9', remark: 'Fail - Requires Remedial Support' };
}



