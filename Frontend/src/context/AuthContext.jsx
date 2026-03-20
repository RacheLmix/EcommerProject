import React, { createContext, useState, useEffect, useContext } from 'react';
import Api from '../api/Api';
import { useNotification } from '../hook/useNotification';
// Tạo Context
export const AuthContext = createContext();

// Custom hook để dùng Context dễ hơn
export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('user_info');
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (error) {
            console.error("Lỗi khi đọc user từ localStorage:", error);
            return null;
        }
    });

    // Hàm Login
    const login = (userData) => {
        try {
            // Lưu vào State
            setUser(userData);

            // Lưu vào LocalStorage "đơn giản và thực tế"
            localStorage.setItem('user_info', JSON.stringify(userData));
            // Backend dùng Cookie/Session (Sanctum) nên không cần lưu token thủ công
            return true;
        } catch (error) {
            console.error("Lỗi trong quá trình xử lý login:", error);
            return false;
        }
    };

    const logout = () => {
        try {
            setUser(null);
            localStorage.removeItem('user_info');
            Api.post('/auth/logout')
        } catch (error) {
            console.error("Lỗi khi logout:", error);
        }
    };

    // Giá trị provider sẽ cung cấp cho toàn App
    const value = {
        user,
        isAuthenticated: !!user, // Nếu có user -> true, không -> false
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
