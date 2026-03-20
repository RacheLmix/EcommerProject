import React, { useEffect } from 'react'
import Navmenu from './component/UI/Navmenu'
import Footer from './component/UI/Footer'
import './style/uicss/Home.css'

const App = () => {
    useEffect(() => {
        document.title = 'Landing Page'
        const observerOptions = {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                }
            });
        }, observerOptions);

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

        return () => observer.disconnect();
    }, []);

    return (
        <div className="landing-body bg-white dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 font-sans transition-colors duration-500 overflow-x-hidden bg-grid">
            <Navmenu />

            <main className="landing-main">
                {/* Hero Section */}
                <section className="mimic-hero">
                    <div className="mimic-hero-grid">
                        <div className="mimic-hero-content">
                            <div className="mimic-tag">
                                Next-Gen Hardware
                            </div>
                            <h1 className="mimic-hero-title">
                                Level Up <br />
                                <span className="mimic-text-rose">Your</span> <br />
                                Setup.
                            </h1>
                            <p className="mimic-hero-desc">
                                Laptops đỉnh cao, PC gaming cực chất và linh kiện VGA mạnh mẽ nhất. Tất cả trong diện mạo 2D hiện đại.
                            </p>
                            <div className="mimic-hero-buttons">
                                <button className="mimic-btn mimic-btn-xl mimic-btn-indigo mimic-btn-block-mobile mimic-button">
                                    Mua Ngay
                                </button>
                                <button className="mimic-btn mimic-btn-xl mimic-btn-white mimic-btn-block-mobile mimic-button">
                                    Tư Vấn Build PC
                                </button>
                            </div>
                        </div>

                        {/* Hero Graphic (Mimic 2D Laptop/PC) */}
                        <div className="mimic-hero-graphic-wrapper">
                            <div className="mimic-graphic-container">
                                {/* Top bar */}
                                <div className="mimic-graphic-topbar">
                                    <div className="mimic-graphic-dot"></div>
                                    <div className="mimic-graphic-dot"></div>
                                    <span className="mimic-graphic-status">Power ON</span>
                                </div>

                                {/* Main Screen Area */}
                                <div className="mimic-graphic-screen">
                                    {/* Decorative 2D VGA Card */}
                                    <div className="mimic-vga-card">
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <div className="mimic-graphic-dot" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}></div>
                                            <div className="mimic-graphic-dot" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}></div>
                                        </div>
                                        <div style={{ height: '0.75rem', width: '100%', backgroundColor: 'rgba(255,255,255,0.3)', border: '2px solid black' }}></div>
                                        <span style={{ fontSize: '8px', fontWeight: '900', color: 'white' }}>RTX 5090 Ti</span>
                                    </div>

                                    {/* Decorative Text elements */}
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '2rem', fontWeight: '900', textTransform: 'uppercase', lineHeight: '1', marginBottom: '0.5rem' }}>4K Ultra</div>
                                        <div style={{ height: '0.5rem', width: '8rem', backgroundColor: 'var(--mimic-rose)', margin: '0 auto', border: '3px solid black' }}></div>
                                    </div>
                                </div>

                                {/* Bottom status */}
                                <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.5rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <div style={{ width: '1rem', height: '1rem', backgroundColor: 'var(--mimic-amber)', border: '2px solid black' }}></div>
                                        <div style={{ width: '1rem', height: '1rem', backgroundColor: 'var(--mimic-cyan)', border: '2px solid black' }}></div>
                                    </div>
                                    <span style={{ fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase' }}>System Optimized</span>
                                </div>
                            </div>
                            {/* Stacked background box */}
                            <div className="mimic-graphic-bg-box"></div>
                        </div>
                    </div>
                </section>

                {/* Product Grid Section */}
                <section id="products" className="mimic-products-section">
                    <div className="mimic-nav-container" style={{ flexDirection: 'column', height: 'auto', padding: 0 }}>
                        {/* Redesigned Showcase Header */}
                        <div className="mimic-showcase-header reveal">
                            <div className="mimic-title-box">
                                {/* Decorative corner dot */}
                                <div className="mimic-corner-dot"></div>
                                <h2 className="mimic-section-title">
                                    Hardware Showcase
                                </h2>
                            </div>
                            <p className="mimic-hero-desc" style={{ fontSize: '0.75rem', maxWidth: '42rem', marginBottom: '3rem', letterSpacing: '0.1em' }}>
                                Tuyển tập linh kiện mạnh mẽ nhất cho Gaming & Content Creation
                            </p>

                            {/* Centered Filters */}
                            <div className="mimic-filter-group">
                                <button className="mimic-filter-btn active mimic-button">Laptops</button>
                                <button className="mimic-filter-btn mimic-button">VGA Cards</button>
                                <button className="mimic-filter-btn mimic-button">Build PC</button>
                            </div>
                        </div>

                        <div className="mimic-product-grid">
                            {/* Product 1: Laptop */}
                            <div className="reveal">
                                <div className="mimic-product-card">
                                    <div className="mimic-product-image">
                                        <span className="mimic-product-icon">💻</span>
                                        <div className="mimic-product-badge">-15%</div>
                                    </div>
                                    <div style={{ padding: '0 0.5rem 0.5rem' }}>
                                        <h3 className="mimic-product-title">Apex Pro 16</h3>
                                        <p className="mimic-product-specs">RTX 4080 • i9-14900HX • 32GB</p>
                                        <div className="mimic-product-footer">
                                            <span className="mimic-product-price">${(2499).toLocaleString('en-US')}</span>
                                            <button className="mimic-add-btn">
                                                <svg className="mimic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path>
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Product 2: VGA */}
                            <div className="reveal stagger-1">
                                <div className="mimic-product-card">
                                    <div className="mimic-product-image">
                                        <span className="mimic-product-icon">⚡</span>
                                        <div className="mimic-product-badge" style={{ backgroundColor: 'var(--mimic-amber)', color: 'black', right: '1rem', left: 'auto' }}>Hot Item</div>
                                    </div>
                                    <div style={{ padding: '0 0.5rem 0.5rem' }}>
                                        <h3 className="mimic-product-title">Ultra VGA V3</h3>
                                        <p className="mimic-product-specs">24GB GDDR6X • Triple Fan</p>
                                        <div className="mimic-product-footer">
                                            <span className="mimic-product-price">${(1699).toLocaleString('en-US')}</span>
                                            <button className="mimic-add-btn">
                                                <svg className="mimic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path>
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Product 3: PC Build */}
                            <div className="reveal stagger-2">
                                <div className="mimic-product-card">
                                    <div className="mimic-product-image">
                                        <span className="mimic-product-icon">🖥️</span>
                                        <div className="mimic-product-badge" style={{ backgroundColor: 'var(--mimic-cyan)', top: 'auto', bottom: '1rem' }}>Custom Kit</div>
                                    </div>
                                    <div style={{ padding: '0 0.5rem 0.5rem' }}>
                                        <h3 className="mimic-product-title">Godlike PC Kit</h3>
                                        <p className="mimic-product-specs">Ryzen 9 7950X • Custom Loop</p>
                                        <div className="mimic-product-footer">
                                            <span className="mimic-product-price">${(3899).toLocaleString('en-US')}</span>
                                            <button className="mimic-add-btn">
                                                <svg className="mimic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path>
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="reveal" style={{ marginTop: '5rem', textAlign: 'center' }}>
                            <button className="mimic-btn mimic-btn-xl mimic-btn-white mimic-button">
                                Xem tất cả sản phẩm
                            </button>
                        </div>
                    </div>
                </section>

                {/* Build PC Promo Section */}
                <section id="build-pc" className="mimic-build-section">
                    <div className="mimic-build-grid">
                        <div className="reveal" style={{ width: '100%', maxWidth: '36rem' }}>
                            <div className="mimic-config-card">
                                <div className="mimic-config-box">
                                    <div className="mimic-config-header">
                                        <span style={{ fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>PC Configurator V1.0</span>
                                    </div>
                                    <div className="mimic-config-content">
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <div className="mimic-spec-row indigo-tint">
                                                <span>Mainboard</span>
                                                <span style={{ color: 'var(--mimic-indigo)' }}>Z790 Elite</span>
                                            </div>
                                            <div className="mimic-spec-row rose-tint">
                                                <span>CPU</span>
                                                <span style={{ color: 'var(--mimic-rose)' }}>Core i9 14900K</span>
                                            </div>
                                            <div className="mimic-spec-row amber-tint">
                                                <span>GPU</span>
                                                <span style={{ color: 'var(--mimic-amber)' }}>RTX 4090 OC</span>
                                            </div>
                                        </div>
                                        <div style={{ height: '5rem', backgroundColor: 'var(--mimic-black)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 1.5rem', border: '3px solid var(--mimic-black)' }}>
                                            <span style={{ color: 'white', fontWeight: '900', textTransform: 'uppercase' }}>Total:</span>
                                            <span className="mimic-product-price">${(4299).toLocaleString('en-US')}</span>
                                        </div>
                                    </div>
                                </div>
                                {/* Decorative Sticker */}
                                <div className="mimic-sticker">
                                    Build<br />Expert
                                </div>
                            </div>
                        </div>
                        <div className="reveal stagger-1" style={{ width: '100%', maxWidth: '36rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                            <h2 className="mimic-section-title" style={{ fontSize: '3rem', textAlign: 'left' }}>Tự Hào <br /> <span style={{ backgroundColor: 'var(--mimic-black)', color: 'white', padding: '0 1rem' }}>PC Của Bạn.</span></h2>
                            <p className="mimic-hero-desc" style={{ textAlign: 'left' }}>
                                Sử dụng công cụ cấu hình thông minh để tìm ra những linh kiện tương thích nhất. Chúng tôi cam kết 100% về chất lượng build.
                            </p>
                            <div style={{ textAlign: 'left' }}>
                                <button className="mimic-btn mimic-btn-xl mimic-btn-indigo mimic-button">
                                    Bắt đầu Build PC
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="cta" className="mimic-cta-section">
                    <div className="reveal">
                        <div className="mimic-cta-box">
                            <div className="mimic-cta-bg-text">TECH</div>

                            <h2 className="mimic-cta-title">
                                Bứt Phá <br /> Công Nghệ.
                            </h2>
                            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2rem', position: 'relative', zIndex: 10 }}>
                                <button className="mimic-btn mimic-btn-xl mimic-btn-white mimic-button">
                                    Xem Voucher
                                </button>
                                <button className="mimic-btn mimic-btn-xl mimic-button" style={{ backgroundColor: 'black', color: 'white', boxShadow: 'var(--shadow-mimic-sm)' }}>
                                    Liên Hệ Sale
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default App