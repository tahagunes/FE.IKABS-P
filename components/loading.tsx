import React from 'react';

interface LoadingProps {
    isLoading: boolean;
    message?: string;
}

const Loading: React.FC<LoadingProps> = ({ isLoading, message = "Yükleniyor..." }) => {
    if (!isLoading) return null;

    return (
        <div
            style={{
                position: 'fixed', // changed from 'absolute' to 'fixed'
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(2px)'
            }}
        >
            <div
                style={{
                    backgroundColor: 'white',
                    padding: '30px',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '20px',
                    minWidth: '200px'
                }}
            >
                <div
                    style={{
                        width: '50px',
                        height: '50px',
                        border: '4px solid #f3f3f3',
                        borderTop: '4px solid #007bff',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                    }}
                />
                <p
                    style={{
                        margin: 0,
                        fontSize: '16px',
                        color: '#333',
                        fontWeight: '500',
                        textAlign: 'center'
                    }}
                >
                    {message}
                </p>
            </div>
        </div>
    );
};

export default Loading;
