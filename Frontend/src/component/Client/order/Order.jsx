import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Api from '../../../api/Api';
import { sileo } from 'sileo';
import { useAuth } from '../../../context/AuthContext';
import Navmenu from '../../UI/Navmenu';
import Footer from '../../UI/Footer';
import '../../../style/clientcss/order/order.css';

const Order = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [selectedAddressIndex, setSelectedAddressIndex] = useState(-1); // -1 means "New Address"
    const [isCreatingNewAddress, setIsCreatingNewAddress] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        address: '', // mapped to address_line1
        city: '',
        message: ''
    });

    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [loading, setLoading] = useState(true); // Set to true initially for loading data

    // Load Cart & Addresses
    useEffect(() => {
        const fetchOrderData = async () => {
            try {
                // Tải giỏ hàng từ API
                const cartRes = await Api.get('/client/cart');
                const cartData = cartRes.data.data ?? cartRes.data;
                const items = cartData.items || [];

                if (items.length === 0) {
                    navigate('/cart');
                    return;
                }
                setCartItems(items);

                const addrRes = await Api.get('/client/addresses');
                const addresses = addrRes.data.data || [];
                setSavedAddresses(addresses);

                const fullName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '';
                setFormData(prev => ({
                    ...prev,
                    full_name: fullName || user.name || '',
                    phone: user.phone || ''
                }));

                const defaultAddrIdx = addresses.findIndex(a => a.is_default);
                if (defaultAddrIdx !== -1) {
                    setSelectedAddressIndex(defaultAddrIdx);
                } else if (addresses.length > 0) {
                    setSelectedAddressIndex(0);
                } else {
                    setIsCreatingNewAddress(true);
                }
            } catch (error) {
                console.error("Lỗi khi tải dữ liệu đơn hàng:", error);
                sileo.error({
                    title: "Lỗi tải dữ liệu",
                    description: "Không thể tải thông tin giỏ hàng hoặc địa chỉ. Vui lòng thử lại."
                });
                navigate('/cart');
            } finally {
                setLoading(false);
            }
        };

        if (user && user.id) {
            fetchOrderData();
        }
    }, [user, navigate]);

    // Update form when address selection changes
    useEffect(() => {
        if (selectedAddressIndex >= 0 && savedAddresses[selectedAddressIndex]) {
            const addr = savedAddresses[selectedAddressIndex];
            setFormData(prev => ({
                ...prev,
                full_name: addr.full_name,
                phone: addr.phone,
                address: addr.address_line1,
                city: addr.city
            }));
            setIsCreatingNewAddress(false);
        } else if (selectedAddressIndex === -1) {
            setIsCreatingNewAddress(true);
            setFormData({
                full_name: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '',
                phone: user?.phone || '',
                address: '',
                city: '',
                message: ''
            });
        }
    }, [selectedAddressIndex, savedAddresses, user]);


    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const calculateSubtotal = () => {
        return cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Validation
        if (!formData.address || !formData.phone || !formData.full_name || !formData.city) {
            sileo.warning({
                title: "Thiếu thông tin",
                description: "Vui lòng điền đầy đủ các thông tin bắt buộc về địa chỉ giao hàng!"
            });
            setLoading(false);
            return;
        }

        try {
            // 1. Lưu địa chỉ lên server nếu là địa chỉ mới
            if (isCreatingNewAddress) {
                try {
                    await Api.post('/client/addresses', {
                        full_name: formData.full_name,
                        phone: formData.phone,
                        address_line1: formData.address,
                        city: formData.city,
                        is_default: savedAddresses.length === 0 ? 1 : 0
                    });
                } catch (addrErr) {
                    if (addrErr.response?.status === 422) {
                        sileo.error({
                            title: "Giới hạn địa chỉ",
                            description: addrErr.response.data.message
                        });
                        setLoading(false);
                        return;
                    }
                    throw new Error("Không thể lưu địa chỉ mới. Vui lòng thử lại.");
                }
            }

            // 2. Tổng hợp Payload và đặt hàng
            const orderPayload = {
                shipping_address: {
                    full_name: formData.full_name,
                    phone: formData.phone,
                    address: formData.address,
                    city: formData.city,
                },
                notes: formData.message,
                payment_method: paymentMethod,
                items: cartItems.map(item => ({
                    product_id: item.product_id,
                    product_name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                    variant_id: item.variant_id
                }))
            };

            const response = await Api.post('/client/orders', orderPayload);

            if (response.status === 200 || response.status === 201) {
                sileo.success({
                    title: "Đặt hàng thành công",
                    description: "Cảm ơn bạn đã tin tưởng. Đơn hàng của bạn đang được xử lý!"
                });
                navigate('/profile');
            } else {
                throw new Error("Đặt hàng thất bại");
            }

        } catch (error) {
            sileo.error({
                title: "Lỗi đặt hàng",
                description: error.response?.data?.error || error.message || "Không thể đặt hàng. Vui lòng thử lại sau."
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading && cartItems.length === 0) {
        return (
            <div className="order-page">
                <Navmenu />
                <main className="order-container">
                    <p style={{ textAlign: 'center', padding: '50px' }}>Đang tải dữ liệu thanh toán...</p>
                </main>
                <Footer />
            </div>
        )
    }

    const subtotal = calculateSubtotal();
    const shipping = 0;
    const total = subtotal + shipping;

    return (
        <div className="order-page">
            <Navmenu />
            <main className="order-container">
                <h1 className="order-title">Thanh toán</h1>

                <div className="order-layout">
                    {/* LEFT COLUMN: Shipping & Payment */}
                    <div className="order-form-section">
                        {/* 1. Address Selection */}
                        <div className="form-group-box">
                            <h2 className="section-header">Địa chỉ giao hàng</h2>

                            {savedAddresses.length > 0 && (
                                <div className="saved-addresses-grid">
                                    {savedAddresses.map((addr, idx) => (
                                        <div
                                            key={idx}
                                            className={`address-card ${selectedAddressIndex === idx ? 'selected' : ''}`}
                                            onClick={() => setSelectedAddressIndex(idx)}
                                        >
                                            <div className="addr-header">
                                                <span className="addr-name">{addr.full_name}</span>
                                                {selectedAddressIndex === idx && <span className="check-icon">✓</span>}
                                            </div>
                                            <p>{addr.phone}</p>
                                            <p>{addr.address_line1}, {addr.city}</p>
                                        </div>
                                    ))}

                                    {savedAddresses.length < 2 && (
                                        <div
                                            className={`address-card new-addr-btn ${selectedAddressIndex === -1 ? 'selected' : ''}`}
                                            onClick={() => setSelectedAddressIndex(-1)}
                                        >
                                            <span>+ Địa chỉ mới</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Address Form (Show if creating new or editing - actually always show inputs but pre-filled) */}
                            <div className={`address-inputs ${selectedAddressIndex !== -1 ? 'readonly-mode' : ''}`}>
                                <div className="input-row">
                                    <div className="input-group">
                                        <label>Họ và tên</label>
                                        <input
                                            type="text"
                                            name="full_name"
                                            value={formData.full_name}
                                            onChange={handleInputChange}
                                            readOnly={selectedAddressIndex !== -1}
                                            className="neubrutal-input"
                                            placeholder="Nhập họ và tên"
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label>Số điện thoại</label>
                                        <input
                                            type="text"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            readOnly={selectedAddressIndex !== -1}
                                            className="neubrutal-input"
                                            placeholder="Nhập số điện thoại"
                                        />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label>Tỉnh / Thành phố</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleInputChange}
                                        readOnly={selectedAddressIndex !== -1}
                                        className="neubrutal-input"
                                        placeholder="Ví dụ: Hà Nội"
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Địa chỉ cụ thể (Số nhà, tên đường)</label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        readOnly={selectedAddressIndex !== -1}
                                        className="neubrutal-input"
                                        placeholder="Ví dụ: Số 123, Đường Láng"
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Ghi chú đơn hàng (Tùy chọn)</label>
                                    <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        className="neubrutal-input"
                                        placeholder="Bạn muốn nhắn nhủ gì không?"
                                    ></textarea>
                                </div>
                            </div>
                        </div>

                        {/* 2. Payment Method */}
                        <div className="form-group-box">
                            <h2 className="section-header">Phương thức thanh toán</h2>
                            <div className="payment-options">
                                <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="cod"
                                        checked={paymentMethod === 'cod'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    />
                                    <span className="payment-label">Thanh toán khi nhận hàng (COD)</span>
                                </label>
                                <label className={`payment-option ${paymentMethod === 'banking' ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="banking"
                                        checked={paymentMethod === 'banking'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    />
                                    <span className="payment-label">Chuyển khoản trực tiếp</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Order Summary */}
                    <div className="order-summary-section">
                        <div className="neubrutal-card">
                            <h3 className="summary-title">Đơn hàng của bạn</h3>

                            <div className="summary-items">
                                {cartItems.map((item, idx) => (
                                    <div key={idx} className="summary-item">
                                        <div className="item-info">
                                            <span className="item-name">{item.name}</span>
                                            <span className="item-meta">SL: {item.quantity} {item.variant_id ? '(Phân loại)' : ''}</span>
                                        </div>
                                        <span className="item-price">${(item.price * item.quantity).toLocaleString('en-US')}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="summary-divider"></div>

                            <div className="summary-total-row">
                                <span>Tạm tính</span>
                                <span>${subtotal.toLocaleString('en-US')}</span>
                            </div>
                            <div className="summary-total-row">
                                <span>Phí vận chuyển</span>
                                <span>Miễn phí</span>
                            </div>
                            <div className="summary-total-row grand-total">
                                <span>Tổng cộng</span>
                                <span>${total.toLocaleString('en-US')}</span>
                            </div>

                            <button
                                className="place-order-btn"
                                onClick={handlePlaceOrder}
                                disabled={loading}
                            >
                                {loading ? 'Đang xử lý...' : 'Đặt hàng ngay'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Order;
