import React, { useState, useRef, useEffect } from 'react';
import { Printer, Download, ChevronDown, FileSpreadsheet, FileText } from 'lucide-react';

interface ExportPrintButtonProps {
    onExportCSV?: () => void;
    onPrintPDF?: () => void;
    label?: string;
    variant?: 'primary' | 'secondary' | 'emerald' | 'amber' | 'slate' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    showBoth?: boolean;
}

export const ExportPrintButton: React.FC<ExportPrintButtonProps> = ({
    onExportCSV,
    onPrintPDF,
    label = 'Export / Print',
    variant = 'slate',
    size = 'sm',
    showBoth = true
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getVariantClasses = () => {
        switch (variant) {
            case 'emerald':
                return 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-sm';
            case 'amber':
                return 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm';
            case 'slate':
                return 'bg-slate-800 hover:bg-slate-900 text-white shadow-sm';
            case 'outline':
                return 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700';
            case 'secondary':
                return 'bg-sky-800 hover:bg-sky-900 text-white shadow-sm';
            default:
                return 'bg-pink-600 hover:bg-pink-700 text-white shadow-sm';
        }
    };

    const getSizeClasses = () => {
        switch (size) {
            case 'sm':
                return 'px-3 py-1.5 text-xs rounded-xl';
            case 'lg':
                return 'px-5 py-2.5 text-sm font-bold rounded-2xl';
            default:
                return 'px-4 py-2 text-xs font-bold rounded-xl';
        }
    };

    // If only one action is available, execute it directly without dropdown
    if (!showBoth) {
        if (onPrintPDF) {
            return (
                <button
                    type="button"
                    onClick={onPrintPDF}
                    className={`inline-flex items-center gap-1.5 font-bold transition cursor-pointer ${getVariantClasses()} ${getSizeClasses()}`}
                >
                    <Printer className="w-3.5 h-3.5" />
                    {label}
                </button>
            );
        }
        if (onExportCSV) {
            return (
                <button
                    type="button"
                    onClick={onExportCSV}
                    className={`inline-flex items-center gap-1.5 font-bold transition cursor-pointer ${getVariantClasses()} ${getSizeClasses()}`}
                >
                    <Download className="w-3.5 h-3.5" />
                    {label}
                </button>
            );
        }
    }

    return (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            <div className="inline-flex rounded-xl shadow-sm">
                <button
                    type="button"
                    onClick={() => {
                        if (onPrintPDF) onPrintPDF();
                        else if (onExportCSV) onExportCSV();
                    }}
                    className={`inline-flex items-center gap-1.5 font-bold rounded-l-xl transition cursor-pointer ${getVariantClasses()} ${getSizeClasses()}`}
                >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{label}</span>
                </button>
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className={`px-2 py-1.5 border-l border-white/20 rounded-r-xl font-bold transition cursor-pointer ${getVariantClasses()} ${getSizeClasses()}`}
                    title="Export Options"
                >
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
            </div>

            {isOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden text-xs py-1 animate-in fade-in zoom-in-95">
                    {onExportCSV && (
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                onExportCSV();
                            }}
                            className="w-full px-3.5 py-2.5 text-left font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition"
                        >
                            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                            <span>Export Excel CSV</span>
                        </button>
                    )}
                    {onPrintPDF && (
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                onPrintPDF();
                            }}
                            className="w-full px-3.5 py-2.5 text-left font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition"
                        >
                            <FileText className="w-4 h-4 text-sky-600" />
                            <span>Print Report (PDF)</span>
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
