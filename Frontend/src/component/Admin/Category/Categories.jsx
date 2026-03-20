import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../../style/admincss/Category/admin-category.css';
import Api from '../../../api/Api';
import Loader from '../../UI/Loader';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        links: [],
    });

    const fetchCategories = async (page = 1, keyword = search) => {
        try {
            setLoading(true)
            const res = await Api.get(`/categories?page=${page}`, {
                params: {
                    search: keyword || undefined,
                }
            })
            if (res.data && res.data.data) {
                setCategories(res.data.data)
                setPagination({
                    current_page: res.data.meta.current_page,
                    last_page: res.data.meta.last_page,
                    total: res.data.meta.total,
                });
            } else {
                setCategories(res.data.data)
                setPagination({
                    current_page: res.data.meta.current_page,
                    last_page: res.data.meta.last_page,
                    total: res.data.meta.total,
                });
            }
        } catch (error) {

        }
        finally {
            setLoading(false)
        }
    };

    useEffect(() => {
        document.title = "Quản lý danh mục | Admin";
        const delay = setTimeout(() => {
            fetchCategories(1, search);
        }, 300);
        return () => clearTimeout(delay);
    }, [search]);

    const handleDelete = (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
            Api.delete(`/categories/${id}`)
            fetchCategories(1, search);
        }
    };

    return (
        <div className="dashboard-home">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Danh mục sản phẩm</h1>
                    <p>Quản lý các loại sản phẩm trong hệ thống</p>
                </div>
                <Link to="/dashboard/categories/create" className="btn-primary">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Thêm danh mục
                </Link>
            </div>

            <div className="category-controls">
                <div className="search-wrapper">
                    <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        type="text"
                        placeholder="Tìm kiếm danh mục..."
                        className="category-search-input"
                    />
                </div>
            </div>

            <div className="category-table-container" style={{ position: 'relative', minHeight: '300px' }}>
                {loading && <Loader statusText="Đang tải danh mục..." />}
                <table className="category-table">
                    <thead>
                        <tr>
                            <th>Ảnh</th>
                            <th>Tên danh mục</th>
                            <th>Mô tả</th>
                            <th>Sản phẩm</th>
                            <th>Trạng thái</th>
                            <th className="text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!loading && (
                            categories.length > 0 ? (
                                categories.map((cat) => (
                                    <tr key={cat.id}>
                                        <td>
                                            {cat.image_url ? (
                                                <img src={cat.image_url} alt={cat.name} className="category-thumb" />
                                            ) : (
                                                <div className="no-image-placeholder">No Img</div>
                                            )}
                                        </td>
                                        <td className="category-name-cell">
                                            {cat.name}
                                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Slug:{cat.slug}</div>
                                        </td>
                                        <td>
                                            <div className="category-desc-cell" title={cat.description}>
                                                {cat.description || '---'}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="category-count-badge">
                                                {cat.product_count} sản phẩm
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${cat.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                                                {cat.status === 'active' ? 'Hoạt động' : 'Tạm ẩn'}
                                            </span>
                                        </td>
                                        <td className="text-right">
                                            <div className="actions-group">
                                                <Link to={`/dashboard/categories/details/${cat.id}`} className="action-btn view" title="Xem chi tiết">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </Link>
                                                <Link to={`/dashboard/categories/edit/${cat.id}`} className="action-btn edit" title="Chỉnh sửa">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </Link>
                                                <button onClick={() => handleDelete(cat.id)} className="action-btn delete" title="Xóa">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-8 text-gray-400">
                                        Không tìm thấy danh mục "{search}".
                                    </td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Categories;
