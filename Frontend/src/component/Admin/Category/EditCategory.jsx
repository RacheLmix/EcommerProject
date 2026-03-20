import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import '../../../style/admincss/Category/category-form.css';
import Api from '../../../api/Api';
import { useAdminNoti } from '../../../hook/useAdminNoti';

const EditCategory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { success, error } = useAdminNoti();
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        status: 1,
        image: null,
        parent_id: '',
    });

    const fetchCategories = async () => {
        try {
            const res = await Api.get(`/categories/${id}`)
            const data = res.data.data;
            setFormData({
                ...data,
                status: (data.status === 'active' || data.status === 1 || data.status === true) ? 1 : 0
            });
        } catch (err) {
            console.error(err);
        }
    }

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        setFormData({
            ...formData,
            [name]: files ? files[0] : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                if (value !== null && value !== '') {
                    data.append(key, value);
                }
            });

            data.append('_method', 'PUT');
            await Api.post(`/categories/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            success('Thành công', 'Sửa thành công');
        } catch (err) {
            if (err.response && err.response.status === 422) {
                const errors = err.response.data.errors;
                const errorMsg = Object.values(errors).flat().join('\n');
                error('Lỗi Validate', errorMsg);
            } else {
                error('Lỗi', 'Không thể sửa danh mục. Vui lòng thử lại.');
            }
        }
    };

    useEffect(() => {
        fetchCategories();
    }, [id])


    return (
        <div className="dashboard-home">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Chỉnh sửa danh mục</h1>
                    <p>Dashboard / Categories / Edit / #{id}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to="/dashboard/categories" className="btn-secondary">
                        Hủy
                    </Link>
                    <button onClick={handleSubmit} className="btn-primary">
                        Lưu thay đổi
                    </button>
                </div>
            </div>

            <div className="category-form-grid">
                <div className="create-column-left">
                    <div className="category-card">
                        <h3 className="section-title">Thông tin danh mục</h3>

                        <div className="form-group mb-4">
                            <label className="form-label">Tên danh mục</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>

                        <div className="form-group mb-4">
                            <label className="form-label">Mô tả</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="form-input h-32"
                            ></textarea>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Ảnh đại diện</label>
                            <div className="image-upload-box">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleChange}
                                    className="hidden-input"
                                    id="category-image"
                                />
                                <label htmlFor="category-image" className="upload-label">
                                    {formData.image ? (
                                        <div className="preview-container">
                                            <img
                                                src={URL.createObjectURL(formData.image)}
                                                alt="New Preview"
                                                className="image-preview"
                                            />
                                            <span className="change-image-text">Thay đổi ảnh</span>
                                        </div>
                                    ) : formData.image_url ? (
                                        <div className="preview-container">
                                            <img
                                                src={formData.image_url}
                                                alt="Current"
                                                className="image-preview"
                                            />
                                            <span className="change-image-text">Thay đổi ảnh</span>
                                        </div>
                                    ) : (
                                        <div className="upload-placeholder">
                                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span>Nhấn để tải ảnh lên</span>
                                        </div>
                                    )}
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="create-column-right">
                    <div className="category-card">
                        <h3 className="section-title">Trạng thái</h3>
                        <div className="form-group">
                            <label className="form-label">Hiển thị</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="form-input"
                            >
                                <option value={1}>Hoạt động</option>
                                <option value={0}>Tạm ẩn</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditCategory;
