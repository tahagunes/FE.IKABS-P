import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('admin_access_token') : null;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('admin_refresh_token');
                if (refreshToken) {
                    const refreshResponse = await axios.post(
                        `${process.env.NEXT_PUBLIC_API_URL}/account/refresh-token`,
                        null,
                        { params: { refreshToken } }
                    );

                    if (refreshResponse.data) {
                        localStorage.setItem('admin_access_token', refreshResponse.data.accessToken);
                        localStorage.setItem('admin_refresh_token', refreshResponse.data.refreshToken);
                        localStorage.setItem('token', refreshResponse.data.accessToken);

                        originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.accessToken}`;
                        return api(originalRequest);
                    }
                }
            } catch (refreshError) {
                localStorage.removeItem('admin_access_token');
                localStorage.removeItem('admin_refresh_token');
                localStorage.removeItem('admin_user_info');
                localStorage.removeItem('token');

                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
            }
        }

        return Promise.reject(error);
    }
);

export default api;
