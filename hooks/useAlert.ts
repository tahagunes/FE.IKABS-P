'use client'

import { useState, useCallback } from 'react';
import { AlertModalProps } from '@/components/AlertModal';

type AlertOptions = Omit<AlertModalProps, 'isOpen' | 'onClose'>;

export function useAlert() {
    const [alertConfig, setAlertConfig] = useState<AlertOptions | null>(null);

    const showAlert = useCallback((options: AlertOptions) => {
        setAlertConfig(options);
    }, []);

    const closeAlert = useCallback(() => {
        setAlertConfig(null);
    }, []);

    // Convenience methods for different alert types
    const showSuccess = useCallback((title: string, message: string, onConfirm?: () => void) => {
        showAlert({
            title,
            message,
            type: 'success',
            confirmText: 'Tamam',
            onConfirm: () => {
                onConfirm?.();
                closeAlert();
            }
        });
    }, [showAlert, closeAlert]);

    const showError = useCallback((title: string, message: string, onConfirm?: () => void) => {
        showAlert({
            title,
            message,
            type: 'error',
            confirmText: 'Tamam',
            onConfirm: () => {
                onConfirm?.();
                closeAlert();
            }
        });
    }, [showAlert, closeAlert]);

    const showWarning = useCallback((title: string, message: string, onConfirm?: () => void) => {
        showAlert({
            title,
            message,
            type: 'warning',
            confirmText: 'Tamam',
            onConfirm: () => {
                onConfirm?.();
                closeAlert();
            }
        });
    }, [showAlert, closeAlert]);

    const showInfo = useCallback((title: string, message: string, onConfirm?: () => void) => {
        showAlert({
            title,
            message,
            type: 'info',
            confirmText: 'Tamam',
            onConfirm: () => {
                onConfirm?.();
                closeAlert();
            }
        });
    }, [showAlert, closeAlert]);

    const showConfirm = useCallback((
        title: string,
        message: string,
        onConfirm?: () => void,
        onCancel?: () => void
    ) => {
        showAlert({
            title,
            message,
            type: 'confirm',
            confirmText: 'Evet',
            cancelText: 'Hayır',
            showCancel: true,
            onConfirm: () => {
                onConfirm?.();
                closeAlert();
            }
        });
    }, [showAlert, closeAlert]);

    return {
        // Modal props
        alertProps: alertConfig ? {
            ...alertConfig,
            isOpen: true,
            onClose: closeAlert
        } : { isOpen: false, onClose: closeAlert, title: '', message: '' },

        // Control methods
        showAlert,
        closeAlert,

        // Convenience methods
        showSuccess,
        showError,
        showWarning,
        showInfo,
        showConfirm
    };
}
