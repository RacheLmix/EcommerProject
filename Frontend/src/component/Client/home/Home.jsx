import React, { useState, useEffect } from 'react';
import Navmenu from '../../../component/UI/Navmenu';
import Footer from '../../../component/UI/Footer';
import '../../../style/clientcss/home/home.css';

const Home = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % 2);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + 2) % 2);
    };

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('active');
            });
        }, { threshold: 0.1 });

        const reveals = document.querySelectorAll('.reveal');
        reveals.forEach(el => observer.observe(el));

        return () => {
            reveals.forEach(el => observer.unobserve(el));
        };
    }, []);

    // Ensure body has bg-grid class
    useEffect(() => {
        document.body.classList.add('bg-grid');
        return () => {
            document.body.classList.remove('bg-grid');
        };
    }, []);

    return (
        <div>
            <Navmenu />
            <main>
                {/* Slider Section - Moved inside main as requested to encompass all content */}
                <section className="slider-section">
                    <div className="slider-container-box group">
                        <div id="banner-slider" className="mimic-border shadow-mimic">
                            {/* Slide 1 */}
                            <div className={`slide ${currentSlide === 0 ? 'active' : currentSlide > 0 ? 'prev' : 'next'}`}>
                                <div className="slide-content-area">
                                    <div className="slide-badge bg-cyan mimic-border shadow-mimic-sm stagger-in delay-1">Hàng Mới Về</div>
                                    <h2 className="slide-title stagger-in delay-2">SETUP <br /><span className="text-indigo">THẾ HỆ MỚI</span></h2>
                                    <p className="slide-text stagger-in delay-3">Nâng tầm trải nghiệm Gaming với bộ sưu tập linh kiện Mimic 2D mới nhất.</p>
                                    <div className="stagger-in delay-4">
                                        <button className="btn-cta mimic-border mimic-button shadow-mimic-sm">Khám phá ngay</button>
                                    </div>
                                </div>
                                <div className="slide-vis" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)' }}>
                                    {/* Composed 2D visual instead of single icon */}
                                    <div className="vis-element float-anim" style={{ width: '180px', height: '180px', zIndex: 2, transform: 'rotate(-5deg)' }}>
                                        💻
                                    </div>
                                    <div className="vis-element float-anim-delayed" style={{ width: '120px', height: '120px', top: '20%', right: '15%', zIndex: 1, transform: 'rotate(10deg)', fontSize: '3rem' }}>
                                        ⌨️
                                    </div>
                                    <div className="vis-element float-anim" style={{ width: '100px', height: '100px', bottom: '20%', left: '20%', zIndex: 3, transform: 'rotate(-10deg)', animationDelay: '1s', fontSize: '2.5rem' }}>
                                        🖱️
                                    </div>
                                </div>
                            </div>
                            {/* Slide 2 */}
                            <div className={`slide ${currentSlide === 1 ? 'active' : 'next'}`}>
                                <div className="slide-content-area">
                                    <div className="slide-badge bg-amber mimic-border shadow-mimic-sm stagger-in delay-1">Deal Độc Quyền</div>
                                    <h2 className="slide-title stagger-in delay-2">VGA <br /><span className="text-rose">QUÁI VẬT</span></h2>
                                    <p className="slide-text stagger-in delay-3">Sở hữu sức mạnh đồ họa đỉnh cao với mức giá không tưởng.</p>
                                    <div className="stagger-in delay-4">
                                        <button className="btn-cta mimic-border mimic-button shadow-mimic-sm">Xem deals</button>
                                    </div>
                                </div>
                                <div className="slide-vis" style={{ backgroundColor: 'rgba(244, 63, 94, 0.1)' }}>
                                    <div className="slide-icon-lg mimic-border shadow-mimic -rotate-3 float-anim">⚡</div>
                                </div>
                            </div>
                        </div>
                        {/* Slider Controls */}
                        <button onClick={prevSlide} className="slider-ctrl ctrl-prev mimic-border shadow-mimic-sm">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"></path>
                            </svg>
                        </button>
                        <button onClick={nextSlide} className="slider-ctrl ctrl-next mimic-border shadow-mimic-sm">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"></path>
                            </svg>
                        </button>
                    </div>
                </section>

                {/* Featured Products */}
                <section id="featured">
                    <div className="section-head reveal">
                        <div>
                            <h2 className="sect-title">Sản phẩm nổi bật</h2>
                            <div className="accent-line mimic-border" style={{ backgroundColor: 'var(--color-mimic-indigo)' }}></div>
                        </div>
                        <div className="paginate-box">
                            <button className="page-btn mimic-border mimic-button shadow-mimic-sm">1</button>
                            <button className="page-btn mimic-border mimic-button shadow-mimic-sm active">2</button>
                        </div>
                    </div>
                    <div className="product-grid reveal">
                        {/* Product Card 1 */}
                        <div className="product-card shadow-mimic-sm hover-shadow-mimic">
                            <div className="prod-img-box mimic-border">⌨️</div>
                            <h3 className="prod-title">Bàn Phím Cơ V1</h3>
                            <div className="prod-foot">
                                <span className="prod-price text-indigo">${(129).toLocaleString('en-US')}</span>
                                <div className="prod-actions">
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                                        </svg>
                                    </button>
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                                        </svg>
                                    </button>
                                    <button className="act-btn cart mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Product Card 2 */}
                        <div className="product-card shadow-mimic-sm hover-shadow-mimic">
                            <div className="prod-img-box mimic-border">🖱️</div>
                            <h3 className="prod-title">Chuột Gaming Precision</h3>
                            <div className="prod-foot">
                                <span className="prod-price text-indigo">${(79).toLocaleString('en-US')}</span>
                                <div className="prod-actions">
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn cart mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.5v15m7.5-7.5h-15" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Product Card 3 */}
                        <div className="product-card shadow-mimic-sm hover-shadow-mimic">
                            <div className="prod-img-box mimic-border">🎧</div>
                            <h3 className="prod-title">Tai Nghe Pro Audio</h3>
                            <div className="prod-foot">
                                <span className="prod-price text-indigo">${(199).toLocaleString('en-US')}</span>
                                <div className="prod-actions">
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn cart mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.5v15m7.5-7.5h-15" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Product Card 4 */}
                        <div className="product-card shadow-mimic-sm hover-shadow-mimic">
                            <div className="prod-img-box mimic-border">🎥</div>
                            <h3 className="prod-title">Webcam Stream 4K</h3>
                            <div className="prod-foot">
                                <span className="prod-price text-indigo">${(149).toLocaleString('en-US')}</span>
                                <div className="prod-actions">
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn cart mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.5v15m7.5-7.5h-15" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Best Price Section */}
                <section id="best-price">
                    <div className="section-head reveal">
                        <div>
                            <h2 className="sect-title">Giá tốt nhất</h2>
                            <div className="accent-line mimic-border" style={{ backgroundColor: 'var(--color-mimic-rose)' }}></div>
                        </div>
                        <div className="paginate-box">
                            <button className="page-btn mimic-border mimic-button shadow-mimic-sm">1</button>
                            <button className="page-btn mimic-border mimic-button shadow-mimic-sm active">2</button>
                        </div>
                    </div>
                    <div className="product-grid reveal">
                        {/* Product Card 1 */}
                        <div className="product-card shadow-mimic-sm hover-shadow-mimic">
                            <div className="prod-img-box mimic-border">🔌</div>
                            <h3 className="prod-title">Nguồn Máy Tính 850W</h3>
                            <div className="prod-foot">
                                <div>
                                    <span className="prod-price text-rose">${(85).toLocaleString('en-US')}</span>
                                    <span className="price-strike">${(106).toLocaleString('en-US')}</span>
                                </div>
                                <div className="prod-actions">
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                        </svg>
                                    </button>
                                    <button className="act-btn cart mimic-button shadow-mimic-sm">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.5v15m7.5-7.5h-15" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}

export default Home;