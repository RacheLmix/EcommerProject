import React from 'react';
import { useEffect } from 'react';
import '../../style/admincss/admin-dashboard-home.css';
const DashboardHome = () => {
    useEffect(() => {
        document.title = "Dashboard admin";
    }, []);
    return (
        <>
            {/* Stats Grid */}
            <div className="dashboard-home">
                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card stagger-1">
                        <p className="stat-title">Doanh thu</p>
                        <h3 className="stat-value">$45.2K</h3>
                        <div className="stat-trend">
                            <span className="trend-badge positive">+12%</span>
                            <span className="trend-text">so với tháng trước</span>
                        </div>
                    </div>
                    <div className="stat-card stagger-2">
                        <p className="stat-title">Người dùng</p>
                        <h3 className="stat-value">12,402</h3>
                        <div className="stat-trend">
                            <span className="trend-badge positive">+5.4%</span>
                            <span className="trend-text">tăng trưởng</span>
                        </div>
                    </div>
                    <div className="stat-card stagger-3">
                        <p className="stat-title">Đơn hàng</p>
                        <h3 className="stat-value">854</h3>
                        <div className="stat-trend">
                            <span className="trend-badge negative">-2.1%</span>
                            <span className="trend-text">thấp hơn dự kiến</span>
                        </div>
                    </div>
                    <div className="stat-card stagger-4">
                        <p className="stat-title">Thời gian TB</p>
                        <h3 className="stat-value">4:12m</h3>
                        <div className="stat-trend">
                            <span className="trend-badge positive">+10s</span>
                            <span className="trend-text">tăng tương tác</span>
                        </div>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="content-grid">
                    {/* Large Table */}
                    <div className="recent-transactions">
                        <div className="section-header">
                            <h2 className="section-title">Giao dịch gần đây</h2>
                            <button className="view-all-btn">Xem toàn bộ</button>
                        </div>
                        <div className="table-container">
                            <table className="transactions-table">
                                <thead>
                                    <tr>
                                        <th>Khách hàng</th>
                                        <th>Dịch vụ</th>
                                        <th>Số tiền</th>
                                        <th className="text-right">Trạng thái</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="group">
                                        <td>
                                            <div className="customer-info">
                                                <div className="avatar-circle avatar-nv">NV</div>
                                                <span className="customer-name">Nguyễn Văn A</span>
                                            </div>
                                        </td>
                                        <td className="service-name">Premium Plan</td>
                                        <td className="amount">$99.00</td>
                                        <td className="text-right">
                                            <span className="status-badge status-confirmed">Xác nhận</span>
                                        </td>
                                    </tr>
                                    <tr className="group">
                                        <td>
                                            <div className="customer-info">
                                                <div className="avatar-circle avatar-tb">TB</div>
                                                <span className="customer-name">Trần Thị B</span>
                                            </div>
                                        </td>
                                        <td className="service-name">Basic Monthly</td>
                                        <td className="amount">$29.00</td>
                                        <td className="text-right">
                                            <span className="status-badge status-pending">Đang chờ</span>
                                        </td>
                                    </tr>
                                    <tr className="group">
                                        <td>
                                            <div className="customer-info">
                                                <div className="avatar-circle avatar-lc">LC</div>
                                                <span className="customer-name">Lê Văn C</span>
                                            </div>
                                        </td>
                                        <td className="service-name">Add-on Item</td>
                                        <td className="amount">$15.50</td>
                                        <td className="text-right">
                                            <span className="status-badge status-confirmed">Xác nhận</span>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Activity Feed */}
                    <div className="activity-feed">
                        <h2 className="section-title">Thông báo mới</h2>
                        <div className="feed-list">
                            <div className="feed-item">
                                <div className="feed-indicator indigo"></div>
                                <div className="feed-content">
                                    <p>Cập nhật hệ thống Ver 2.4.0</p>
                                    <p>2 giờ trước bởi TechTeam</p>
                                </div>
                            </div>
                            <div className="feed-item">
                                <div className="feed-indicator emerald"></div>
                                <div className="feed-content">
                                    <p>Hỗ trợ khách hàng hoàn tất</p>
                                    <p>4 giờ trước bởi Support</p>
                                </div>
                            </div>
                            <div className="feed-item">
                                <div className="feed-indicator amber"></div>
                                <div className="feed-content">
                                    <p>Cảnh báo bảo mật từ Server</p>
                                    <p>Hôm qua</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default DashboardHome;
