'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useRouter } from 'next/navigation';
import { colors } from '@/lib/colors';

export default function AdminLogin() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, error: authError } = useAdminAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        if (!username.trim() || !password.trim()) {
            setLoading(false);
            return;
        }

        try {
            const loginSuccess = await login(username, password);

            if (loginSuccess) {
                setTimeout(() => {
                    router.push('/admin/home');
                }, 100);
            } else {
            }
        } catch (error) {
            // Authentication error handled by auth context
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Arial, sans-serif'
        }}>
            <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '12px',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                width: '100%',
                maxWidth: '400px',
                margin: '20px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <h1 style={{
                        color: '#2c3e50',
                        fontSize: '28px',
                        fontWeight: 'bold',
                        margin: '0 0 10px 0'
                    }}>
                        Kullanıcı Girişi
                    </h1>
                    <p style={{
                        color: '#7f8c8d',
                        fontSize: '14px',
                        margin: 0
                    }}>
                        Lütfen giriş yapın
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#2c3e50',
                            fontSize: '14px',
                            fontWeight: '500'
                        }}>
                            Kullanıcı Adı
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '2px solid #e1e8ed',
                                borderRadius: '8px',
                                fontSize: '16px',
                                outline: 'none',
                                transition: 'border-color 0.3s ease',
                                boxSizing: 'border-box'
                            }}
                            onFocus={(e) => e.target.style.borderColor = colors.primary.light}
                            onBlur={(e) => e.target.style.borderColor = colors.primary.dark}
                            placeholder="Kullanıcı adınızı girin"
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#2c3e50',
                            fontSize: '14px',
                            fontWeight: '500'
                        }}>
                            Şifre
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '2px solid #e1e8ed',
                                borderRadius: '8px',
                                fontSize: '16px',
                                outline: 'none',
                                transition: 'border-color 0.3s ease',
                                boxSizing: 'border-box'
                            }}
                            onFocus={(e) => e.target.style.borderColor = colors.primary.light}
                            onBlur={(e) => e.target.style.borderColor = colors.primary.dark}
                            placeholder="Şifrenizi girin"
                        />
                    </div>

                    {authError && (
                        <div style={{
                            background: '#fee2e2',
                            border: '1px solid #fecaca',
                            color: '#dc2626',
                            padding: '12px',
                            borderRadius: '8px',
                            marginBottom: '20px',
                            fontSize: '14px',
                            textAlign: 'center'
                        }}>
                            {authError}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            background: loading ? '#94a3b8' : `linear-gradient(135deg, ${colors.primary.light} 100%), ${colors.primary.dark} 0%`,
                            color: 'white',
                            padding: '14px',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease',
                            transform: loading ? 'none' : 'translateY(0)',
                        }}
                        onMouseEnter={(e) => {
                            if (!loading) {
                                const target = e.target as HTMLButtonElement;
                                target.style.transform = 'translateY(-2px)';
                                target.style.boxShadow = `0 10px 30px ${colors.primary.dark}`;
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!loading) {
                                const target = e.target as HTMLButtonElement;
                                target.style.transform = 'translateY(0)';
                                target.style.boxShadow = 'none';
                            }
                        }}
                    >
                        {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
                    </button>
                </form>

                <div style={{
                    marginTop: '30px',
                    padding: '20px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0'
                }}>
                    <h3 style={{
                        color: '#475569',
                        fontSize: '14px',
                        fontWeight: '600',
                        margin: '0 0 10px 0'
                    }}>
                        Güvenli Giriş:
                    </h3>
                    <p style={{
                        color: '#64748b',
                        fontSize: '13px',
                        margin: '0',
                        lineHeight: '1.5'
                    }}>
                        Bu program güvenli kimlik doğrulama kullanmaktadır.
                        Lütfen size verilen kullanıcı adı ve şifre ile giriş yapın.
                    </p>
                </div>
            </div>
        </div>
    );
}
