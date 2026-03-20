import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Api from '../../../api/Api';
// import { useNotification } from '../../../hook/useNotification';
import '../../../style/admincss/Users/UserStatusEdit.css';
import { sileo } from 'sileo'

const UserStatusEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    // const { success, error } = useNotification();

    // Initial state
    const [user, setUser] = useState(null);
    const [status, setStatus] = useState('active');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Fetch user data
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await Api.get(`/users/${id}`);
                setUser(res.data);
                setStatus(res.data.status); // Set default status from user data
            } catch (err) {
                console.error(err);
                sileo.error({ title: "Lỗi", description: "Không thể tải thông tin người dùng" });
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [id]);

    const handleChange = (e) => {
        setStatus(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await Api.put(`/users/${id}/status`, { status: status });
            sileo.success({ title: "Thành công", description: "Cập nhật trạng thái thành công!" });
            // navigate('/dashboard/users');
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.message || err.message || "Có lỗi xảy ra";
            sileo.error({ title: "Lỗi", description: "Cập nhật thất bại: " + msg });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="user-status-edit-page">
                <div className="use-card" style={{ padding: '2rem', textAlign: 'center' }}>
                    Đang tải dữ liệu...
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="user-status-edit-page">
                <div className="use-card" style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>
                    Không tìm thấy người dùng
                </div>
            </div>
        );
    }

    return (
        <div className="user-status-edit-page">
            <div className="use-header">
                <Link to="/dashboard/users" className="use-back-link">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Quay lại danh sách
                </Link>
                <h1 className="use-title">Chỉnh sửa trạng thái</h1>
                <p className="use-subtitle">Cập nhật trạng thái hoạt động của tài khoản người dùng</p>
            </div>

            <div className="use-card">
                <div className="use-user-info">
                    <img
                        src={user.avatar || `https://ui-avatars.com/api/?name=${user.last_name || 'User'}&background=random&color=fff`}
                        alt="Avatar"
                        className="use-avatar"
                    />
                    <div className="use-user-details">
                        <h3>{user.first_name} {user.last_name}</h3>
                        <p>{user.email}</p>
                    </div>
                </div>

                <form className="use-form" onSubmit={handleSubmit}>
                    <div className="use-form-group">
                        <label className="use-label">Trạng thái mới</label>
                        <div className="use-select-wrapper">
                            <select
                                className="use-select"
                                value={status}
                                onChange={handleChange}
                            >
                                <option value="active">Active (Hoạt động)</option>
                                <option value="pending">Pending (Chờ duyệt)</option>
                                <option value="banned">Banned (Đã khóa)</option>
                            </select>
                        </div>
                    </div>

                    <div className="use-actions">
                        <button type="submit" className="use-btn-save" disabled={saving}>
                            {saving ? <div className="spinner"></div> : null}
                            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                        <Link to="/dashboard/users" className="use-btn-cancel">
                            Hủy bỏ
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserStatusEdit;
