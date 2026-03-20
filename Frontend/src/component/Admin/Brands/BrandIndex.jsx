import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import '../../../style/admincss/Category/admin-category.css';
import Api from '../../../api/Api';
import Loader from '../../UI/Loader';

const BrandIndex = () => {
    const [brands, SetBrands] = useState([])
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false)
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        links: [],
    });
    const fetchBrand = async (page = 1, keyword = search) => {
        try {
            setLoading(true)
            const res = await Api.get(`/brands?page=${page}`, {
                params: {
                    search: keyword || undefined,
                }
            })
            if (res.data && res.data.data) {
                SetBrands(res.data.data)
                setPagination({
                    current_page: res.data.meta.current_page,
                    last_page: res.data.meta.last_page,
                    total: res.data.meta.total,
                });
            } else {
                SetBrands(res.data.data)
                setPagination({
                    current_page: res.data.meta.current_page,
                    last_page: res.data.meta.last_page,
                    total: res.data.meta.total,
                });
            }
        } catch (error) {

        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        const delay = setTimeout(() => {
            fetchBrand(1, search);
        }, 300);
        return () => clearTimeout(delay);
    }, [search])
    return (
        <div className="dashboard-home">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Danh mục thương hiệu</h1>
                    <p>Quản lý các thương hiệu của sản phẩm trong hệ thống</p>
                </div>
                <Link to="/dashboard/categories/create" className="btn-primary">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Thêm Thương hiệu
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
                        placeholder="Tìm kiếm thương hiệu..."
                        className="category-search-input"
                    />
                </div>
            </div>

            <div className="category-table-container" style={{ position: 'relative', minHeight: '300px' }}>
                {loading && <Loader statusText="Đang tải thương hiệu..." />}
                <table className="category-table">
                    <thead>
                        <tr>
                            <th>Ảnh</th>
                            <th>Tên Thương Hiệu</th>
                            <th>Mô tả</th>
                            <th>Trạng thái</th>
                            <th className="text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!loading && (brands.length > 0 ? (brands.map((brand) => (
                            <tr key={brand.id}>
                                <td>
                                    {brand.logo ? (
                                        <img src={brand.logo} alt={brand.name} className="category-thumb" />
                                    ) : (
                                        <div className="no-image-placeholder">No Img</div>
                                    )}
                                </td>
                                <td className="category-name-cell">
                                    {brand.name}
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Slug: {brand.slug}</div>
                                </td>
                                <td>
                                    <div className="category-desc-cell" title="">
                                        {brand.description || '---'}
                                    </div>
                                </td>
                                <td>
                                    <span className={`status-badge ${brand.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                                        {brand.status === 'active' ? 'Hoạt động' : 'Tạm ẩn'}
                                    </span>
                                </td>
                                <td className="text-right">
                                    <div className="actions-group">
                                        <Link to={`/dashboard/brands/${brand.id}`} className="action-btn view" title="Xem chi tiết">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        </Link>
                                        <Link to={`/dashboard/categories/edit/`} className="action-btn edit" title="Chỉnh sửa">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </Link>
                                        <button className="action-btn delete" title="Xóa">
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
                                    Không tìm thấy thương hiệu tên {search}.
                                </td>
                            </tr>
                        ))
                        }
                    </tbody>
                </table>
                <div className="pagination-footer">
                    <p className="pagination-info">Hiển thị <span>{brands.length}</span> trong <span>{pagination.total}</span> kết quả</p>
                    <div className="pagination-controls">
                        <button
                            className="page-btn"
                            disabled={pagination.current_page === 1}
                            onClick={() => fetchProducts(pagination.current_page - 1)}
                        >
                            Trước
                        </button>

                        {(() => {
                            const renderPageButtons = () => {
                                const pages = [];
                                const { current_page, last_page } = pagination;
                                const delta = 1;
                                const range = [];
                                const rangeWithDots = [];

                                for (let i = 1; i <= last_page; i++) {
                                    if (i === 1 || i === last_page || (i >= current_page - delta && i <= current_page + delta)) {
                                        range.push(i);
                                    }
                                }

                                let l;
                                for (let i of range) {
                                    if (l) {
                                        if (i - l === 2) {
                                            rangeWithDots.push(l + 1);
                                        } else if (i - l !== 1) {
                                            rangeWithDots.push('...');
                                        }
                                    }
                                    rangeWithDots.push(i);
                                    l = i;
                                }

                                return rangeWithDots.map((page, index) => {
                                    if (page === '...') {
                                        return <span key={`dots-${index}`} className="page-ellipsis">...</span>;
                                    }
                                    return (
                                        <button
                                            key={page}
                                            className={`page-btn ${current_page === page ? 'active' : ''}`}
                                            onClick={() => fetchBrand(page)}
                                        >
                                            {page}
                                        </button>
                                    );
                                });
                            };
                            return renderPageButtons();
                        })()}

                        <button
                            className="page-btn"
                            disabled={pagination.current_page === pagination.last_page}
                            onClick={() => fetchBrand(pagination.current_page + 1)}
                        >
                            Sau
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BrandIndex