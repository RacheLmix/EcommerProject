import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import '../../../style/admincss/Category/category-form.css';
import Api from '../../../api/Api';

const CategoryDetails = () => {
    const { id } = useParams();
    const [category, setCategory] = useState(null);

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                const res = await Api.get(`/categories/${id}`)
                setCategory(res.data.data)
            } catch (error) {
                console.error(error);
            }
        };
        fetchCategory();
    }, [id]);

    return (
        <div className="dashboard-home">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Chi tiết danh mục</h1>
                    <p>Dashboard / Categories / Details / #{id}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to="/dashboard/categories" className="btn-secondary">
                        Quay lại
                    </Link>
                    <Link to={`/dashboard/categories/edit/${id}`} className="btn-primary">
                        Chỉnh sửa
                    </Link>
                </div>
            </div>

            <div className="category-form-grid">
                <div className="create-column-left">
                    <div className="category-card">
                        <h3 className="section-title">Thông tin chung</h3>
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label className="form-label">Tên danh mục</label>
                            <div className="form-input" style={{ backgroundColor: 'var(--bg-hover)', border: 'none' }}>
                                {category?.name}
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label className="form-label">Slug</label>
                            <div className="form-input" style={{ backgroundColor: 'var(--bg-hover)', border: 'none', fontFamily: 'monospace' }}>
                                {category?.slug}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Mô tả</label>
                            <div className="form-input" style={{ backgroundColor: 'var(--bg-hover)', border: 'none', minHeight: '5rem' }}>
                                {category?.description || 'Không có mô tả'}
                            </div>
                        </div>
                    </div>

                    <div className="category-card">
                        <h3 className="section-title">Thống kê</h3>
                        <div className="two-col-grid">
                            <div className="form-group">
                                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Số lượng sản phẩm</label>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    {category?.product_count}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Ngày tạo</label>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>
                                    {category?.created_at}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="create-column-right">
                    <div className="category-card">
                        <h3 className="section-title">Trạng thái</h3>
                        <div className="form-group">
                            <label className="form-label">Tình trạng hiện tại</label>
                            <div className={`status-badge ${category?.status === 'active' ? 'status-active' : 'status-inactive'}`} style={{ marginTop: '0.5rem', display: 'inline-flex', padding: '0.5rem 1rem' }}>
                                {category?.status === 'active' ? 'Đang hoạt động' : 'Tạm ẩn'}
                            </div>
                        </div>

                        <div className="form-group" style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                            <label className="form-label">Ảnh đại diện</label>
                            <div className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg w-full bg-white dark:bg-slate-800 flex justify-center">
                                <img
                                    src={category?.image_url || 'https://placehold.co/600x400?text=No+Image'}
                                    alt={category?.name}
                                    className="h-auto w-full max-h-48 object-contain rounded"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CategoryDetails;
