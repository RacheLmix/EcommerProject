import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../../style/admincss/admin-users.css';
import Api, { getCsrfCookie } from '../../../api/Api'
import Notification from '../../Notification/Notification'
import { useNotification } from '../../../hook/useNotification'
import Loader from '../../UI/Loader';
const Users = () => {
    const [users, SetUsers] = useState([]);
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(false)
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        links: [],
    });
    const { notif, success, error } = useNotification();


    const fetchUsers = async (page = 1, keyword = search) => {
        try {
            setLoading(true);
            const res = await Api.get(`/users?page=${page}`, {
                params: {
                    search: keyword || undefined,
                }
            });
            SetUsers(res.data.data);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                total: res.data.total,
                links: res.data.links,
            });
        } catch (err) {
            const responseData = err?.response?.data;
            if (responseData?.errors) {
                const firstError = Object.values(responseData.errors)[0][0]
                error(firstError)
                return
            }
            if (responseData?.message) {
                error(responseData.message)
                return
            }
            error('Có lỗi xảy ra, vui lòng thử lại')
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        document.title = "Quản lý người dùng | Admin";
        const delay = setTimeout(() => {
            fetchUsers(1, search)
        }, 300)
        return () => clearTimeout(delay)
    }, [search]);



    return (
        <div className="users-page-container">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Người dùng</h1>
                    <p>Quản lý tài khoản và phân quyền hệ thống</p>
                </div>
            </div>

            <div className="users-filter-bar">
                <div className="search-wrapper" style={{ maxWidth: '300px' }}>
                    <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        type="text"
                        placeholder="Tìm kiếm user..."
                        className="product-search-input"
                    />
                </div>

                <div className="filter-group">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Vai trò:</span>
                    <select className="filter-select">
                        <option value="all">Tất cả</option>
                        <option value="admin">Admin</option>
                        <option value="moderator">Moderator</option>
                        <option value="member">Member</option>
                    </select>
                </div>

                <div className="filter-group">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Trạng thái:</span>
                    <select className="filter-select">
                        <option value="all">Tất cả</option>
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="banned">Banned</option>
                    </select>
                </div>
            </div>

            <div className="products-controls">
                {loading && <Loader statusText="Đang tải dữ liệu..." />}
                <div className="products-table-container">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th>Người dùng</th>
                                <th>Vai trò</th>
                                <th>Trạng thái</th>
                                <th>Ngày tham gia</th>
                                <th className="text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && (
                                users.map((user) => (
                                    <tr key={user.id} className="user-row">
                                        <td>
                                            <div className="user-cell-profile">
                                                <img src={user.avatar || `https://ui-avatars.com/api/?name=${user?.last_name || 'User'}&background=random&color=fff`} className="user-avatar-lg" />
                                                <div className="user-text-info">
                                                    <h4>{user ? (user.first_name) + " " + (user.last_name) : "NonUsers"}</h4>
                                                    <p>{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`role-badge role-${user.role}`}>
                                                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                            </span>
                                        </td>
                                        <td>
                                            <div className={`user-status-tag status-${user.status}`}>
                                                <div className="status-dot"></div>
                                                <span>
                                                    {user.status === 'active' ? 'Hoạt động' :
                                                        user.status === 'pending' ? 'Chờ duyệt' : 'Đã khóa'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="text-slate-500 font-medium">
                                            {new Date(user.created_at).toLocaleString('vi-VN')}
                                        </td>
                                        <td className="text-right">
                                            <div className="row-actions">
                                                <Link to={`/dashboard/users/edit-status/${user.id}`} className="action-btn" title="Chỉnh sửa trạng thái">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </Link>
                                                <Link to={`/dashboard/users/details/${user.id}`} className="action-btn view" title="Xem chi tiết">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="pagination-footer">
                    <p className="pagination-info"> Hiển thị <span>{users.length}</span> trong <span>{pagination.total}</span> kết quả</p>
                    <div className="pagination-controls">
                        {pagination.links.map((link, index) => (
                            <button
                                key={index}
                                className={`page-btn ${link.active ? 'active' : ''}`}
                                disabled={!link.url}
                                onClick={() => {
                                    if (link.url) {
                                        const page = new URL(link.url).searchParams.get('page');
                                        fetchUsers(page);
                                    }
                                }}
                                dangerouslySetInnerHTML={{
                                    __html: link.label
                                        .replace('Previous', '')
                                        .replace('Next', '')
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Users;
