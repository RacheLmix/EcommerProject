import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Api from '../../../api/Api';
import Loader from '../../UI/Loader';
import '../../../style/admincss/Oders/index.css';

const OrderIndex = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0
    });

    const fetchOrders = async (page = 1) => {
        setLoading(true);
        try {
            const res = await Api.get(`/orders?page=${page}`);
            if (res.data) {
                const data = res.data.data || res.data;
                setOrders(data);
                setPagination({
                    current_page: res.data.current_page || res.data.meta?.current_page || 1,
                    last_page: res.data.last_page || res.data.meta?.last_page || 1,
                    total: res.data.total || res.data.meta?.total || 0,
                });
            }
        } catch (error) {
            console.error("Failed to fetch orders:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'pending': return 'status-pending';
            case 'processing': return 'status-processing';
            case 'shipped': return 'status-shipped';
            case 'delivered': return 'status-delivered';
            case 'cancelled': return 'status-cancelled';
            case 'refunded': return 'status-refunded';
            default: return '';
        }
    };

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Đơn hàng</h1>
                    <p>Quản lý và theo dõi đơn đặt hàng</p>
                </div>
            </div>

            <div className="order-controls">
                <div className="orders-table-container">
                    {loading && <Loader statusText="Đang tải danh sách đơn hàng..." />}
                    {!loading && (
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn hàng</th>
                                    <th>Khách hàng</th>
                                    <th>Ngày đặt</th>
                                    <th>Tổng tiền</th>
                                    <th>Trạng thái</th>
                                    <th>Thanh toán</th>
                                    <th className="text-right">Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.length > 0 ? (
                                    orders.map(order => (
                                        <tr key={order.id}>
                                            <td><span className="order-id">#{order.order_number}</span></td>
                                            <td>
                                                <div className="customer-info">
                                                    {order.shipping_address?.full_name || 'Khách vãng lai'}
                                                </div>
                                                <div className="text-xs text-gray-500">{order.shipping_address?.phone}</div>
                                            </td>
                                            <td>{formatDate(order.created_at)}</td>
                                            <td className="font-bold text-main">
                                                ${parseFloat(order.grand_total).toLocaleString()}
                                            </td>
                                            <td>
                                                <span className={`status-badge-order ${getStatusClass(order.status)}`}>
                                                    {order.status === 'pending' && 'Chờ xử lý'}
                                                    {order.status === 'processing' && 'Đang đóng gói'}
                                                    {order.status === 'shipped' && 'Đang giao hàng'}
                                                    {order.status === 'delivered' && 'Đã giao hàng'}
                                                    {order.status === 'cancelled' && 'Đã hủy'}
                                                    {order.status === 'refunded' && 'Hoàn tiền'}
                                                    {!['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].includes(order.status) && order.status}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`px-2 py-1 rounded text-xs ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                    {order.payment_status}
                                                </span>
                                            </td>
                                            <td className="text-right">
                                                <Link to={`/dashboard/orders/${order.id}`} className="btn-secondary text-xs inline-flex items-center gap-1">
                                                    Chi tiết
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center py-8 text-gray-400">
                                            Chưa có đơn hàng nào
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Simple Pagination */}
                <div className="pagination-footer">
                    <p className="pagination-info">Showing {orders.length} orders</p>
                    <div className="pagination-controls">
                        <button
                            className="page-btn"
                            disabled={pagination.current_page === 1}
                            onClick={() => fetchOrders(pagination.current_page - 1)}
                        >
                            Trước
                        </button>
                        <button
                            className="page-btn"
                            disabled={pagination.current_page === pagination.last_page}
                            onClick={() => fetchOrders(pagination.current_page + 1)}
                        >
                            Sau
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderIndex;
