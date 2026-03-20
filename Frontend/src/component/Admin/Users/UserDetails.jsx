import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Api from '../../../api/Api';
import '../../../style/admincss/Users/UserDetails.css';

const UserDetails = () => {
    const { id } = useParams();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await Api.get(`/users/${id}`);
                setUser(res.data);
            } catch (error) {
                console.error("Error fetching user details:", error);
            }
        };
        fetchUser();
    }, [id]);

    if (!user) {
        return (
            <div className="user-details-page">
                <div className="ud-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--ud-danger)' }}>
                    Không tìm thấy người dùng.
                </div>
            </div>
        );
    }

    return (
        <div className="user-details-page">
            <div className="ud-header">
                <Link to="/dashboard/users" className="ud-back-link">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Quay lại danh sách
                </Link>
                <div className="ud-title-group">
                    <h1 className="ud-title">Chi tiết người dùng</h1>
                    <p className="ud-subtitle">Quản lý và xem thông tin chi tiết của tài khoản</p>
                </div>
            </div>

            <div className="ud-card">
                <div className="ud-profile-header">
                    <div className="ud-avatar-wrapper">
                        <img
                            src={user.avatar || `https://ui-avatars.com/api/?name=${user.last_name || 'User'}&background=random&color=fff`}
                            alt="Avatar"
                            className="ud-avatar"
                        />
                    </div>
                    <div className="ud-profile-info">
                        <h2>{user.first_name} {user.last_name}</h2>
                        <span className={`ud-role-badge ud-role-${user.role || 'member'}`}>
                            {user.role || 'Member'}
                        </span>
                    </div>
                </div>

                <div className="ud-details-grid">
                    <div className="ud-detail-item">
                        <span className="ud-label">Email</span>
                        <div className="ud-value">{user.email}</div>
                    </div>
                    <div className="ud-detail-item">
                        <span className="ud-label">Số điện thoại</span>
                        <div className="ud-value">{user.phone || 'Chưa cập nhật'}</div>
                    </div>
                    <div className="ud-detail-item">
                        <span className="ud-label">Trạng thái</span>
                        <div className={`ud-status ${user.status}`}>
                            <div className="ud-dot"></div>
                            <span>
                                {user.status === 'active' ? 'Hoạt động' :
                                    user.status === 'pending' ? 'Chờ duyệt' : 'Đã khóa'}
                            </span>
                        </div>
                    </div>
                    <div className="ud-detail-item">
                        <span className="ud-label">Ngày tham gia</span>
                        <div className="ud-value">
                            {user.created_at ? new Date(user.created_at).toLocaleString('vi-VN') : 'N/A'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDetails;
