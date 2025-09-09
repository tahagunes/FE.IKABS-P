import api from '@/lib/api';

export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    userName: string;
    email: string;
    accessToken: string;
    refreshToken: string;
}

export interface RefreshTokenResponse {
    accessToken: string;
    refreshToken: string;
}

export interface RefreshTokenRequest {
    refreshToken: string;
}

export class AuthService {
    private static readonly ACCESS_TOKEN_KEY = 'admin_access_token';
    private static readonly REFRESH_TOKEN_KEY = 'admin_refresh_token';
    private static readonly USER_INFO_KEY = 'admin_user_info';

    static async login(username: string, password: string): Promise<LoginResponse> {
        try {
            const response = await api.post<LoginResponse>('/account/login', {
                username,
                password
            });

            if (response.data) {
                this.setTokens(response.data.accessToken, response.data.refreshToken);
                this.setUserInfo({
                    userName: response.data.userName,
                    email: response.data.email
                });

                return response.data;
            }

            throw new Error('Invalid login response');
        } catch (error: any) {
            if (error.response?.data?.message) {
                throw new Error(error.response.data.message);
            }
            throw new Error('Login failed. Please check your credentials.');
        }
    }

    static async refreshToken(): Promise<RefreshTokenResponse> {
        try {
            const refreshToken = this.getRefreshToken();
            if (!refreshToken) {
                throw new Error('No refresh token available');
            }

            const response = await api.post<RefreshTokenResponse>('/account/refresh-token', null, {
                params: { refreshToken }
            });

            if (response.data) {
                this.setTokens(response.data.accessToken, response.data.refreshToken);
                return response.data;
            }

            throw new Error('Invalid refresh response');
        } catch (error: any) {
            this.clearAuthData();
            throw new Error('Session expired. Please login again.');
        }
    }

    static logout(): void {
        this.clearAuthData();
    }

    static getAccessToken(): string | null {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem(this.ACCESS_TOKEN_KEY);
    }

    static getRefreshToken(): string | null {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }

    static getUserInfo(): { userName: string; email: string } | null {
        if (typeof window === 'undefined') return null;
        const userInfo = localStorage.getItem(this.USER_INFO_KEY);
        return userInfo ? JSON.parse(userInfo) : null;
    }

    static getUserRole(): string | null {
        if (typeof window === 'undefined') return null;

        const accessToken = this.getAccessToken();
        if (!accessToken) return null;

        try {
            const payload = JSON.parse(atob(accessToken.split('.')[1]));
            return payload.role || payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.roles || null;
        } catch (error) {
            return null;
        }
    }

    static isAuthenticated(): boolean {
        const accessToken = this.getAccessToken();
        const refreshToken = this.getRefreshToken();
        return !!(accessToken && refreshToken);
    }

    static isTokenExpired(token: string): boolean {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const currentTime = Date.now() / 1000;
            return payload.exp < currentTime;
        } catch {
            return true;
        }
    }

    private static setTokens(accessToken: string, refreshToken: string): void {
        if (typeof window === 'undefined') return;
        localStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
        localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
        localStorage.setItem('token', accessToken);
    }

    private static setUserInfo(userInfo: { userName: string; email: string }): void {
        if (typeof window === 'undefined') return;
        localStorage.setItem(this.USER_INFO_KEY, JSON.stringify(userInfo));
    }

    private static clearAuthData(): void {
        if (typeof window === 'undefined') return;
        localStorage.removeItem(this.ACCESS_TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_INFO_KEY);
        localStorage.removeItem('token');
    }
}
