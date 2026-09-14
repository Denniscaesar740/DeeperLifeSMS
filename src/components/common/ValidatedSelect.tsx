import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { ValidationResult } from '../../utils/validation';

interface Option {
    label: string;
    value: string;
}

interface ValidatedSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    value: string;
    options: Option[];
    onValueChange: (val: string) => void;
    validator?: (val: string) => ValidationResult;
    helperText?: string;
    required?: boolean;
    placeholder?: string;
    containerClassName?: string;
}

export const ValidatedSelect: React.FC<ValidatedSelectProps> = ({
    label,
    value,
    options,
    onValueChange,
    validator,
    helperText,
    required = false,
    placeholder = '-- Select Option --',
    containerClassName = '',
    disabled = false,
    ...rest
}) => {
    const [touched, setTouched] = useState(false);

    const validation: ValidationResult = touched && validator
        ? validator(value)
        : { isValid: true, error: null };

    const hasError = touched && !validation.isValid;
    const isSuccess = touched && validation.isValid && value.length > 0;

    return (
        <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
            <label className="text-xs font-semibold text-gray-700 tracking-wide">
                {label} {required && <span className="text-red-500 font-bold">*</span>}
            </label>

            <div className="relative flex items-center">
                <select
                    {...rest}
                    value={value}
                    disabled={disabled}
                    onChange={(e) => onValueChange(e.target.value)}
                    onBlur={() => setTouched(true)}
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border appearance-none transition-all duration-200 focus:outline-none ${disabled
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : hasError
                                ? 'border-red-400 bg-red-50/30 text-red-900 focus:ring-2 focus:ring-red-200'
                                : isSuccess
                                    ? 'border-emerald-400 bg-emerald-50/20 text-gray-900 focus:ring-2 focus:ring-emerald-200'
                                    : 'border-gray-200 bg-white text-gray-900 focus:border-[#0284c7] focus:ring-2 focus:ring-sky-100'
                        }`}
                >
                    <option value="" disabled>
                        {placeholder}
                    </option>
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>

                <div className="absolute right-3 flex items-center gap-2 pointer-events-none">
                    {hasError && <AlertCircle className="w-4 h-4 text-red-500" />}
                    {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                </div>
            </div>

            {hasError && (
                <p className="text-[11px] font-medium text-red-600 flex items-center gap-1 mt-0.5">
                    <span>⚠️</span> {validation.error}
                </p>
            )}

            {!hasError && helperText && (
                <p className="text-[11px] text-gray-500 mt-0.5">{helperText}</p>
            )}
        </div>
    );
};
