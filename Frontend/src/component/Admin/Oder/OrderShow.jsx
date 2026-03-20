import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Api from '../../../api/Api';
import Loader from '../../UI/Loader';
import { sileo } from 'sileo';
import '../../../style/admincss/Oders/show.css';

const OrderShow = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);

    const statusOptions = [
        { id: 'pending', label: 'Chờ xử lý', colorClass: 'status-pending' },
        { id: 'processing', label: 'Đang đóng gói', colorClass: 'status-processing' },
        { id: 'shipped', label: 'Đang giao hàng', colorClass: 'status-shipped' },
        { id: 'delivered', label: 'Đã giao hàng', colorClass: 'status-delivered' },
        { id: 'cancelled', label: 'Đã hủy', colorClass: 'status-cancelled' }
    ];

    const handleStatusChange = async (newStatus) => {
        if (newStatus === order.status) return;
        try {
            await Api.put(`/orders/${id}/status`, { status: newStatus });
            sileo.success({ title: "Thành công", description: "Đã cập nhật trạng thái đơn hàng" });

            const res = await Api.get(`/orders/${id}`);
            setOrder(res.data.data || res.data);
            setIsStatusMenuOpen(false);
        } catch (error) {
            const msg = error.response?.data?.message || "Không thể cập nhật trạng thái";
            sileo.error({ title: "Lỗi", description: msg });
        }
    };

    const allowedTransitions = {
        'pending': ['processing', 'cancelled'],
        'processing': ['shipped', 'cancelled'],
        'shipped': ['delivered'],
        'delivered': [],
        'cancelled': []
    };

    const getAvailableOptions = () => {
        const nextPossible = allowedTransitions[order.status] || [];
        return statusOptions.filter(opt => nextPossible.includes(opt.id));
    };

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await Api.get(`/orders/${id}`);
                setOrder(res.data.data || res.data);
            } catch (error) {
                console.error("Failed to fetch order:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [id]);

    if (loading) return <Loader statusText="Đang tải chi tiết đơn hàng..." />;
    if (!order) return <div className="text-center py-10">Không tìm thấy đơn hàng</div>;

    const currentStatusLabel = statusOptions.find(opt => opt.id === order.status);

    const shippingAddress = typeof order.shipping_address === 'string'
        ? JSON.parse(order.shipping_address)
        : order.shipping_address;

    return (
        <div className="dashboard-content text-main">
            <div className={`page-header ${isStatusMenuOpen ? 'z-above' : ''}`}>
                <div>
                    <Link to="/dashboard/orders" className="text-sm text-secondary hover:underline mb-2 inline-block">← Quay lại danh sách</Link>
                    <h1>Chi tiết đơn hàng #{order.order_number}</h1>
                    <p className="text-secondary">Ngày đặt: {new Date(order.created_at).toLocaleString()}</p>
                </div>

                <div className={`mimic-status-container ${isStatusMenuOpen ? 'open' : ''}`}>
                    <div
                        className="mimic-status-trigger"
                        onClick={() => setIsStatusMenuOpen(!isStatusMenuOpen)}
                    >
                        <span className={currentStatusLabel?.colorClass}>
                            {currentStatusLabel?.label || order.status}
                        </span>
                        <svg className="chevron w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>

                    {isStatusMenuOpen && (
                        <>
                            <div className="mimic-status-menu">
                                <div className="mimic-status-item current">
                                    {currentStatusLabel?.label} (Hiện tại)
                                </div>
                                {getAvailableOptions().map(opt => (
                                    <div
                                        key={opt.id}
                                        className={`mimic-status-item ${opt.colorClass}`}
                                        onClick={() => handleStatusChange(opt.id)}
                                    >
                                        Chuyển sang: {opt.label}
                                    </div>
                                ))}
                                {getAvailableOptions().length === 0 && (
                                    <div className="mimic-status-item current" style={{ fontSize: '0.65rem' }}>
                                        Không còn trạng thái tiếp theo
                                    </div>
                                )}
                            </div>
                            {/* Backdrop to close menu */}
                            <div
                                className="fixed inset-0 z-10 bg-transparent"
                                onClick={() => setIsStatusMenuOpen(false)}
                            ></div>
                        </>
                    )}
                </div>
            </div>

            <div className="order-show-container">
                <div className="main-col">
                    <div className="order-section">
                        <h3 className="section-title">Sản phẩm đã mua</h3>
                        <div className="order-items-list">
                            {(order.items || order.order_items || []).map((item, index) => (
                                <div key={index} className="order-item">
                                    <div className="item-image-box">
                                        <div className="item-image bg-gray-200">
                                            {/* Placeholder or actual image if available */}
                                            {item.product && item.product.image ? (
                                                <img src={`${item.product.image}`} alt={item.product_name} className="w-full h-full object-cover" />
                                            ) : (
                                                <svg className="w-6 h-6 m-auto mt-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                            )}
                                        </div>
                                    </div>
                                    <div className="item-details">
                                        <div className="item-name">{item.product_name || `Product #${item.product_id}`}</div>
                                        <div className="item-meta">Số lượng: {item.quantity} x ${parseFloat(item.price).toLocaleString()}</div>
                                    </div>
                                    <div className="item-total font-bold">
                                        ${(item.quantity * item.price).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="order-summary mt-6 max-w-xs ml-auto">
                            <div className="summary-row">
                                <span>Tạm tính</span>
                                <span>${order.total_amount}</span>
                            </div>
                            <div className="summary-row">
                                <span>Phí vận chuyển</span>
                                <span>${order.shipping_fee}</span>
                            </div>
                            <div className="summary-row">
                                <span>Giảm giá</span>
                                <span>-${order.discount_amount}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Tổng cộng</span>
                                <span className="text-primary">${order.grand_total}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="side-col">
                    <div className="order-section">
                        <h3 className="section-title">Thông tin khách hàng</h3>
                        <div className="mb-4">
                            <h4 className="font-semibold text-sm mb-1">Địa chỉ giao hàng</h4>
                            <p className="text-sm text-secondary">
                                {shippingAddress?.full_name}<br />
                                {shippingAddress?.phone}<br />
                                {shippingAddress?.address}, {shippingAddress?.city}<br />
                                {shippingAddress?.state ? `${shippingAddress.state}, ` : ''}{shippingAddress?.country}
                            </p>
                        </div>
                        <hr />
                        <div>
                            <h4 className="font-semibold text-sm mb-1">Ghi chú</h4>
                            <p className="text-sm text-secondary italic">
                                {order.notes || 'Không có ghi chú'}
                            </p>
                        </div>
                    </div>

                    <div className="order-section">
                        <h3 className="section-title">Thanh toán</h3>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm">Phương thức</span>
                            <span className="font-medium uppercase">{order.payment_method}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm">Trạng thái</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                {order.payment_status}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderShow;
