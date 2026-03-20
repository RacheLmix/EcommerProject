import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Api from '../../../api/Api';
import Navmenu from '../../UI/Navmenu';
import Footer from '../../UI/Footer';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../hook/useCart';
import echo from '../../../utils/echo';
import '../../../style/clientcss/products/productDetails.css';

const ProductDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const { addToCart, addingItemId } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await Api.get(`/client/products/${id}`);
                setProduct(response.data.data || response.data);
            } catch (error) {
                console.error("Error fetching product details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
        window.scrollTo(0, 0);
    }, [id]);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="not-found-container">
                <h2 className="not-found-title">Product not found</h2>
                <Link to="/products" className="back-btn">
                    Back to Store
                </Link>
            </div>
        );
    }

    const handleAddToCartClick = async () => {
        const variantId = selectedVariant ? selectedVariant.id : null;
        await addToCart(product, variantId, quantity);
    };

    const hasImages = product.images && product.images.length > 0;
    const currentPrice = selectedVariant ? selectedVariant.price : (product.sale_price || product.price);
    const oldPrice = selectedVariant ? null : (product.sale_price ? product.price : null);
    const stock = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;

    return (
        <div className="product-details-container">
            <Navmenu />

            <main className="product-main">
                <nav className="breadcrumbs">
                    <Link to="/" className="breadcrumb-link">Home</Link>
                    <span className="breadcrumb-separator">/</span>
                    <Link to="/products" className="breadcrumb-link">Products</Link>
                    {product.category_name && (
                        <>
                            <span className="breadcrumb-separator">/</span>
                            <Link to={`/products?category=${product.category_id}`} className="breadcrumb-link">{product.category_name}</Link>
                        </>
                    )}
                    <span className="breadcrumb-separator">/</span>
                    <span className="breadcrumb-active">{product.name}</span>
                </nav>

                <div className="product-grid">
                    <div className="gallery-container">
                        <div className="main-image-wrapper group">
                            {hasImages ? (
                                <img
                                    src={product.images[selectedImage]?.url || product.thumbnail || 'https://via.placeholder.com/600'}
                                    alt={product.name}
                                    className="main-image"
                                />
                            ) : product.thumbnail ? (
                                <img
                                    src={product.thumbnail}
                                    alt={product.name}
                                    className="main-image"
                                />
                            ) : (
                                <div className="empty-image-placeholder">📦</div>
                            )}
                            {product.sale_price && !selectedVariant && (
                                <div className="sale-badge">
                                    SALE
                                </div>
                            )}
                        </div>

                        {hasImages && product.images.length > 1 && (
                            <div className="thumbnail-list">
                                {product.images.map((img, idx) => (
                                    <button
                                        key={img.id || idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`thumbnail-btn ${selectedImage === idx
                                            ? 'thumbnail-active'
                                            : 'thumbnail-inactive'
                                            }`}
                                    >
                                        <img src={img.url} alt="" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="product-info-col">
                        <div className="mb-2">
                            {product.brand_name && (
                                <span className="brand-badge">
                                    {product.brand_name}
                                </span>
                            )}
                        </div>

                        <h1 className="product-title">
                            {product.name}
                        </h1>

                        <div className="sku-text">
                            SKU: {selectedVariant ? selectedVariant.sku : product.sku}
                        </div>

                        {product.short_description && (
                            <p className="product-short-desc">
                                {product.short_description}
                            </p>
                        )}

                        <div className="price-container">
                            <span className="current-price">
                                ${currentPrice?.toLocaleString('en-US')}
                            </span>
                            {oldPrice && (
                                <span className="old-price">
                                    ${oldPrice?.toLocaleString('en-US')}
                                </span>
                            )}
                        </div>

                        {/* Variants Selection */}
                        {product.variants && product.variants.length > 0 && (
                            <div className="variants-section">
                                <span className="spec-label">Options</span>
                                <div className="variants-list">
                                    <button
                                        className={`variant-btn ${!selectedVariant ? 'active' : ''}`}
                                        onClick={() => setSelectedVariant(null)}
                                    >
                                        Standard
                                    </button>
                                    {product.variants.map(variant => (
                                        <button
                                            key={variant.id}
                                            className={`variant-btn ${selectedVariant?.id === variant.id ? 'active' : ''}`}
                                            onClick={() => setSelectedVariant(variant)}
                                        >
                                            {(() => {
                                                try {
                                                    const attrs = typeof variant.attributes === 'string'
                                                        ? JSON.parse(variant.attributes)
                                                        : variant.attributes;

                                                    if (typeof attrs === 'object' && attrs !== null) {
                                                        return Object.entries(attrs)
                                                            .map(([key, value]) => `${key}: ${value}`)
                                                            .join(', ');
                                                    }
                                                    return String(attrs);
                                                } catch (e) {
                                                    return String(variant.attributes);
                                                }
                                            })()}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Specs Short List */}
                        <div className="specs-grid">
                            <div className="spec-box">
                                <span className="spec-label">Availability</span>
                                <span className={`spec-value ${stock > 0 ? 'text-emerald' : 'text-rose'}`}>
                                    {stock > 0 ? `In Stock (${stock})` : 'Out of Stock'}
                                </span>
                            </div>
                            <div className="spec-box">
                                <span className="spec-label">Brand</span>
                                <span className="spec-value text-slate">
                                    {product.brand_name || 'Generic'}
                                </span>
                            </div>
                            {/* Dynamic Specs from Resource */}
                            {product.specs && product.specs.slice(0, 4).map((spec, index) => (
                                <div key={index} className="spec-box">
                                    <span className="spec-label">{spec.name}</span>
                                    <span className="spec-value text-slate">{spec.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="actions-container">
                            <div className="action-row">
                                <div className="qty-control">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="qty-btn"
                                    >
                                        -
                                    </button>
                                    <span className="qty-display">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="qty-btn"
                                    >
                                        +
                                    </button>
                                </div>
                                <button
                                    onClick={handleAddToCartClick}
                                    className="add-to-cart-btn"
                                    disabled={stock <= 0 || addingItemId === product.id}
                                    style={{
                                        opacity: (stock <= 0 || addingItemId === product.id) ? 0.5 : 1,
                                        cursor: (stock <= 0 || addingItemId === product.id) ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                                    </svg>
                                    {addingItemId === product.id ? 'Đang thêm...' : (stock > 0 ? 'Thêm vào giỏ hàng' : 'Hết hàng')}
                                </button>
                                <button className="wishlist-btn">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Additional Details Sections */}
                <div className="bottom-description">
                    <h2 className="section-title">Product Description</h2>
                    <div className="prose-content">
                        {product.description ? (
                            <p dangerouslySetInnerHTML={{ __html: product.description }}></p>
                        ) : (
                            <p>No description available.</p>
                        )}
                    </div>

                    {/* Full Specs Table if there are many specs */}
                    {product.specs && product.specs.length > 0 && (
                        <div className="specs-full-section">
                            <h3 className="section-title" style={{ marginTop: '3rem' }}>Technical Specifications</h3>
                            <div className="specs-table">
                                {product.specs.map((spec, index) => (
                                    <div key={index} className="specs-row">
                                        <div className="specs-name">{spec.name}</div>
                                        <div className="specs-val">{spec.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

            </main>
            <Footer />
        </div>
    );
};

export default ProductDetails;
