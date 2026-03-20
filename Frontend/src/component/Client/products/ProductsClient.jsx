import React, { useState, useEffect, useRef, memo } from 'react';
import Navmenu from '../../../component/UI/Navmenu';
import Footer from '../../../component/UI/Footer';
import '../../../style/clientcss/products/products-client.css';
import { Link } from 'react-router-dom';
import Api from '../../../api/Api';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../hook/useCart';


const ProductCard = memo(({ product, onAddToCart, index }) => (
    <div
        className="prod-card-2d"
        style={{ animationDelay: `${index * 0.05}s` }}
    >
        <div className="card-img-box">
            {product.images?.[0]?.url ? (
                <img src={product.images[0].url} alt={product.name} className="card-img" />
            ) : product.thumbnail ? (
                <img src={product.thumbnail} alt={product.name} className="card-img" />
            ) : (
                <span style={{ fontSize: '2rem' }}>📦</span>
            )}
        </div>
        <div className="card-info">
            <h3 className="card-title" title={product.name}>{product.name}</h3>
            <div className="card-footer">
                <span className="card-price">${(product.sale_price || product.price).toLocaleString('en-US')}</span>
                <div className="card-actions">
                    <button className="action-btn-2d" title="Add to Wishlist">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </button>
                    <Link to={`/products/${product.id}`} className="action-btn-2d" title="View Details">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </Link>
                    <button
                        className="action-btn-2d"
                        title="Add to Cart"
                        onClick={() => onAddToCart(product)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    </div>
));

const CategoryProductSection = memo(({ category, onAddToCart }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetched, setFetched] = useState(false);
    const sectionRef = useRef(null);

    const fetchProducts = async () => {
        if (fetched) return;
        setLoading(true);
        try {
            const response = await Api.get('/client/products', {
                params: { category: category.slug, page: 1 }
            });
            setProducts(response.data.data);
            setFetched(true);
        } catch (error) {
            console.error(`Error fetching products for ${category.name}:`, error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                fetchProducts();
                observer.disconnect();
            }
        }, { threshold: 0.1 });

        if (sectionRef.current) observer.observe(sectionRef.current);
        return () => observer.disconnect();
    }, [category.slug]);

    if (!fetched && !loading) return <div ref={sectionRef} style={{ height: '200px' }}></div>;
    if (fetched && products.length === 0) return null;

    return (
        <section className="mb-12" ref={sectionRef}>
            <div className="category-section-header">
                <h2 className="cat-sect-title">{category.name}</h2>
                <Link to={`/products/category/${category.slug}`} className="view-all-link text-indigo-600 hover:text-indigo-800">
                    Xem tất cả &rarr;
                </Link>
            </div>

            <div className="products-grid">
                {products.map((product, index) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        index={index}
                        onAddToCart={onAddToCart}
                    />
                ))}
            </div>
            {loading && <div className="loader-sentinel"><div className="loader-spinner"></div></div>}
        </section>
    );
});

const ProductsClient = () => {
    const [categories, setCategories] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await Api.get('/client/categories');
                setCategories(response.data.data || response.data);
            } catch (error) {
                console.error("Error fetching categories:", error);
            }
        };
        fetchCategories();
    }, []);

    const handleSearchChange = async (e) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.trim().length > 0) {
            setIsSearching(true);
            try {
                const response = await Api.get('/client/products', {
                    params: { search: query }
                });
                setSearchResults(response.data.data);
            } catch (error) {
                console.error("Search error:", error);
            }
        } else {
            setIsSearching(false);
            setSearchResults([]);
        }
    };

    return (
        <div className="products-page">
            <Navmenu />
            <main className="container-custom">
                <section className="mb-12">
                    <h1 className="text-4xl font-black uppercase mb-6 mimic-text">Cửa Hàng</h1>
                    <div className="search-container">
                        <input
                            type="text"
                            className="search-input-2d"
                            placeholder="Tìm kiếm sản phẩm theo tên..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                        />
                    </div>
                </section>

                <div className="products-layout-refactored">
                    {isSearching ? (
                        <section>
                            <h2 className="filter-title">Kết quả tìm kiếm cho "{searchQuery}"</h2>
                            <div className="products-grid">
                                {searchResults.map((product, index) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        index={index}
                                        onAddToCart={addToCart}
                                    />
                                ))}
                                {searchResults.length === 0 && <p className="text-center font-bold">Không tìm thấy sản phẩm nào.</p>}
                            </div>
                        </section>
                    ) : (
                        <div className="category-stack">
                            {categories.map(category => (
                                <CategoryProductSection
                                    key={category.id}
                                    category={category}
                                    onAddToCart={addToCart}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default ProductsClient;
