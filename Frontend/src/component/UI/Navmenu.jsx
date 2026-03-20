import React, { useState, useEffect } from 'react';
import '../../style/uicss/Navmenu.css';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Api from '../../api/Api';
import echo from '../../utils/echo';
import { sileo } from 'sileo';
import ChatMessage from '../ChatMessage/ChatMessage';

const Navmenu = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('')
    const fetchProducts = async (keyword = search) => {
        try {
            if (!keyword.trim()) {
                setProducts([]);
                return;
            }
            const res = await Api.get('/client/products', {
                params: {
                    search: keyword
                }
            })
            setProducts((res.data.data ?? res.data).slice(0, 4))
        } catch (error) {

        }
    }
    useEffect(() => {
        const delay = setTimeout(() => {
            fetchProducts(search)
        }, 300)
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            setIsDarkMode(true);
            document.documentElement.classList.add('dark');
        } else {
            setIsDarkMode(false);
            document.documentElement.classList.remove('dark');
        }
        return () => clearTimeout(delay);
    }, [search]);

    const [cartCount, setCartCount] = useState(0);

    // Initial cart fetch and Realtime events
    useEffect(() => {
        const fetchCartInitial = async () => {
            try {
                const res = await Api.get('/client/cart');
                const data = res.data.data ?? res.data;
                setCartCount(data.total_items || 0);
            } catch (error) {
                console.error("Failed to fetch initial cart count");
            }
        };

        if (isAuthenticated) {
            fetchCartInitial();

            // Realtime listener for cart and order updates
            const channel = echo.private(`App.Models.User.${user.id}`)
                .listen('.cart.updated', (data) => {
                    // console.log('Realtime cart update:', data);
                    setCartCount(data.cartData.total_items);
                })
                .listen('.order.updated', (data) => {
                    // console.log('Realtime order update:', data);
                    const orderState = data.orderData.status;
                    const orderNumber = data.orderData.order_number;

                    let statusLabel = orderState;
                    if (orderState === 'pending') statusLabel = "Chờ xử lý";
                    if (orderState === 'processing') statusLabel = "Đang chuẩn bị";
                    if (orderState === 'shipped') statusLabel = "Đang giao hàng";
                    if (orderState === 'delivered') statusLabel = "Đã giao hàng";
                    if (orderState === 'cancelled') statusLabel = "Đã hủy";

                    sileo.info({
                        title: "Cập nhật đơn hàng",
                        description: `Đơn hàng #${orderNumber} đã chuyển sang trạng thái: ${statusLabel}`
                    });
                });

            return () => {
                echo.leave(`App.Models.User.${user.id}`);
            };
        } else {
            // For guest, we could use session based channel or just stay at 0
            setCartCount(0);
        }
    }, [user, isAuthenticated]);

    const toggleSearch = () => {
        setIsSearchOpen(!isSearchOpen);
    };
    const avatarSrc = user?.avatar || `https://ui-avatars.com/api/?name=${user?.last_name || 'User'}&background=random&color=fff`;

    const toggleDarkMode = async () => {
        const isDark = document.documentElement.classList.contains('dark');
        const newTheme = isDark ? 'light' : 'dark';

        const updateTheme = () => {
            const html = document.documentElement;
            if (newTheme === 'dark') {
                html.classList.add('dark');
                setIsDarkMode(true);
            } else {
                html.classList.remove('dark');
                setIsDarkMode(false);
            }
            localStorage.theme = newTheme;
        };

        if (!document.startViewTransition) {
            updateTheme();
            return;
        }

        document.documentElement.setAttribute('data-transition', isDark ? 'shrink' : 'expand');

        const transition = document.startViewTransition(() => {
            updateTheme();
        });

        try {
            await transition.finished;
        } finally {
            document.documentElement.removeAttribute('data-transition');
        }
    };

    return (
        <header className={`mimic-navbar ${isSearchOpen ? 'searching' : ''}`}>
            <div className="mimic-nav-container">
                {/* Logo */}
                <Link to="/home" className="mimic-logo-group">
                    <div className="mimic-logo-box rounded-full">
                        <img src="../../public/image/Feixiao.png" alt="" />
                    </div>
                    <span className="mimic-brand-name">Koros Store</span>
                </Link>

                {/* Main Nav */}
                <nav className="mimic-main-nav">
                    <Link to="/home" className="mimic-nav-link">Trang chủ</Link>
                    <Link to="/products" className="mimic-nav-link">Sản phẩm</Link>
                    <Link to="" className="mimic-nav-link">Build PC</Link>
                    <Link to="" className="mimic-nav-link">Danh mục</Link>
                    <Link to="" className="mimic-nav-link">Liên hệ</Link>
                </nav>

                {/* Actions */}
                <div className="mimic-actions">
                    <button onClick={toggleSearch} className="mimic-icon-btn">
                        <svg className="mimic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </button>
                    <button onClick={toggleDarkMode} className="mimic-icon-btn">
                        {isDarkMode ? (
                            <svg key="sun" className="mimic-icon mimic-icon-enter" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd"></path>
                            </svg>
                        ) : (
                            <svg key="moon" className="mimic-icon mimic-icon-enter" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path>
                            </svg>
                        )}
                    </button>
                    <div className="mimic-divider"></div>
                    <a href="Client/wishlist.html" className="mimic-icon-btn mimic-relative">
                        <svg className="mimic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                        </svg>
                    </a>
                    <Link to="/cart" className="mimic-icon-btn mimic-btn-indigo mimic-relative">
                        <svg className="mimic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                        </svg>
                        {user && cartCount > 0 && (
                            <span className="mimic-badge">{cartCount}</span>
                        )}
                    </Link>
                    {isAuthenticated ? (
                        <div className="mimic-relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="mimic-icon-btn"
                                style={{ padding: 0, overflow: 'hidden' }}
                            >
                                <img
                                    src={avatarSrc}
                                    alt="User"
                                    className="mimic-user-avatar-icon"
                                />
                            </button>

                            {/* Dropdown Menu */}
                            <div className={`mimic-dropdown ${isProfileOpen ? 'open' : ''}`}>
                                <div className="mimic-dropdown-header">
                                    <div className="flex items-center gap-3">
                                        <span className="mimic-user-name-large truncate max-w-[140px]" title={user?.last_name}>
                                            {user
                                                ? (user?.first_name || "") + " " + (user?.last_name || "")
                                                : "User"}
                                        </span>
                                        <span className="mimic-user-role">{user?.role === 'admin' ? 'Quản trị viên' : 'Thành viên'}</span>
                                    </div>
                                </div>
                                <ul className="mimic-dropdown-list">
                                    {user?.role === 'admin' && (
                                        <li>
                                            <Link to="/dashboard" className="mimic-dropdown-item">
                                                Bảng điều khiển
                                            </Link>
                                        </li>
                                    )}
                                    <li>
                                        <Link to="/profile" className="mimic-dropdown-item">
                                            Hồ sơ của tôi
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/settings" className="mimic-dropdown-item">
                                            Cài đặt
                                        </Link>
                                    </li>
                                    <li onClick={logout} className="mimic-dropdown-item item-logout">
                                        Đăng xuất
                                    </li>
                                </ul>
                            </div>

                            {/* Backdrop to close when clicking outside */}
                            {isProfileOpen && (
                                <div
                                    className="fixed inset-0 z-40 bg-transparent"
                                    onClick={() => setIsProfileOpen(false)}
                                ></div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="mimic-icon-btn">
                            <svg className="mimic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 14a7 7 0 00-7 7h14a7 7 0 00-7-7zM16 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                            </svg>
                        </Link>
                    )}
                </div>
            </div>

            {/* Expandable Search Bar Area */}
            <div className="mimic-search-area">
                <input value={search} onChange={(e) => {
                    const value = e.target.value;
                    setSearch(value);
                    fetchProducts(value);
                }} type="text" placeholder="Tìm kiếm sản phẩm, linh kiện..." className="mimic-search-input" />

                {/* Trending/Results Placeholder */}
                <div className="mimic-search-results">
                    <div className="mimic-search-column">
                        <h4 className="mimic-search-title">Xu hướng</h4>
                        <ul className="mimic-search-list">
                            <li># RTX 5090 Series</li>
                            <li># Mechanical Keyboards</li>
                            <li># OLED Monitors</li>
                        </ul>
                    </div>
                    {/* Mock Results */}
                    <div className="mimic-search-column-wide">
                        <h4 className="mimic-search-title">Gợi ý sản phẩm</h4>

                        {search && (
                            <div className="mimic-suggestion-grid">
                                {products.slice(0, 4).map((item) => (
                                    <div key={item.id} className="mimic-suggestion-card">
                                        <div className="mimic-suggestion-icon">🛒</div>
                                        <div className="mimic-suggestion-name">
                                            {item.name}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {search && products.length === 0 && (
                            <p>Không có sản phẩm phù hợp</p>
                        )}
                    </div>


                </div>
            </div>
            <ChatMessage />
        </header>
    );
};

export default Navmenu;
