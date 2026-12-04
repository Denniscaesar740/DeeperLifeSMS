import React, { createContext, useContext, useState } from 'react';

interface ModalContextType {
    showAlert: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
    showConfirm: (title: string, message: string, onConfirm: () => void, type?: 'warning' | 'danger') => void;
    hideModal: () => void;
    modalState: {
        isOpen: boolean;
        type: 'alert' | 'confirm';
        title: string;
        message: string;
        alertType?: 'info' | 'success' | 'warning' | 'error';
        confirmType?: 'warning' | 'danger';
        onConfirm?: () => void;
    };
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [modalState, setModalState] = useState<{
        isOpen: boolean;
        type: 'alert' | 'confirm';
        title: string;
        message: string;
        alertType?: 'info' | 'success' | 'warning' | 'error';
        confirmType?: 'warning' | 'danger';
        onConfirm?: () => void;
    }>({
        isOpen: false,
        type: 'alert',
        title: '',
        message: ''
    });

    const showAlert = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
        setModalState({
            isOpen: true,
            type: 'alert',
            title,
            message,
            alertType: type
        });
    };

    const showConfirm = (title: string, message: string, onConfirm: () => void, type: 'warning' | 'danger' = 'warning') => {
        setModalState({
            isOpen: true,
            type: 'confirm',
            title,
            message,
            onConfirm,
            confirmType: type
        });
    };

    const hideModal = () => {
        setModalState(prev => ({ ...prev, isOpen: false }));
    };

    return (
        <ModalContext.Provider value={{ showAlert, showConfirm, hideModal, modalState }}>
            {children}
        </ModalContext.Provider>
    );
};

export const useModal = () => {
    const context = useContext(ModalContext);
    if (!context) {
        throw new Error('useModal must be used within a ModalProvider');
    }
    return context;
};
