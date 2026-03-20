import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../../../style/admincss/admin-products.css';
import '../../../style/admincss/Products/product-details.css';
import Api from '../../../api/Api';

const ProductDetails = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [mainImage, setMainImage] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await Api.get(`/products/${id}`);
                setProduct(res.data.data);
                if (res.data.data.thumbnail_url) {
                    setMainImage(res.data.data.thumbnail_url);
                }
            } catch (error) {
                console.error("Failed to load product", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="dashboard-content">
                <div className="custom-page-header">
                    <h1 className="page-title">Đang tải...</h1>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="dashboard-content">
                <div className="custom-page-header">
                    <h1 className="page-title">Không tìm thấy sản phẩm</h1>
                    <Link to="/dashboard/products" className="btn-custom btn-secondary">Quay lại</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-content">
            <div className="custom-page-header">
                <div className="header-breadcrumbs">
                    <h1 className="page-title">Chi tiết sản phẩm</h1>
                    <div className="breadcrumbs">
                        <span>Dashboard</span>
                        <span className="separator">/</span>
                        <span>Products</span>
                        <span className="separator">/</span>
                        <span className="current">#{product.id}</span>
                    </div>
                </div>
                <div className="header-actions">
                    <Link to="/dashboard/products" className="btn-custom btn-secondary">
                        <i className="icon-back"></i> Quay lại
                    </Link>
                    <Link to={`/dashboard/products/edit/${product.id}`} className="btn-custom btn-primary">
                        Chỉnh sửa
                    </Link>
                </div>
            </div>


            <div className="pd-layout-grid">
                <div className="pd-column-left">
                    <div className="pd-card gallery-card">
                        <div className="main-image-frame">
                            <span className="zoom-hint"><i className="icon-zoom"></i></span>
                            <img src={mainImage || product.thumbnail_url || 'https://via.placeholder.com/300'} alt={product.name} className="main-image" />
                        </div>
                        <div className="gallery-strip">
                            {/* Thumbnail */}
                            <div
                                className={`gallery-thumb-wrapper ${mainImage === product.thumbnail_url ? 'active' : ''}`}
                                onClick={() => setMainImage(product.thumbnail_url)}
                            >
                                <img src={product.thumbnail_url} alt="Thumbnail" className="gallery-thumb" />
                            </div>
                            {/* Gallery Images */}
                            {product.images?.map((img, index) => (
                                <div
                                    key={img.id || index}
                                    className={`gallery-thumb-wrapper ${mainImage === img.url ? 'active' : ''}`}
                                    onClick={() => setMainImage(img.url)}
                                >
                                    <img src={img.url} alt="Gallery" className="gallery-thumb" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pd-card status-card">
                        <h3 className="card-heading">Trạng thái kho hàng</h3>
                        <div className="stock-health">
                            <div className="stock-circle-indicator">
                                <svg viewBox="0 0 36 36" className="circular-chart">
                                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--bg-hover)" strokeWidth="3" />
                                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--primary-color)" strokeWidth="3" strokeDasharray={`${Math.min(product.stock_quantity, 100)}, 100`} />
                                </svg>
                                <span className="stock-number">{product.stock_quantity}</span>
                            </div>
                            <div className="stock-details-text">
                                <p className="stock-status-text">
                                    {product.stock_quantity > 0 ? 'Còn hàng' : 'Hết hàng'}
                                </p>
                                <span className="stock-sub-text">trong kho</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Information */}
                <div className="pd-column-right">

                    {/* Header Info Card */}
                    <div className="pd-card header-info-card">
                        <div className="product-identity">
                            <h2 className="product-name">{product.name}</h2>
                            <div className="product-badges">
                                <span className={`badge ${product.status}`}>
                                    {product.status === 'active' ? 'Đang bán' : (product.status === 'inactive' ? 'Tạm ẩn' : product.status)}
                                </span>
                                <span className="badge sku">SKU: {product.sku}</span>
                                <span className="badge category">{product.category_name}</span>
                                {product.brand_name && <span className="badge category">{product.brand_name}</span>}
                            </div>
                        </div>

                        <div className="product-pricing">
                            <div className="price-group">
                                {product.sale_price ? (
                                    <>
                                        <span className="current-price">
                                            ${product.sale_price}
                                        </span>
                                        <span className="original-price line-through">
                                            ${product.price}
                                        </span>
                                    </>
                                ) : (
                                    <span className="current-price">
                                        ${product.price}
                                    </span>
                                )}
                            </div>
                            <span className="tax-note">Đã bao gồm thuế</span>
                        </div>

                        <div className="short-description-box">
                            <p>{product.short_description}</p>
                        </div>
                    </div>

                    <div className="pd-card tabs-card">
                        <div className="tabs-navigation">
                            <button
                                onClick={() => setActiveTab('overview')}
                                className={`tab-item ${activeTab === 'overview' ? 'active' : ''}`}
                            >
                                Tổng quan
                            </button>
                            <button
                                onClick={() => setActiveTab('specs')}
                                className={`tab-item ${activeTab === 'specs' ? 'active' : ''}`}
                            >
                                Thông số
                            </button>
                            <button
                                onClick={() => setActiveTab('variants')}
                                className={`tab-item ${activeTab === 'variants' ? 'active' : ''}`}
                            >
                                Biến thể
                            </button>
                        </div>

                        <div className="tabs-content-area">
                            {activeTab === 'overview' && (
                                <div className="tab-pane overview-pane">
                                    <div className="description-text" style={{ whiteSpace: 'pre-line' }}>{product.description}</div>
                                </div>
                            )}

                            {activeTab === 'specs' && (
                                <div className="tab-pane specs-pane">
                                    <table className="custom-table specs-table">
                                        <tbody>
                                            {product.specs && product.specs.length > 0 ? product.specs.map((spec, i) => (
                                                <tr key={i}>
                                                    <td className="spec-label">{spec.name}</td>
                                                    <td className="spec-value">{spec.value}</td>
                                                </tr>
                                            )) : (
                                                <tr><td colSpan="2" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Chưa có thông số kỹ thuật</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {activeTab === 'variants' && (
                                <div className="tab-pane variants-pane">
                                    <table className="custom-table variants-table">
                                        <thead>
                                            <tr>
                                                <th>Mã SKU</th>
                                                <th>Thuộc tính</th>
                                                <th>Giá bán</th>
                                                <th>Tồn kho</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {product.variants && product.variants.length > 0 ? product.variants.map(variant => (
                                                <tr key={variant.id}>
                                                    <td className="mono-font">{variant.sku}</td>
                                                    <td>
                                                        <div className="variant-tags">
                                                            {variant.attributes ? (
                                                                Array.isArray(variant.attributes) ? (
                                                                    variant.attributes.map((attr, idx) => (
                                                                        <span key={idx} className="variant-tag">
                                                                            {attr.key}: {attr.value}
                                                                        </span>
                                                                    ))
                                                                ) : Object.keys(variant.attributes).length > 0 ? (
                                                                    Object.entries(variant.attributes).map(([key, value], idx) => (
                                                                        <span key={idx} className="variant-tag">
                                                                            {key}: {value}
                                                                        </span>
                                                                    ))
                                                                ) : <span className="text-secondary text-sm">Mặc định</span>
                                                            ) : <span className="text-secondary text-sm">Mặc định</span>}
                                                        </div>
                                                    </td>
                                                    <td className="price-font">${variant.price}</td>
                                                    <td>
                                                        <span className={`stock-badge ${variant.stock_quantity > 0 ? 'instock' : 'outstock'}`}>
                                                            {variant.stock_quantity}
                                                        </span>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Chưa có biến thể</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
