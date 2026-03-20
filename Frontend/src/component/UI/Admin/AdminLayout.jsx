import React, { useState, useEffect } from 'react';
import { Links, Outlet, useLocation, Link } from 'react-router-dom';
import '../../../style/admincss/dashboard.css';
import { useAuth } from '../../../context/AuthContext';
import { AdminNotiProvider } from '../../../hook/useAdminNoti';

const AdminLayout = ({ children }) => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const location = useLocation();

    // Helper to check if link is active
    const isActive = (path) => {
        if (path === '/dashboard' && location.pathname === '/dashboard') return true;
        if (path !== '/dashboard' && location.pathname.startsWith(path)) return true;
        return false;
    };

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme === 'dark' || (!savedTheme && systemDark)) {
            setIsDarkMode(true);
            document.documentElement.classList.add('dark');
        } else {
            setIsDarkMode(false);
            document.documentElement.classList.remove('dark');
        }
    }, []);

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    const toggleDarkMode = async () => {
        const nextMode = !isDarkMode;
        const nextTheme = nextMode ? 'dark' : 'light';
        const html = document.documentElement;

        if (!document.startViewTransition) {
            setIsDarkMode(nextMode);
            if (nextMode) html.classList.add('dark');
            else html.classList.remove('dark');
            localStorage.setItem('theme', nextTheme);
            return;
        }

        html.setAttribute('data-transition', isDarkMode ? 'shrink' : 'expand');

        const transition = document.startViewTransition(() => {
            setIsDarkMode(nextMode);
            if (nextMode) html.classList.add('dark');
            else html.classList.remove('dark');
            localStorage.setItem('theme', nextTheme);
        });

        try {
            await transition.finished;
        } finally {
            html.removeAttribute('data-transition');
        }
    };

    return (
        <AdminNotiProvider>
            <div className="flex min-h-screen">
                {/* Sidebar */}
                <aside className={`admin-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`} id="sidebar">
                    {/* Header */}
                    <div className="sidebar-header">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center shrink-0 text-white dark:text-slate-900">
                                {/* Logo Icon */}
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <span className="font-semibold text-lg tracking-tight sidebar-text">Koros Panel</span>
                        </div>
                        <button onClick={toggleSidebar} className="collapse-btn">
                            <svg className="collapse-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                            </svg>
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="sidebar-nav no-scrollbar">
                        <Link to="/dashboard" className={`admin-nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            <span className="sidebar-text">Tổng quan</span>
                        </Link>
                        <Link to="/dashboard/users" className={`admin-nav-link ${isActive('/dashboard/users') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            <span className="sidebar-text">Người dùng</span>
                        </Link>
                        <a href="#" className="admin-nav-link">
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <span className="sidebar-text">Báo cáo</span>
                        </a>
                        <Link to="/dashboard/products" className={`admin-nav-link ${isActive('/dashboard/products') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            <span className="sidebar-text">Sản phẩm</span>
                        </Link>
                        <Link to="/dashboard/categories" className={`admin-nav-link ${isActive('/dashboard/categories') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span className="sidebar-text">Danh mục</span>
                        </Link>
                        <Link to="/dashboard/orders" className={`admin-nav-link ${isActive('/dashboard/orders') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            <span className="sidebar-text">Đơn hàng</span>
                        </Link>
                        <Link to="/dashboard/reviews" className={`admin-nav-link ${isActive('/dashboard/reviews') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                            <span className="sidebar-text">Đánh giá</span>
                        </Link>
                        <Link to="/dashboard/brands" className={`admin-nav-link ${isActive('/dashboard/brands') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span className="sidebar-text">Nhãn hiệu</span>
                        </Link>
                        <Link to="/dashboard/chat" className={`admin-nav-link ${isActive('/dashboard/chat') ? 'active' : ''}`}>
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                            <span className="sidebar-text">Tin nhắn</span>
                        </Link>

                        <div className="pt-4 pb-2">
                            <div className="sidebar-text px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest overflow-hidden">
                                Cài đặt
                            </div>
                        </div>

                        <a href="#" className="admin-nav-link">
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="sidebar-text">Cấu hình</span>
                        </a>
                        <a onClick={logout} className="admin-nav-link cursor-pointer">
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span className="sidebar-text">Đăng xuất</span>
                        </a>
                    </nav>

                    {/* Footer User */}
                    <div className="sidebar-footer">
                        <div className="flex items-center gap-3 px-2 py-2 overflow-hidden">
                            <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0"><img className='rounded-full' src={user.avatar} alt="" srcSet="" /></div>
                            <div className="sidebar-text overflow-hidden">
                                <p className="text-sm font-medium whitespace-nowrap">{user ? (user?.first_name || "") + " " + (user?.last_name || "") : "Rachel Admin"}</p>
                                <p className="text-xs text-slate-500 whitespace-nowrap">{user?.email}</p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Wrapper */}
                <div className={`main-wrapper ${isSidebarCollapsed ? 'collapsed' : ''}`} id="main-wrapper">
                    {/* Header */}
                    <header className="admin-header">
                        <div className="flex items-center gap-4 animate-slide-in-left">
                            {/* Dynamic Title could go here based on Route */}
                            <h1 className="text-xl font-semibold tracking-tight">Thống kê hệ thống</h1>
                        </div>

                        <div className="flex items-center gap-6">
                            {/* Search */}
                            <div className="relative hidden md:block header-search">
                                <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input type="text" placeholder="Tìm kiếm nhanh..." />
                            </div>

                            {/* Theme Toggle */}
                            <button onClick={toggleDarkMode} className="theme-toggle-btn">
                                {isDarkMode ? (
                                    <svg id="moon-icon" className="w-5 h-5 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path>
                                    </svg>
                                ) : (
                                    <svg id="sun-icon" className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"></path>
                                    </svg>
                                )}
                            </button>

                            {/* Notifications */}
                            <div className="relative">
                                <button className="notif-btn">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                    </svg>
                                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-800"></span>
                                </button>
                            </div>
                        </div>
                    </header>

                    {/* Main Content Rendered Here */}
                    <main className="admin-content">
                        {children || <Outlet />}
                    </main>
                </div>
            </div>
        </AdminNotiProvider >
    );
};

export default AdminLayout;
