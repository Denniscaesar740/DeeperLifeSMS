import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ConfirmationModal, ConfirmationModalProps } from '../components/common/ConfirmationModal';
import { AlertModal, AlertModalProps } from '../components/common/AlertModal';

interface ShowAlertOptions {
    title?: string;
    message: string;
    variant?: 'success' | 'error' | 'warning' | 'info';
    buttonText?: string;
    onDismiss?: () => void;
}

interface ShowConfirmOptions {
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info' | 'success';
    onConfirm: () => void | Promise<void>;
    onCancel?: () => void;
}

interface ModalContextType {
    showAlert: (options: ShowAlertOptions) => void;
    showConfirm: (options: ShowConfirmOptions) => void;
    closeAllModals: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // Alert Modal State
    const [alertState, setAlertState] = useState<Omit<AlertModalProps, 'onClose'> & { isOpen: boolean; onDismiss?: () => void } | null>(null);

    // Confirm Modal State
    const [confirmState, setConfirmState] = useState<Omit<ConfirmationModalProps, 'onClose' | 'onConfirm'> & {
        isOpen: boolean;
        onConfirm: () => void | Promise<void>;
        onCancel?: () => void;
    } | null>(null);

    const [isConfirmLoading, setIsConfirmLoading] = useState(false);

    const showAlert = ({ title, message, variant = 'info', buttonText, onDismiss }: ShowAlertOptions) => {
        setAlertState({
            isOpen: true,
            title,
            message,
            variant,
            buttonText,
            onDismiss,
        });
    };

    const showConfirm = ({ title, message, confirmText, cancelText, variant = 'warning', onConfirm, onCancel }: ShowConfirmOptions) => {
        setConfirmState({
            isOpen: true,
            title,
            message,
            confirmText,
            cancelText,
            variant,
            onConfirm,
            onCancel,
        });
    };

    const handleAlertClose = () => {
        if (alertState?.onDismiss) {
            alertState.onDismiss();
        }
        setAlertState(null);
    };

    const handleConfirmClose = () => {
        if (confirmState?.onCancel) {
            confirmState.onCancel();
        }
        setConfirmState(null);
        setIsConfirmLoading(false);
    };

    const handleConfirmExecute = async () => {
        if (!confirmState?.onConfirm) return;
        try {
            setIsConfirmLoading(true);
            await confirmState.onConfirm();
        } catch (err) {
            console.error('Confirmation handler error:', err);
        } finally {
            setIsConfirmLoading(false);
            setConfirmState(null);
        }
    };

    const closeAllModals = () => {
        setAlertState(null);
        setConfirmState(null);
        setIsConfirmLoading(false);
    };

    return (
        <ModalContext.Provider value={{ showAlert, showConfirm, closeAllModals }}>
            {children}

            {/* Global Alert Modal instance */}
            {alertState && (
                <AlertModal
                    isOpen={alertState.isOpen}
                    onClose={handleAlertClose}
                    title={alertState.title}
                    message={alertState.message}
                    variant={alertState.variant}
                    buttonText={alertState.buttonText}
                />
            )}

            {/* Global Confirmation Modal instance */}
            {confirmState && (
                <ConfirmationModal
                    isOpen={confirmState.isOpen}
                    onClose={handleConfirmClose}
                    onConfirm={handleConfirmExecute}
                    title={confirmState.title}
                    message={confirmState.message}
                    confirmText={confirmState.confirmText}
                    cancelText={confirmState.cancelText}
                    variant={confirmState.variant}
                    isLoading={isConfirmLoading}
                />
            )}
        </ModalContext.Provider>
    );
};

export const useModal = (): ModalContextType => {
    const context = useContext(ModalContext);
    if (!context) {
        throw new Error('useModal must be used within a ModalProvider');
    }
    return context;
};
