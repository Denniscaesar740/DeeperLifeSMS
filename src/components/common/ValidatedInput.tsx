import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { ValidationResult } from '../../utils/validation';

interface ValidatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    value: string;
    onValueChange: (val: string) => void;
    validator?: (val: string) => ValidationResult;
    helperText?: string;
    required?: boolean;
    showSuccessState?: boolean;
    containerClassName?: string;
}

export const ValidatedInput: React.FC<ValidatedInputProps> = ({
    label,
    value,
    onValueChange,
    validator,
    helperText,
    required = false,
    showSuccessState = true,
    containerClassName = '',
    type = 'text',
    disabled = false,
    placeholder,
    maxLength,
    ...rest
}) => {
    const [touched, setTouched] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Compute validation state
    const validation: ValidationResult = touched && validator
        ? validator(value)
        : { isValid: true, error: null };

    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    const hasError = touched && !validation.isValid;
    const isSuccess = touched && showSuccessState && validation.isValid && value.trim().length > 0;

    return (
        <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
            <label className="text-xs font-semibold text-gray-700 tracking-wide flex justify-between items-center">
                <span>
                    {label} {required && <span className="text-red-500 font-bold">*</span>}
                </span>
                {maxLength && (
                    <span className="text-[10px] text-gray-400 font-normal">
                        {value.length}/{maxLength}
                    </span>
                )}
            </label>

            <div className="relative flex items-center">
                <input
                    {...rest}
                    type={inputType}
                    value={value}
                    disabled={disabled}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    onChange={(e) => {
                        onValueChange(e.target.value);
                    }}
                    onBlur={() => setTouched(true)}
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border transition-all duration-200 focus:outline-none ${disabled
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : hasError
                                ? 'border-red-400 bg-red-50/30 text-red-900 focus:ring-2 focus:ring-red-200'
                                : isSuccess
                                    ? 'border-emerald-400 bg-emerald-50/20 text-gray-900 focus:ring-2 focus:ring-emerald-200'
                                    : 'border-gray-200 bg-white text-gray-900 focus:border-[#0284c7] focus:ring-2 focus:ring-sky-100'
                        }`}
                />

                {/* Status Indicator & Password Toggle Icons */}
                <div className="absolute right-3 flex items-center gap-2 pointer-events-none">
                    {hasError && <AlertCircle className="w-4 h-4 text-red-500 animate-bounce" />}
                    {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                </div>

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 p-1 text-gray-400 hover:text-gray-600 focus:outline-none"
                        tabIndex={-1}
                    >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                )}
            </div>

            {/* Error Message */}
            {hasError && (
                <p className="text-[11px] font-medium text-red-600 flex items-center gap-1 mt-0.5">
                    <span>⚠️</span> {validation.error}
                </p>
            )}

            {/* Helper Text */}
            {!hasError && helperText && (
                <p className="text-[11px] text-gray-500 mt-0.5">{helperText}</p>
            )}
        </div>
    );
};
