import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import '../style/admincss/admin-noti.css';

const AdminNotiContext = createContext();

const Toast = ({ noti, onClose }) => {
    const [isShowing, setIsShowing] = useState(false);

    useEffect(() => {
        const timer = requestAnimationFrame(() => {
            setIsShowing(true);
        });
        return () => cancelAnimationFrame(timer);
    }, []);

    const handleTransitionEnd = (e) => {
        if (noti.isExiting && e.propertyName === 'transform') {
            onClose(noti.id);
        }
    };

    return (
        <div
            className={`admin-noti-toast ${isShowing && !noti.isExiting ? 'show' : ''} ${noti.isExiting ? 'hide' : ''}`}
            onTransitionEnd={handleTransitionEnd}
        >
            {/* Icon */}
            <div className={`admin-noti-icon-box ${noti.type}`}>
                {noti.type === 'success' ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                )}
            </div>

            {/* Content */}
            <div className="admin-noti-content">
                <div className="admin-noti-title">{noti.title}</div>
                <div className="admin-noti-message">{noti.message}</div>
            </div>

            {/* Close Button */}
            <button className="admin-noti-close" onClick={() => onClose(noti.id, true)}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>

            {/* Progress Bar */}
            <div
                className={`admin-noti-progress ${noti.type}`}
                style={{
                    animation: `progressLoading ${noti.duration}ms linear forwards`,
                    animationPlayState: noti.isExiting ? 'paused' : 'running'
                }}
            ></div>
            <style>{`
                @keyframes progressLoading {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </div>
    );
};

export const AdminNotiProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const removeNoti = useCallback((id) => {
        setNotifications((prev) => prev.filter((noti) => noti.id !== id));
    }, []);

    const closeNoti = useCallback((id, manual = false) => {
        setNotifications((prev) =>
            prev.map((noti) => {
                if (noti.id === id) {
                    return { ...noti, isExiting: true };
                }
                return noti;
            })
        );

        // If manual close, fallback to ensure removal if transition fails
        if (manual) {
            setTimeout(() => removeNoti(id), 600);
        }
    }, [removeNoti]);

    const showNoti = useCallback((type, title, message, duration = 3000) => {
        const id = Date.now().toString();
        const newNoti = {
            id,
            type,
            title,
            message,
            duration,
            isExiting: false,
        };

        setNotifications((prev) => [...prev, newNoti]);

        // Auto remove after duration
        setTimeout(() => {
            closeNoti(id);
        }, duration);
    }, [closeNoti]);

    const success = (title, message) => showNoti('success', title || 'Thành công', message);
    const error = (title, message) => showNoti('error', title || 'Lỗi', message);

    // Provide handler to Toast
    const handleToastClose = (id, manual) => {
        if (manual) {
            closeNoti(id, true);
        } else {
            // Called from transition end
            removeNoti(id);
        }
    };

    return (
        <AdminNotiContext.Provider value={{ showNoti, success, error }}>
            {children}
            <div className="admin-noti-container">
                {notifications.map((noti) => (
                    <Toast
                        key={noti.id}
                        noti={noti}
                        onClose={handleToastClose}
                    />
                ))}
            </div>
        </AdminNotiContext.Provider>
    );
};

export const useAdminNoti = () => {
    return useContext(AdminNotiContext);
};
