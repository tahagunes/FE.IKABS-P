'use client'

import { colors } from "@/lib/colors";
import { useEffect } from "react";

export interface AlertModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    title: string;
    message: string;
    type?: 'info' | 'warning' | 'error' | 'success' | 'confirm';
    confirmText?: string;
    cancelText?: string;
    showCancel?: boolean;
}

export default function AlertModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    type = 'info',
    confirmText = 'Tamam',
    cancelText = 'İptal',
    showCancel = false
}: AlertModalProps) {

    // Close modal on Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            // Prevent body scroll when modal is open
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Get colors and icon based on type
    const getTypeStyles = () => {
        switch (type) {
            case 'success':
                return {
                    iconBg: colors.success[500],
                    icon: '✅',
                    borderColor: colors.success[500],
                    confirmBg: colors.success[500],
                    confirmHover: colors.success[600]
                };
            case 'warning':
                return {
                    iconBg: colors.warning[500],
                    icon: '⚠️',
                    borderColor: colors.warning[500],
                    confirmBg: colors.warning[500],
                    confirmHover: colors.warning[600]
                };
            case 'error':
                return {
                    iconBg: colors.error[500],
                    icon: '❌',
                    borderColor: colors.error[500],
                    confirmBg: colors.error[500],
                    confirmHover: colors.error[600]
                };
            case 'confirm':
                return {
                    iconBg: colors.primary.light,
                    icon: '❓',
                    borderColor: colors.primary.light,
                    confirmBg: colors.primary.light,
                    confirmHover: colors.primary.dark
                };
            default: // info
                return {
                    iconBg: colors.info[500],
                    icon: 'ℹ️',
                    borderColor: colors.info[500],
                    confirmBg: colors.info[500],
                    confirmHover: colors.info[600]
                };
        }
    };

    const typeStyles = getTypeStyles();

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(4px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                animation: 'fadeIn 0.2s ease-out'
            }}
            onClick={onClose}
        >
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
                    maxWidth: '500px',
                    width: '100%',
                    overflow: 'hidden',
                    position: 'relative',
                    animation: 'slideIn 0.3s ease-out',
                    border: `2px solid ${typeStyles.borderColor}`
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Top Border Accent */}
                <div style={{
                    height: '4px',
                    background: `linear-gradient(90deg, ${typeStyles.iconBg}, ${typeStyles.confirmBg})`,
                }} />

                {/* Header with Icon */}
                <div style={{
                    padding: '30px 30px 20px',
                    textAlign: 'center',
                    position: 'relative'
                }}>
                    {/* Background Pattern */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23f8fafc' fill-opacity='0.5'%3E%3Ccircle cx='10' cy='10' r='1'/%3E%3C/g%3E%3C/svg%3E")`,
                        opacity: 0.3
                    }} />

                    <div style={{
                        position: 'relative',
                        zIndex: 1
                    }}>
                        {/* Icon Container */}
                        <div style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            background: `linear-gradient(135deg, ${typeStyles.iconBg}, ${typeStyles.confirmBg})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px',
                            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
                            animation: 'bounce 0.6s ease-out'
                        }}>
                            <span style={{
                                fontSize: '24px',
                                filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
                            }}>
                                {typeStyles.icon}
                            </span>
                        </div>

                        {/* Title */}
                        <h2 style={{
                            color: colors.neutral[800],
                            fontSize: '22px',
                            fontWeight: '700',
                            margin: '0 0 12px 0',
                            textAlign: 'center'
                        }}>
                            {title}
                        </h2>

                        {/* Message */}
                        <p style={{
                            color: colors.neutral[600],
                            fontSize: '16px',
                            lineHeight: '1.5',
                            margin: '0',
                            textAlign: 'center'
                        }}>
                            {message}
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div style={{
                    padding: '0 30px 30px',
                    display: 'flex',
                    gap: '12px',
                    justifyContent: showCancel || type === 'confirm' ? 'space-between' : 'center'
                }}>
                    {(showCancel || type === 'confirm') && (
                        <button
                            onClick={onClose}
                            style={{
                                background: colors.neutral[100],
                                color: colors.neutral[700],
                                border: `1px solid ${colors.neutral[300]}`,
                                padding: '12px 24px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                transition: 'all 0.2s ease',
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px'
                            }}
                            onMouseEnter={(e) => {
                                const target = e.target as HTMLButtonElement;
                                target.style.backgroundColor = colors.neutral[200];
                                target.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={(e) => {
                                const target = e.target as HTMLButtonElement;
                                target.style.backgroundColor = colors.neutral[100];
                                target.style.transform = 'translateY(0)';
                            }}
                        >
                            {cancelText}
                        </button>
                    )}

                    <button
                        onClick={() => {
                            if (onConfirm) {
                                onConfirm();
                            } else {
                                onClose();
                            }
                        }}
                        style={{
                            background: typeStyles.confirmBg,
                            color: 'white',
                            border: 'none',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            transition: 'all 0.2s ease',
                            flex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                        }}
                        onMouseEnter={(e) => {
                            const target = e.target as HTMLButtonElement;
                            target.style.backgroundColor = typeStyles.confirmHover;
                            target.style.transform = 'translateY(-1px)';
                            target.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                            const target = e.target as HTMLButtonElement;
                            target.style.backgroundColor = typeStyles.confirmBg;
                            target.style.transform = 'translateY(0)';
                            target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                        }}
                        autoFocus
                    >
                        {confirmText}
                    </button>
                </div>
            </div>

            {/* CSS Animations */}
            <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideIn {
          from { 
            opacity: 0;
            transform: scale(0.8) translateY(-20px);
          }
          to { 
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes bounce {
          0% { 
            transform: scale(0.3);
            opacity: 0;
          }
          50% { 
            transform: scale(1.05);
          }
          70% { 
            transform: scale(0.9);
          }
          100% { 
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
        </div>
    );
}
