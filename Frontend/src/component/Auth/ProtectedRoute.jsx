import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, isAuthenticated } = useAuth();

    try {
        // 1. Kiểm tra xem đã đăng nhập chưa
        if (!isAuthenticated) {
            // Nếu chưa, đá về trang login
            return <Navigate to="/login" replace />;
        }

        // Kiểm tra tài khoản bị khóa
        if (user?.status === 'banned') {
            return <Navigate to="/login" replace />;
        }

        // 2. Kiểm tra quyền (Role)
        // Ví dụ: allowedRoles = ['admin'] mà user.role = 'user' -> Chặn
        if (allowedRoles && allowedRoles.length > 0) {
            if (!user?.role || !allowedRoles.includes(user.role)) {
                // Nếu không đúng quyền, đá về trang chủ (hoặc trang 403 nếu có)
                return <Navigate to="/" replace />;
            }
        }

        // 3. Nếu OK hết thì cho hiển thị nội dung bên trong (Outlet renders child routes)
        return <Outlet />;
    } catch (error) {
        console.error("Lỗi trong ProtectedRoute:", error);
        // Fallback an toàn, cho về login
        return <Navigate to="/login" replace />;
    }
};

export default ProtectedRoute;
