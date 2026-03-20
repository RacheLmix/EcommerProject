import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Api from '../../../api/Api';
import Loader from '../../UI/Loader';
import '../../../style/admincss/ProductReview/index.css';

const ProductReviewIndex = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0
    });

    const fetchReviews = async (page = 1) => {
        setLoading(true);
        try {
            const res = await Api.get(`/reviews?page=${page}`);
            if (res.data) {
                const data = res.data.data || res.data;
                setReviews(data);
                setPagination({
                    current_page: res.data.current_page || res.data.meta?.current_page || 1,
                    last_page: res.data.last_page || res.data.meta?.last_page || 1,
                    total: res.data.total || res.data.meta?.total || 0,
                });
            }
        } catch (error) {
            console.error("Failed to fetch reviews:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const renderStars = (rating) => {
        return (
            <div className="rating-stars flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                    <svg key={i} className={`w-4 h-4 ${i < rating ? 'fill-current' : 'text-gray-300'}`} viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                ))}
            </div>
        );
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'pending': return 'status-pending';
            case 'approved': return 'status-approved';
            case 'spam': return 'status-spam';
            case 'rejected': return 'status-rejected';
            default: return '';
        }
    };

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Đánh giá sản phẩm</h1>
                    <p>Quản lý đánh giá từ khách hàng</p>
                </div>
            </div>

            <div className="reviews-controls">
                <div className="reviews-table-container">
                    {loading && <Loader statusText="Đang tải đánh giá..." />}
                    {!loading && (
                        <table className="reviews-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Sản phẩm</th>
                                    <th>Khách hàng</th>
                                    <th>Đánh giá</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày</th>
                                    <th className="text-right">Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reviews.length > 0 ? (
                                    reviews.map(review => (
                                        <tr key={review.id}>
                                            <td>#{review.id}</td>
                                            <td>
                                                <div className="review-product-name">{review.product?.name || 'Unknown Product'}</div>
                                            </td>
                                            <td>
                                                <div className="review-user-name">{review.user?.name || 'Anonymous'}</div>
                                            </td>
                                            <td>
                                                {renderStars(review.rating)}
                                            </td>
                                            <td>
                                                <span className={`status-badge-review ${getStatusClass(review.status)}`}>
                                                    {review.status}
                                                </span>
                                            </td>
                                            <td>{new Date(review.created_at).toLocaleDateString()}</td>
                                            <td className="text-right">
                                                <Link to={`/dashboard/reviews/${review.id}`} className="btn-secondary text-xs inline-flex items-center gap-1">
                                                    Chi tiết
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center py-8 text-gray-400">
                                            Chưa có đánh giá nào
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="pagination-footer">
                    <p className="pagination-info">Showing {reviews.length} reviews</p>
                    <div className="pagination-controls">
                        <button
                            className="page-btn"
                            disabled={pagination.current_page === 1}
                            onClick={() => fetchReviews(pagination.current_page - 1)}
                        >
                            Trước
                        </button>
                        <button
                            className="page-btn"
                            disabled={pagination.current_page === pagination.last_page}
                            onClick={() => fetchReviews(pagination.current_page + 1)}
                        >
                            Sau
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductReviewIndex;
