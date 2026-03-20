import React from 'react'
import axios from 'axios'
import echo from '../utils/echo';

const Api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Content-Type': 'multipart/form-data',
        'X-Requested-With': 'XMLHttpRequest',
    },
    withCredentials: true,
    withXSRFToken: true,
})
export const getCsrfCookie = () => Api.get('http://127.0.0.1:8000/sanctum/csrf-cookie')


Api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // Add X-Socket-ID for broadcasting toOthers()
    if (echo && echo.socketId()) {
        config.headers['X-Socket-ID'] = echo.socketId();
    }

    return config;
});


Api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        const { response } = error;
        if (response && response.status === 401) {
            localStorage.removeItem('user_info');
            localStorage.removeItem('auth_token');
            // Chỉ redirect nếu không phải đang ở trang login
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default Api