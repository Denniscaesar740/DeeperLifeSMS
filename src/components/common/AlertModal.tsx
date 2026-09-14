import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export interface AlertModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    message: string;
    buttonText?: string;
    variant?: 'success' | 'error' | 'warning' | 'info';
}

export const AlertModal: React.FC<AlertModalProps> = ({
    isOpen,
    onClose,
    title = 'Notification',
    message,
    buttonText = 'Understand & Dismiss',
    variant = 'info',
}) => {
    if (!isOpen) return null;

    const variantStyles = {
        success: {
            iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
            buttonBg: 'bg-emerald-600 hover:bg-emerald-700 text-white',
            icon: CheckCircle2,
            defaultTitle: 'Success!',
        },
        error: {
            iconBg: 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
            buttonBg: 'bg-rose-600 hover:bg-rose-700 text-white',
            icon: AlertCircle,
            defaultTitle: 'Attention Required',
        },
        warning: {
            iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
            buttonBg: 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-black',
            icon: AlertTriangle,
            defaultTitle: 'Warning',
        },
        info: {
            iconBg: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
            buttonBg: 'bg-indigo-600 hover:bg-indigo-700 text-white',
            icon: Info,
            defaultTitle: 'Information',
        },
    };

    const currentVariant = variantStyles[variant] || variantStyles.info;
    const IconComponent = currentVariant.icon;
    const displayTitle = title || currentVariant.defaultTitle;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div
                className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in zoom-in-95 duration-200 font-sans"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Top Icon & Close */}
                <div className="flex items-start justify-between">
                    <div className={`p-3 rounded-2xl ${currentVariant.iconBg}`}>
                        <IconComponent className="h-6 w-6" />
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Body Content */}
                <div className="space-y-2">
                    <h3 className="font-serif text-xl font-extrabold text-slate-900 dark:text-white">
                        {displayTitle}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {message}
                    </p>
                </div>

                {/* Dismiss Action */}
                <div className="pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className={`w-full py-3 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer ${currentVariant.buttonBg}`}
                    >
                        {buttonText}
                    </button>
                </div>
            </div>
        </div>
    );
};
