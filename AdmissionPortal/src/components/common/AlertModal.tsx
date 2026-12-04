import React from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

interface AlertModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
}

export const AlertModal: React.FC<AlertModalProps> = ({
    isOpen,
    onClose,
    title,
    message,
    type = 'info'
}) => {
    if (!isOpen) return null;

    const icons = {
        info: <Info className="w-8 h-8 text-blue-500" />,
        success: <CheckCircle2 className="w-8 h-8 text-green-500" />,
        warning: <AlertTriangle className="w-8 h-8 text-amber-500" />,
        error: <XCircle className="w-8 h-8 text-red-500" />
    };

    const buttonColors = {
        info: 'bg-blue-600 hover:bg-blue-700 text-white',
        success: 'bg-green-600 hover:bg-green-700 text-white',
        warning: 'bg-amber-600 hover:bg-amber-700 text-white',
        error: 'bg-red-600 hover:bg-red-700 text-white'
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl transform transition-all animate-scale-up border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-2 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                        {icons[type]}
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                    {message}
                </p>
                <div className="flex justify-end">
                    <button
                        onClick={onClose}
                        className={`px-5 py-2.5 rounded-xl font-semibold transition-all shadow-md active:scale-95 ${buttonColors[type]}`}
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
};
