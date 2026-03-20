import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Api from '../../../api/Api';
import Loader from '../../UI/Loader';
import '../../../style/admincss/ProductReview/show.css';

const ProductReviewShow = () => {
    const { id } = useParams();
    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReview = async () => {
            try {
                const res = await Api.get(`/reviews/${id}`);
                setReview(res.data.data || res.data);
            } catch (error) {
                console.error("Failed to fetch review:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReview();
    }, [id]);

    if (loading) return <Loader statusText="Đang tải chi tiết đánh giá..." />;
    if (!review) return <div className="text-center py-10">Không tìm thấy đánh giá</div>;

    const renderStars = (rating) => (
        <div className="rating-stars flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
                <svg key={i} className={`w-5 h-5 ${i < rating ? 'fill-current' : 'text-gray-300'}`} viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );

    return (
        <div className="dashboard-content text-main">
            <div className="page-header">
                <div>
                    <Link to="/dashboard/reviews" className="text-sm text-secondary hover:underline mb-2 inline-block">← Quay lại danh sách</Link>
                    <h1>Chi tiết đánh giá #{review.id}</h1>
                </div>
            </div>

            <div className="review-show-container">
                <div className="main-col">
                    <div className="review-section">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-500">
                                {review.user?.name?.charAt(0) || 'U'}
                            </div>
                            <div>
                                <div className="font-bold text-lg">{review.user?.name}</div>
                                <div className="text-secondary text-sm">{review.user?.email}</div>
                            </div>
                        </div>

                        <div className="mb-2">
                            {renderStars(review.rating)}
                        </div>

                        <div className="review-content">
                            {review.comment || (
                                <span className="italic text-gray-400">Không có nội dung bình luận.</span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="side-col">
                    <div className="review-section">
                        <h3 className="section-title">Thông tin sản phẩm</h3>
                        <div className="flex gap-3 mb-4">
                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0">
                                {/* Product Image Placeholder */}
                            </div>
                            <div>
                                <div className="font-semibold text-sm line-clamp-2">{review.product?.name}</div>
                                <div className="text-xs text-secondary mt-1">ID: {review.product?.id}</div>
                            </div>
                        </div>
                        <Link to={`/dashboard/products/details/${review.product?.id}`} className="block text-center w-full py-2 bg-gray-100 rounded text-sm hover:bg-gray-200 transition">
                            Xem sản phẩm
                        </Link>
                    </div>

                    <div className="review-section">
                        <h3 className="section-title">Trạng thái</h3>
                        <div className="mb-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold capitalize
                                ${review.status === 'approved' ? 'bg-green-100 text-green-800' :
                                    review.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        review.status === 'spam' ? 'bg-red-100 text-red-800' : 'bg-gray-100'}`}>
                                {review.status}
                            </span>
                        </div>
                        <div className="flex flex-col gap-2">
                            {review.status !== 'approved' && (
                                <button className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition">
                                    Duyệt đánh giá
                                </button>
                            )}
                            {review.status !== 'spam' && (
                                <button className="w-full py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition">
                                    Đánh dấu Spam
                                </button>
                            )}
                            {review.status !== 'rejected' && (
                                <button className="w-full py-2 border border-gray-300 rounded hover:bg-gray-50 transition">
                                    Từ chối
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductReviewShow;
