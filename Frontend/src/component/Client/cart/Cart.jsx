import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../../style/clientcss/cart/cart.css'
import Navmenu from '../../UI/Navmenu';
import Footer from '../../UI/Footer';
import Api from '../../../api/Api';
import echo from '../../../utils/echo';
import { sileo } from 'sileo';

import { useAuth } from '../../../context/AuthContext';

const Cart = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);

    const [loading, setLoading] = useState(true);

    const fetchCart = async () => {
        try {
            const res = await Api.get('/client/cart');
            const data = res.data.data ?? res.data;
            setCartItems(data.items || []);
            setLoading(false);
        } catch (error) {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
        window.scrollTo(0, 0);

        if (user && user.id) {
            const channel = echo.private(`App.Models.User.${user.id}`)
                .listen('.cart.updated', (data) => {
                    fetchCart();
                });

            return () => {
                echo.leave(`App.Models.User.${user.id}`);
            };
        }
    }, [user]);

    const updateQuantity = async (itemId, delta, currentQty) => {
        const newQty = currentQty + delta;

        if (newQty <= 0) {
            const confirmDelete = window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?");
            if (confirmDelete) {
                await removeItem(itemId);
            }
            return;
        }

        try {
            setCartItems(prev => prev.map(item =>
                item.id === itemId ? { ...item, quantity: newQty } : item
            ));

            await Api.put(`/client/cart/${itemId}`, { quantity: newQty });
        } catch (error) {
            fetchCart();
            sileo.error({
                title: "Lỗi cập nhật",
                description: "Không thể cập nhật số lượng. Vui lòng thử lại sau."
            });
        }
    };

    const removeItem = async (itemId) => {
        try {
            await Api.delete(`/client/cart/${itemId}`);
            setCartItems(prev => prev.filter(item => item.id !== itemId));
        } catch (error) {
            console.error("Failed to remove item:", error);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(price);
    };

    const subtotal = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    if (cartItems.length === 0) {
        return (
            <div className="cart-page">
                <Navmenu />
                <main className="cart-container">
                    <h1 className="cart-title">Giỏ hàng của bạn</h1>

                    <div className="cart-empty reveal active">
                        <div className="cart-empty-icon">🛒</div>
                        <h2>Giỏ hàng đang trống</h2>
                        <p>Có vẻ như bạn chưa thêm sản phẩm nào vào giỏ hàng của mình.</p>

                        <Link
                            to="/products"
                            className="mimic-button mimic-btn-xl mimic-btn-indigo"
                            style={{
                                textDecoration: 'none',
                                display: 'inline-block',
                                marginTop: '1rem',
                                color: 'white',
                                backgroundColor: 'black',
                                padding: '10px 20px'
                            }}
                        >
                            Bắt đầu mua sắm
                        </Link>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="cart-page">
            <Navmenu />
            <main className="cart-container">
                <h1 className="cart-title">
                    Giỏ hàng của bạn ({cartItems.length})
                </h1>

                <div className="cart-layout">
                    {/* ITEMS */}
                    <div className="cart-items-list">
                        {cartItems.map((item, idx) => (
                            <div key={`${item.product_id}-${item.variant_id || idx}`} className="cart-item reveal active">
                                <div className="cart-item-img-box">
                                    {item.image_url ? (
                                        <img
                                            src={item.image_url}
                                            alt={item.name}
                                            className="cart-item-img"
                                        />
                                    ) : (
                                        <div className="cart-item-placeholder">📦</div>
                                    )}
                                </div>

                                <div className="cart-item-details">
                                    <div className="cart-item-header">
                                        <div>
                                            <p
                                                className="card-category"
                                            >
                                                {item.brand_name || 'SẢN PHẨM'}
                                            </p>
                                            <h3 className="cart-item-name">
                                                {item.name}
                                            </h3>
                                            {item.sku && (
                                                <p className="cart-item-sku">SKU: {item.sku}</p>
                                            )}
                                        </div>

                                        <div className="cart-item-price">
                                            {formatPrice(item.price * item.quantity)}
                                        </div>
                                    </div>

                                    <div className="cart-item-controls">
                                        <div className="qty-control">
                                            <button
                                                className="qty-btn"
                                                onClick={() => updateQuantity(item.id, -1, item.quantity)}
                                            >
                                                -
                                            </button>
                                            <div className="qty-val">
                                                {item.quantity}
                                            </div>
                                            <button
                                                className="qty-btn"
                                                onClick={() => updateQuantity(item.id, 1, item.quantity)}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <button
                                            className="remove-btn"
                                            title="Xóa sản phẩm"
                                            onClick={() => removeItem(item.id)}
                                        >
                                            <svg
                                                width="20"
                                                height="20"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* SUMMARY */}
                    <div className="cart-summary reveal active">
                        <h3 className="summary-title">Tóm tắt đơn hàng</h3>

                        <div className="summary-row">
                            <span>Tạm tính</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        <div className="summary-row">
                            <span>Phí vận chuyển</span>
                            <span>Tính khi thanh toán</span>
                        </div>

                        <div className="summary-row total">
                            <span>Tổng cộng</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        <button className="checkout-btn" onClick={() => navigate('/order')}>
                            Tiến hành thanh toán
                        </button>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};
export default Cart;
