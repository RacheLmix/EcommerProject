import React, { useEffect, useState } from 'react';
import '../../../style/admincss/admin-products.css';
import Api from '../../../api/Api'
import { Link } from 'react-router-dom';
import Loader from '../../UI/Loader';
import echo from '../../../utils/echo';
const Products = () => {
    const [products, SetProduct] = useState([]);
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        links: [],
    });
    const fetchProducts = async (page = 1, keyword = search) => {
        try {
            setLoading(true);
            const res = await Api.get(`/products?page=${page}`, {
                params: {
                    search: keyword || undefined,
                }
            })
            if (res.data && res.data.data) {
                SetProduct(res.data.data)
                setPagination({
                    current_page: res.data.meta.current_page,
                    last_page: res.data.meta.last_page,
                    total: res.data.meta.total,
                });
            } else {
                SetProduct(res.data.data)
                setPagination({
                    current_page: res.data.meta.current_page,
                    last_page: res.data.meta.last_page,
                    total: res.data.meta.total,
                });
            }
        } catch (error) {
            console.log(error)
        }
        finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        document.title = "Quản lý sản phẩm | Admin";
        const delay = setTimeout(() => {
            fetchProducts(1, search)
        }, 300)

        // Realtime listener
        const channel = echo.channel('products')
            .listen('.product.updated', (data) => {
                console.log('Realtime product update:', data);
                SetProduct(prevProducts =>
                    prevProducts.map(p =>
                        p.id === data.id ? { ...p, ...data } : p
                    )
                );
            });

        return () => {
            clearTimeout(delay);
            channel.stopListening('.product.updated');
        };
    }, [search]);

    return (
        <div className="dashboard-home">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Sản phẩm</h1>
                    <p>Quản lý kho hàng và sản phẩm của bạn</p>
                </div>
                <Link to="/dashboard/products/create" className="btn-primary">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Thêm sản phẩm
                </Link>
            </div>

            <div className="products-controls">
                <div className="controls-header">
                    <div className="search-wrapper">
                        <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            type="text"
                            placeholder="Tìm kiếm sản phẩm..."
                            className="product-search-input"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="filter-btn">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="products-table-container" style={{ position: 'relative', minHeight: '400px' }}>
                    {loading && <Loader statusText="Đang tải dữ liệu..." />}
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th>Sản phẩm</th>
                                <th>Danh mục</th>
                                <th>Giá</th>
                                <th>Kho hàng</th>
                                <th>Trạng thái</th>
                                <th className="text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && (
                                products.length > 0 ? (
                                    products.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="product-info">
                                                    <div className="product-icon-box">
                                                        {product.thumbnail_url ? (
                                                            <img
                                                                src={product.thumbnail_url}
                                                                alt="Thumbnail"
                                                                className="object-cover rounded"
                                                            />
                                                        ) : (
                                                            <svg
                                                                className="w-5 h-5"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth="2"
                                                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                                />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <div className="product-name-wrapper">
                                                        <p>{product.name}</p>
                                                        <p>ID: #{product.id}</p>
                                                        <p>SKU: {product.sku}</p>
                                                        <p>SLUG: {product.slug}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{product.category_name}</td>
                                            <td className="price-cell">
                                                ${product.sale_price ?? product.price}
                                            </td>

                                            <td>
                                                <div className="stock-wrapper">
                                                    <div className="stock-info">
                                                        <span className="stock-qty">{product.stock_quantity}</span>
                                                        <span className="stock-label">sản phẩm</span>
                                                    </div>
                                                    <div className="stock-bar-bg">
                                                        <div
                                                            className="stock-bar-fill"
                                                            style={{ width: `${Math.min(product.stock_quantity, 100)}%` }} // Cap at 100% for visual
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-badge-lg ${product.status === 'In Stock' ? 'status-instock' :
                                                    product.status === 'Low Stock' ? 'status-lowstock' :
                                                        'status-outstock'
                                                    }`}>
                                                    {product.status}
                                                </span>
                                            </td>
                                            <td className="text-right">
                                                <div className="actions-group">
                                                    <Link to={`/dashboard/products/details/${product.id}`} className="action-btn view" title="Xem chi tiết">
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    </Link>
                                                    <Link to={`/dashboard/products/edit/${product.id}`} className="action-btn edit" title="Chỉnh sửa">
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
                                        <td colSpan="6" className="text-center py-4 text-gray-400">
                                            Không tìm thấy sản phẩm {search}.
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="pagination-footer">
                    <p className="pagination-info">Hiển thị <span>{products.length}</span> trong <span>{pagination.total}</span> kết quả</p>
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
                                            onClick={() => fetchProducts(page)}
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
                            onClick={() => fetchProducts(pagination.current_page + 1)}
                        >
                            Sau
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Products;
