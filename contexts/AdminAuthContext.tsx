'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthService } from '@/services/authService';

interface AdminAuthContextType {
    isAuthenticated: boolean;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
    loading: boolean;
    user: { userName: string; email: string } | null;
    error: string | null;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<{ userName: string; email: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            setLoading(true);

            if (!AuthService.isAuthenticated()) {
                setIsAuthenticated(false);
                setUser(null);
                setLoading(false);
                return;
            }

            const accessToken = AuthService.getAccessToken();

            if (accessToken && AuthService.isTokenExpired(accessToken)) {
                try {
                    await AuthService.refreshToken();
                    setIsAuthenticated(true);
                    setUser(AuthService.getUserInfo());
                } catch (refreshError) {
                    setIsAuthenticated(false);
                    setUser(null);
                    AuthService.logout();
                }
            } else {
                setIsAuthenticated(true);
                setUser(AuthService.getUserInfo());
            }
        } catch (error) {
            console.error('Kimlik doğrulama kontrolü başarısız:', error);
            setIsAuthenticated(false);
            setUser(null);
            AuthService.logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (username: string, password: string): Promise<boolean> => {

        try {
            setError(null);
            setLoading(true);

            const response = await AuthService.login(username, password);

            setIsAuthenticated(true);
            setUser({
                userName: response.userName,
                email: response.email
            });
            return true;
        } catch (error: any) {
            setError(error.message || 'Giriş başarısız');
            setIsAuthenticated(false);
            setUser(null);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        AuthService.logout();
        setIsAuthenticated(false);
        setUser(null);
        setError(null);
    };

    return (
        <AdminAuthContext.Provider
            value={{
                isAuthenticated,
                login,
                logout,
                loading,
                user,
                error
            }}
        >
            {children}
        </AdminAuthContext.Provider>
    );
}

export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (context === undefined) {
        throw new Error('useAdminAuth AdminAuthProvider içinde kullanılmalıdır');
    }
    return context;
}
