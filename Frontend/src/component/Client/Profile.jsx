import React, { useEffect, useState } from 'react';
import '../../style/clientcss/Profile.css';
import Navmenu from '../UI/Navmenu';
import Footer from '../UI/Footer';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import Api from '../../api/Api';
import { sileo } from 'sileo';
import echo from '../../utils/echo';


const Profile = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'orders', 'wishlist', 'vouchers', 'notifications', 'addresses'
    const [activities, setActivities] = useState({ order: null, review: null, wishlist: null });
    const [stats, setStats] = useState({ orders: 0, reviews: 0, wishlist: 0 });
    const [loading, setLoading] = useState(true);

    // Data for sub-tabs
    const [ordersData, setOrdersData] = useState([]);
    const [orderPagination, setOrderPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [wishlistData, setWishlistData] = useState([]);
    const [addressesData, setAddressesData] = useState([]);
    const [selectedDetailOrder, setSelectedDetailOrder] = useState(null);

    // Address Form State
    const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [addressForm, setAddressForm] = useState({
        full_name: '',
        phone: '',
        address_line1: '',
        city: '',
        is_default: false
    });

    useEffect(() => {
        document.title = 'Hồ sơ cá nhân';
        if (user) {
            fetchData();

            // Realtime listener for order, cart, and wishlist updates
            const channel = echo.private(`App.Models.User.${user.id}`)
                .listen('.order.updated', (data) => {
                    fetchData();
                })
                .listen('.cart.updated', (data) => {
                    fetchData();
                })
                .listen('.wishlist.updated', (data) => {
                    fetchData();
                });

            return () => {
                echo.leave(`App.Models.User.${user.id}`);
            };
        }
    }, [user]);

    const fetchOrders = async (page = 1) => {
        try {
            const res = await Api.get(`/client/orders?page=${page}`);
            setOrdersData(res.data.data || []);
            setOrderPagination({
                current_page: res.data.meta?.current_page || 1,
                last_page: res.data.meta?.last_page || 1,
                total: res.data.meta?.total || 0
            });
            return res.data;
        } catch (error) {
            console.error("Lỗi khi tải đơn hàng:", error);
            return null;
        }
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            const [ordersRes, wishlistRes, reviewsRes, addressesRes] = await Promise.all([
                Api.get('/client/orders?page=1'),
                Api.get('/client/wishlist'),
                Api.get('/client/user-reviews'),
                Api.get('/client/addresses')
            ]);

            const orders = ordersRes.data.data || [];
            const wishlist = wishlistRes.data.data || [];
            const reviews = reviewsRes.data.data || [];
            const addresses = addressesRes.data.data || [];

            setOrdersData(orders);
            setOrderPagination({
                current_page: ordersRes.data.meta?.current_page || 1,
                last_page: ordersRes.data.meta?.last_page || 1,
                total: ordersRes.data.meta?.total || (ordersRes.data.data ? ordersRes.data.data.length : 0)
            });
            setWishlistData(wishlist);
            setAddressesData(addresses);

            setStats({
                orders: ordersRes.data.meta?.total || orders.length,
                reviews: reviews.length,
                wishlist: wishlist.length
            });

            const lastOrder = orders.length > 0 ? {
                date: new Date(orders[0].created_at || orders[0].date),
                title: `Đơn hàng #${orders[0].order_number}`,
                desc: `Trạng thái: ${formatStatus(orders[0].status)}`,
                icon: 'icon-box',
                color: 'var(--mimic-indigo)'
            } : null;

            const lastReview = reviews.length > 0 ? {
                date: new Date(reviews[0].created_at),
                title: `Đánh giá: ${reviews[0].product?.name || 'Sản phẩm'}`,
                desc: `Bạn đã đánh giá ${reviews[0].rating} sao: "${reviews[0].review ? reviews[0].review.substring(0, 50) : ''}${reviews[0].review && reviews[0].review.length > 50 ? '...' : ''}"`,
                icon: 'icon-star',
                color: 'var(--mimic-amber)'
            } : null;

            const lastWishlist = wishlist.length > 0 ? {
                date: new Date(wishlist[0].created_at || Date.now()),
                title: `Yêu thích: ${wishlist[0].product?.name || 'Sản phẩm'}`,
                desc: `Sản phẩm đã được thêm vào danh sách yêu thích của bạn.`,
                icon: 'icon-heart',
                color: 'var(--mimic-rose)'
            } : null;

            setActivities({ order: lastOrder, review: lastReview, wishlist: lastWishlist });
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatStatus = (status) => {
        const statuses = {
            'pending': 'Đang chờ',
            'processing': 'Đang xử lý',
            'shipped': 'Đang giao',
            'delivered': 'Đã giao',
            'cancelled': 'Đã hủy'
        };
        return statuses[status] || status;
    };

    const timeAgo = (date) => {
        const seconds = Math.floor((new Date() - date) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " năm trước";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " tháng trước";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " ngày trước";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " giờ trước";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " phút trước";
        return "Vừa xong";
    };

    const handleDeleteAddress = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa địa chỉ này?')) {
            try {
                await Api.delete(`/client/addresses/${id}`);
                fetchData();
                sileo.success({ title: "Thành công", description: "Đã xóa địa chỉ." });
            } catch (error) {
                console.error("Lỗi xóa địa chỉ:", error);
            }
        }
    };

    const handleAddressFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAddressForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const openAddressForm = (addr = null) => {
        if (addr) {
            setEditingAddress(addr);
            setAddressForm({
                full_name: addr.full_name,
                phone: addr.phone,
                address_line1: addr.address_line1,
                city: addr.city,
                is_default: !!addr.is_default
            });
        } else {
            setEditingAddress(null);
            setAddressForm({
                full_name: '',
                phone: '',
                address_line1: '',
                city: '',
                is_default: addressesData.length === 0
            });
        }
        setIsAddressFormOpen(true);
    };

    const handleAddressSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingAddress) {
                await Api.put(`/client/addresses/${editingAddress.id}`, addressForm);
                sileo.success({ title: "Thành công", description: "Đã cập nhật địa chỉ." });
            } else {
                await Api.post('/client/addresses', addressForm);
                sileo.success({ title: "Thành công", description: "Đã thêm địa chỉ mới." });
            }
            setIsAddressFormOpen(false);
            fetchData();
        } catch (error) {
            console.error("Lỗi lưu địa chỉ:", error);
            sileo.error({ title: "Lỗi", description: "Không thể lưu địa chỉ. Vui lòng thử lại." });
        }
    };

    const renderOverview = () => (
        <>
            <h2>
                Hoạt động gần đây
                <div className="section-divider"></div>
            </h2>

            <div className="activity-grid">
                {/* Recent Order */}
                <div className="activity-card mimic-border mimic-shadow-sm">
                    <div className="activity-icon mimic-border" style={{ background: activities.order ? activities.order.color : '#eee' }}>
                        <span className={`mimic-icon ${activities.order ? activities.order.icon : 'icon-box'}`}></span>
                    </div>
                    {activities.order ? (
                        <>
                            <span className="activity-date">{timeAgo(activities.order.date)}</span>
                            <h3 className="activity-title">{activities.order.title}</h3>
                            <p className="activity-desc">{activities.order.desc}</p>
                        </>
                    ) : (
                        <>
                            <span className="activity-date">Trống</span>
                            <h3 className="activity-title">Đơn hàng mới nhất</h3>
                            <p className="activity-desc">Bạn chưa thực hiện đơn hàng nào.</p>
                        </>
                    )}
                </div>

                {/* Recent Review */}
                <div className="activity-card mimic-border mimic-shadow-sm">
                    <div className="activity-icon mimic-border" style={{ background: activities.review ? activities.review.color : '#eee' }}>
                        <span className={`mimic-icon ${activities.review ? activities.review.icon : 'icon-star'}`}></span>
                    </div>
                    {activities.review ? (
                        <>
                            <span className="activity-date">{timeAgo(activities.review.date)}</span>
                            <h3 className="activity-title">{activities.review.title}</h3>
                            <p className="activity-desc">{activities.review.desc}</p>
                        </>
                    ) : (
                        <>
                            <span className="activity-date">Trống</span>
                            <h3 className="activity-title">Đánh giá mới nhất</h3>
                            <p className="activity-desc">Bạn chưa để lại đánh giá nào.</p>
                        </>
                    )}
                </div>

                {/* Recent Wishlist */}
                <div className="activity-card mimic-border mimic-shadow-sm">
                    <div className="activity-icon mimic-border" style={{ background: activities.wishlist ? activities.wishlist.color : '#eee' }}>
                        <span className={`mimic-icon ${activities.wishlist ? activities.wishlist.icon : 'icon-heart'}`}></span>
                    </div>
                    {activities.wishlist ? (
                        <>
                            <span className="activity-date">{timeAgo(activities.wishlist.date)}</span>
                            <h3 className="activity-title">{activities.wishlist.title}</h3>
                            <p className="activity-desc">{activities.wishlist.desc}</p>
                        </>
                    ) : (
                        <>
                            <span className="activity-date">Trống</span>
                            <h3 className="activity-title">Yêu thích mới nhất</h3>
                            <p className="activity-desc">Wishlist của bạn đang trống.</p>
                        </>
                    )}
                </div>
            </div>

            <h2 style={{ marginTop: '3rem' }}>
                Sản phẩm gợi ý
                <div className="section-divider"></div>
            </h2>

            <div className="activity-grid">
                <div className="activity-card mimic-border mimic-shadow-sm">
                    <div style={{ height: '150px', background: '#eee', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}
                        className="mimic-border">
                        <span className="mimic-icon icon-headset" style={{ transform: 'scale(2)' }}></span>
                    </div>
                    <h3 className="activity-title">Gaming Headset Pro</h3>
                    <p className="activity-desc text-indigo font-black">$89.00</p>
                </div>
                <div className="activity-card mimic-border mimic-shadow-sm">
                    <div style={{ height: '150px', background: '#eee', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}
                        className="mimic-border">
                        <span className="mimic-icon icon-keyboard" style={{ transform: 'scale(2)' }}></span>
                    </div>
                    <h3 className="activity-title">RGB Keyboard 60%</h3>
                    <p className="activity-desc text-indigo font-black">$120.00</p>
                </div>
            </div>
        </>
    );

    const renderOrders = () => (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>
                    Đơn hàng của bạn
                    <div className="section-divider"></div>
                </h2>
                {orderPagination.total > 0 && <span className="activity-desc">Tổng cộng: {orderPagination.total} đơn hàng</span>}
            </div>
            <div className="orders-list">
                {ordersData.length > 0 ? (
                    <>
                        {ordersData.map(order => (
                            <div key={order.id} className="activity-card mimic-border mimic-shadow-sm" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 className="activity-title">#{order.order_number}</h3>
                                    <p className="activity-desc">{new Date(order.created_at).toLocaleDateString()} - {order.items_count} sản phẩm</p>
                                    <span className={`badge-status ${order.status}`} style={{ display: 'inline-block', marginTop: '0.5rem', padding: '0.2rem 0.5rem', background: 'var(--mimic-indigo)', color: 'white', fontWeight: 'bold' }}>
                                        {formatStatus(order.status)}
                                    </span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p className="font-black" style={{ fontSize: '1.2rem' }}>${Number(order.grand_total).toLocaleString('en-US')}</p>
                                    <button
                                        onClick={() => setSelectedDetailOrder(order)}
                                        className="btn mimic-border bg-white mimic-shadow-sm"
                                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', marginTop: '0.5rem', cursor: 'pointer' }}
                                    >
                                        Chi tiết
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Pagination Controls */}
                        {orderPagination.last_page > 1 && (
                            <div className="pagination mimic-border mimic-shadow-sm" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', padding: '1rem', marginTop: '1rem', background: 'white' }}>
                                <button
                                    onClick={() => fetchOrders(orderPagination.current_page - 1)}
                                    disabled={orderPagination.current_page === 1}
                                    className="btn mimic-border bg-white"
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    &larr; Trước
                                </button>
                                <span className="font-black">Trang {orderPagination.current_page} / {orderPagination.last_page}</span>
                                <button
                                    onClick={() => fetchOrders(orderPagination.current_page + 1)}
                                    disabled={orderPagination.current_page === orderPagination.last_page}
                                    className="btn mimic-border bg-white"
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    Sau &rarr;
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <p>Bạn chưa có đơn hàng nào.</p>
                )}
            </div>
        </>
    );

    const renderWishlist = () => (
        <>
            <h2>
                Danh sách yêu thích
                <div className="section-divider"></div>
            </h2>
            <div className="activity-grid">
                {wishlistData.length > 0 ? (
                    wishlistData.map(item => (
                        <div key={item.id} className="activity-card mimic-border mimic-shadow-sm">
                            <div style={{ height: '150px', background: '#eee', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {item.product?.image ? <img src={item.product.image} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span className="mimic-icon icon-box" style={{ transform: 'scale(2)' }}></span>}
                            </div>
                            <h3 className="activity-title">{item.product?.name}</h3>
                            <p className="activity-desc text-indigo font-black">{Number(item.product?.price).toLocaleString()} ₫</p>
                            <button className="btn mimic-border bg-indigo mimic-shadow-sm" style={{ width: '100%', marginTop: '1rem', padding: '0.5rem' }}>
                                Mua ngay
                            </button>
                        </div>
                    ))
                ) : (
                    <p>Danh sách yêu thích của bạn đang trống.</p>
                )}
            </div>
        </>
    );

    const renderAddresses = () => (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0 }}>
                    Địa chỉ nhận hàng
                    <div className="section-divider"></div>
                </h2>
                {!isAddressFormOpen && addressesData.length < 2 && (
                    <button onClick={() => openAddressForm()} className="btn mimic-border bg-indigo mimic-shadow-sm" style={{ padding: '0.5rem 1rem' }}>
                        + Thêm mới
                    </button>
                )}
            </div>

            {isAddressFormOpen ? (
                <div className="activity-card mimic-border mimic-shadow-sm animate-reveal-up" style={{ padding: '2rem' }}>
                    <h3 className="activity-title" style={{ marginBottom: '1.5rem' }}>
                        {editingAddress ? 'Chỉnh sửa địa chỉ' : 'Thêm địa chỉ mới'}
                    </h3>
                    <form onSubmit={handleAddressSubmit}>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="stat-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Họ tên</label>
                                <input
                                    type="text"
                                    name="full_name"
                                    className="mimic-border"
                                    style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
                                    value={addressForm.full_name}
                                    onChange={handleAddressFormChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="stat-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Số điện thoại</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    className="mimic-border"
                                    style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
                                    value={addressForm.phone}
                                    onChange={handleAddressFormChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="stat-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Tỉnh / Thành phố</label>
                                <input
                                    type="text"
                                    name="city"
                                    className="mimic-border"
                                    style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
                                    value={addressForm.city}
                                    onChange={handleAddressFormChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="stat-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Địa chỉ chi tiết</label>
                                <input
                                    type="text"
                                    name="address_line1"
                                    className="mimic-border"
                                    style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
                                    value={addressForm.address_line1}
                                    onChange={handleAddressFormChange}
                                    required
                                />
                            </div>
                        </div>
                        <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                id="is_default"
                                name="is_default"
                                checked={addressForm.is_default}
                                onChange={handleAddressFormChange}
                                disabled={editingAddress?.is_default}
                            />
                            <label htmlFor="is_default" className="stat-label" style={{ fontSize: '0.8rem', cursor: 'pointer' }}>Đặt làm địa chỉ mặc định</label>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                            <button type="submit" className="btn mimic-border bg-indigo mimic-shadow-sm">Lưu lại</button>
                            <button type="button" onClick={() => setIsAddressFormOpen(false)} className="btn mimic-border bg-white mimic-shadow-sm">Hủy</button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="activity-grid">
                    {addressesData.length > 0 ? (
                        addressesData.map(addr => (
                            <div key={addr.id} className="activity-card mimic-border mimic-shadow-sm" style={{ position: 'relative' }}>
                                {addr.is_default && <span className="badge-default" style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--mimic-amber)', padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontWeight: 'bold' }}>Mặc định</span>}
                                <h3 className="activity-title">{addr.full_name}</h3>
                                <p className="activity-desc" style={{ color: 'var(--mimic-text-main)', marginBottom: '0.2rem' }}>{addr.phone}</p>
                                <p className="activity-desc">{addr.address_line1}, {addr.city}</p>
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                    <button onClick={() => openAddressForm(addr)} className="btn mimic-border bg-white mimic-shadow-sm" style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Sửa</button>
                                    {!addr.is_default && <button onClick={() => handleDeleteAddress(addr.id)} className="btn mimic-border bg-white mimic-shadow-sm" style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: 'var(--mimic-rose)' }}>Xóa</button>}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>Bạn chưa thêm địa chỉ nào.</p>
                    )}
                </div>
            )}
        </>
    );

    const avatarSrc = user?.avatar || `https://ui-avatars.com/api/?name=${user?.last_name || 'User'}&background=random&color=fff`;

    const renderOrderDetailsModal = () => {
        if (!selectedDetailOrder) return null;

        return (
            <div className={`modal-overlay active`} onClick={() => setSelectedDetailOrder(null)}>
                <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                    <div className="modal-header">
                        <h2 className="modal-title">Chi tiết đơn hàng #{selectedDetailOrder.order_number}</h2>
                        <button className="modal-close" onClick={() => setSelectedDetailOrder(null)}>&times;</button>
                    </div>

                    <div className="order-details-content" style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '1rem' }}>
                        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--mimic-bg-main)', border: '2px solid var(--mimic-border-color)' }}>
                            <p className="font-black">Trạng thái: <span className={`badge-status ${selectedDetailOrder.status}`} style={{ background: 'var(--mimic-indigo)', color: 'white', padding: '0.2rem 0.5rem' }}>{formatStatus(selectedDetailOrder.status)}</span></p>
                            <p className="activity-desc">Ngày đặt: {new Date(selectedDetailOrder.created_at).toLocaleString()}</p>
                        </div>

                        <h4 className="stat-label">Sản phẩm:</h4>
                        <div style={{ margin: '1rem 0' }}>
                            {selectedDetailOrder.items && selectedDetailOrder.items.map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>
                                    <div style={{ flex: 1 }}>
                                        <p className="font-bold" style={{ margin: 0 }}>{item.product_name}</p>
                                        <p className="activity-desc" style={{ margin: 0 }}>SL: {item.quantity} x ${item.price.toLocaleString()}</p>
                                    </div>
                                    <p className="font-black">${item.total.toLocaleString()}</p>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                            <p className="font-black" style={{ fontSize: '1.5rem', margin: 0 }}>Tổng cộng: ${selectedDetailOrder.grand_total.toLocaleString()}</p>
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                        <button className="btn mimic-border bg-white" style={{ padding: '0.75rem 2rem' }} onClick={() => setSelectedDetailOrder(null)}>
                            Đóng
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            <Navmenu />
            <main className="container">
                {/* ... existing profile sections ... */}
                {selectedDetailOrder && renderOrderDetailsModal()}
                {/* Profile Header */}
                <section className="profile-header animate-reveal-up">
                    <div className="profile-card mimic-border mimic-shadow-lg">
                        <div className="profile-cover"></div>
                        <div className="profile-content" style={{ marginTop: '0px' }}>
                            <div className="avatar-wrapper mimic-border mimic-shadow">
                                <img src={avatarSrc}
                                    alt="Avatar" />
                                <span className="badge-role mimic-border">{user?.role || 'Member'}</span>
                            </div>
                            <h1 className="profile-name font-black">{user
                                ? (user?.first_name || "") + " " + (user?.last_name || "")
                                : "User"}</h1>
                            <p className="profile-bio text-center">Gaming enthusiast, PC builder, and tech lover. Always looking for
                                the next upgrade. 🚀</p>

                            <div className="profile-stats">
                                <div className="stat-item" onClick={() => setActiveTab('orders')}>
                                    <span className="stat-value">{stats.orders}</span>
                                    <span className="stat-label">Đơn hàng</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-value">{stats.reviews}</span>
                                    <span className="stat-label">Đánh giá</span>
                                </div>
                                <div className="stat-item" onClick={() => setActiveTab('wishlist')}>
                                    <span className="stat-value">{stats.wishlist}</span>
                                    <span className="stat-label">Yêu thích</span>
                                </div>
                            </div>

                            <div className="action-buttons">
                                <Link to="/update-profile" className="btn mimic-border bg-indigo mimic-shadow" style={{ textDecoration: 'none', color: 'white', display: 'flex', alignItems: 'center' }}>
                                    <span className="mimic-icon icon-edit" style={{ marginRight: '8px' }}></span> Chỉnh sửa
                                </Link>
                                <button className="btn mimic-border bg-white mimic-shadow">
                                    <span className="mimic-icon icon-settings"></span> Cài đặt
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Dashboard Grid */}
                <div className="dashboard-grid">

                    {/* Sidebar Navigation */}
                    <aside className="animate-slide-left delay-100">
                        <div className="menu-card mimic-border mimic-shadow">
                            <div className={`menu-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
                                <span className="menu-icon mimic-icon icon-chart"></span>
                                Tổng quan
                            </div>
                            <div className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
                                <span className="menu-icon mimic-icon icon-box"></span>
                                Đơn hàng
                                {stats.orders > 0 && <span className="menu-badge mimic-border">{stats.orders}</span>}
                            </div>
                            <div className={`menu-item ${activeTab === 'wishlist' ? 'active' : ''}`} onClick={() => setActiveTab('wishlist')}>
                                <span className="menu-icon mimic-icon icon-heart"></span>
                                Yêu thích
                            </div>
                            <div className={`menu-item ${activeTab === 'addresses' ? 'active' : ''}`} onClick={() => setActiveTab('addresses')}>
                                <span className="menu-icon mimic-icon icon-search" style={{ transform: 'rotate(0deg)', border: 'none', background: 'none' }}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z" />
                                        <circle cx="12" cy="10" r="3" />
                                    </svg>
                                </span>
                                Địa chỉ
                            </div>
                            <div className={`menu-item ${activeTab === 'vouchers' ? 'active' : ''}`} onClick={() => setActiveTab('vouchers')}>
                                <span className="menu-icon mimic-icon icon-ticket"></span>
                                Vouchers
                            </div>
                            <div className={`menu-item ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>
                                <span className="menu-icon mimic-icon icon-bell"></span>
                                Thông báo
                                <span className="menu-badge mimic-border">0</span>
                            </div>
                            <div onClick={logout} className="menu-item" style={{ marginTop: '2rem', color: 'var(--mimic-rose)' }}>
                                <span className="menu-icon mimic-icon icon-logout"></span>
                                Đăng xuất
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <div className="content-section animate-slide-left delay-200">
                        {loading && activeTab !== 'overview' ? (
                            <p>Đang tải dữ liệu...</p>
                        ) : (
                            <>
                                {activeTab === 'overview' && renderOverview()}
                                {activeTab === 'orders' && renderOrders()}
                                {activeTab === 'wishlist' && renderWishlist()}
                                {activeTab === 'addresses' && renderAddresses()}
                                {(activeTab === 'vouchers' || activeTab === 'notifications') && (
                                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                                        <h3 className="font-black">Tính năng đang phát triển</h3>
                                        <p className="activity-desc">Vui lòng quay lại sau!</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
};

export default Profile;
