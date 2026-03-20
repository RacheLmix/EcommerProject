import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import '../../../style/admincss/admin-products.css';
import '../../../style/admincss/Products/edit-product.css';
import Api from '../../../api/Api';
import { useAdminNoti } from '../../../hook/useAdminNoti';
import echo from '../../../utils/echo';

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { success, error } = useAdminNoti();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);


    const [categories, setCategories] = useState([]);


    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        price: '',
        stock_quantity: 0,
        category_id: '',
        status: 'active',
        short_description: '',
        description: '',
    });

    const [thumbnail, setThumbnail] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(null);

    const [existingImages, setExistingImages] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);
    const [deletedImageIds, setDeletedImageIds] = useState([]);


    const [specs, setSpecs] = useState([]);
    const [variants, setVariants] = useState([]);


    useEffect(() => {
        const loadInitData = async () => {
            try {

                const catRes = await Api.get('/categories');
                const cats = catRes.data.data || catRes.data || [];
                setCategories(cats);


                const prodRes = await Api.get(`/products/${id}`);
                const product = prodRes.data.data || prodRes.data;


                setFormData({
                    name: product.name,
                    sku: product.sku || '',
                    price: product.price,
                    stock_quantity: product.stock_quantity,
                    category_id: product.category_id,
                    status: product.status,
                    short_description: product.short_description || '',
                    description: product.description || '',
                });

                if (product.thumbnail_url) {
                    setThumbnailPreview(product.thumbnail_url);
                } else if (product.thumbnail) {

                    setThumbnailPreview(product.thumbnail);
                }

                if (product.images) {
                    setExistingImages(product.images.map(img => ({
                        ...img,
                        image_url: img.url || img.image_url
                    })));
                }

                if (product.specs) {
                    setSpecs(product.specs.map(s => ({ ...s, id: s.id || Date.now() + Math.random(), key: s.name, value: s.value })));
                }

                if (product.variants) {
                    setVariants(product.variants.map(v => {

                        let attributesArray = [];
                        if (v.attributes) {
                            if (typeof v.attributes === 'object' && !Array.isArray(v.attributes)) {
                                attributesArray = Object.keys(v.attributes).map(key => ({
                                    id: Date.now() + Math.random(),
                                    key: key,
                                    value: v.attributes[key]
                                }));
                            } else if (Array.isArray(v.attributes)) {

                                attributesArray = v.attributes;
                            }
                        }

                        return {
                            ...v,
                            id: v.id || Date.now() + Math.random(),
                            stock_quantity: v.stock_quantity,
                            attributes: attributesArray
                        };
                    }));
                }

                setLoading(false);
            } catch (error) {
                console.error("Failed to load product data", error);
                error('Lỗi', 'Không thể tải thông tin sản phẩm');
                navigate('/dashboard/products');
            }
        };

        loadInitData();

        // Realtime listener for the product being edited
        const channel = echo.channel('products')
            .listen('.product.updated', (data) => {
                if (data.id === parseInt(id)) {
                    console.log('Realtime update for current product:', data);
                    setFormData(prev => ({
                        ...prev,
                        stock_quantity: data.stock_quantity ?? prev.stock_quantity,
                        price: data.price ?? prev.price,
                        status: data.status ?? prev.status
                    }));
                }
            });

        return () => {
            channel.stopListening('.product.updated');
        };
    }, [id, navigate]);


    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleThumbnailChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                error('Lỗi', 'Dung lượng ảnh không được vượt quá 2MB');
                return;
            }
            setThumbnail(file);
            setThumbnailPreview(URL.createObjectURL(file));
        }
    };

    const handleNewImagesChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            const validFiles = [];
            const validPreviews = [];
            let hasInvalidFile = false;

            files.forEach(file => {
                if (file.size <= 2 * 1024 * 1024) {
                    validFiles.push(file);
                    validPreviews.push(URL.createObjectURL(file));
                } else {
                    hasInvalidFile = true;
                }
            });

            if (hasInvalidFile) {
                error('Cảnh báo', 'Một số ảnh đã bị bỏ qua vì dung lượng lớn hơn 2MB');
            }

            setNewImages(prev => [...prev, ...validFiles]);
            setNewImagePreviews(prev => [...prev, ...validPreviews]);
        }
    };

    const removeNewImage = (index) => {
        setNewImages(prev => prev.filter((_, i) => i !== index));
        setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = (imageId) => {
        setExistingImages(prev => prev.filter(img => img.id !== imageId));
        setDeletedImageIds(prev => [...prev, imageId]);
    };

    // Spec Handlers
    const addSpec = () => {
        setSpecs([...specs, { id: Date.now(), name: '', value: '' }]);
    };

    const removeSpec = (id) => {
        setSpecs(specs.filter(spec => spec.id !== id));
    };

    const updateSpec = (id, field, value) => {

        const realField = field === 'key' ? 'name' : field;
        setSpecs(specs.map(spec => spec.id === id ? { ...spec, [realField]: value } : spec));
    };


    const addVariant = () => {
        setVariants([...variants, { id: Date.now(), price: 0, stock_quantity: 0, sku: '', attributes: [] }]);
    };

    const removeVariant = (id) => {
        setVariants(variants.filter(variant => variant.id !== id));
    };

    const updateVariant = (id, field, value) => {

        const realField = field === 'stock' ? 'stock_quantity' : field;
        setVariants(variants.map(variant => variant.id === id ? { ...variant, [realField]: value } : variant));
    };


    const addAttributeToVariant = (variantId) => {
        setVariants(variants.map(variant => {
            if (variant.id === variantId) {
                return {
                    ...variant,
                    attributes: [...(variant.attributes || []), { id: Date.now(), key: '', value: '' }]
                };
            }
            return variant;
        }));
    };

    const removeAttributeFromVariant = (variantId, attrId) => {
        setVariants(variants.map(variant => {
            if (variant.id === variantId) {
                return {
                    ...variant,
                    attributes: variant.attributes.filter(attr => attr.id !== attrId)
                };
            }
            return variant;
        }));
    };

    const updateAttributeInVariant = (variantId, attrId, field, value) => {
        setVariants(variants.map(variant => {
            if (variant.id === variantId) {
                return {
                    ...variant,
                    attributes: variant.attributes.map(attr =>
                        attr.id === attrId ? { ...attr, [field]: value } : attr
                    )
                };
            }
            return variant;
        }));
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        const data = new FormData();


        data.append('_method', 'PUT');


        Object.keys(formData).forEach(key => {
            if (formData[key] !== null && formData[key] !== undefined) {
                data.append(key, formData[key]);
            }
        });


        if (thumbnail) {
            data.append('thumbnail', thumbnail);
        }


        newImages.forEach((image) => {
            data.append('images[]', image);
        });


        if (deletedImageIds.length > 0) {
            data.append('deleted_images', JSON.stringify(deletedImageIds));
        }



        const formattedSpecs = specs.map(s => ({
            name: s.name || s.key,
            value: s.value
        }));
        data.append('specs', JSON.stringify(formattedSpecs));


        const formattedVariants = variants.map(v => {

            const attributesObj = {};
            if (v.attributes && Array.isArray(v.attributes)) {
                v.attributes.forEach(attr => {
                    if (attr.key && attr.value) {
                        attributesObj[attr.key] = attr.value;
                    }
                });
            }

            return {
                sku: v.sku,
                price: v.price,
                stock_quantity: v.stock_quantity || v.stock,
                attributes: attributesObj,
            };
        });
        data.append('variants', JSON.stringify(formattedVariants));

        try {

            await Api.post(`/products/${id}`, data);

            success('Thành công', 'Cập nhật sản phẩm thành công!');
            // navigate('/dashboard/products');
        } catch (err) {
            console.error('Error updating product:', err);
            const msg = err.response?.data?.message || err.response?.data?.error || 'Có lỗi xảy ra khi cập nhật';
            error('Lỗi', msg);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="dashboard-home">
                <div className="loading-container" style={{ textAlign: 'center', padding: '2rem', color: 'white' }}>
                    Đang tải dữ liệu...
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-home">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Chỉnh sửa sản phẩm</h1>
                    <p>Dashboard / Products / Edit / {formData.name}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to="/dashboard/products" className="btn-secondary">
                        Hủy
                    </Link>
                    <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
                        {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </div>
            </div>

            <div className="edit-product-grid">


                <div className="edit-column-left">

                    <div className="product-card">
                        <h3 className="section-title">Thông tin chung</h3>
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label className="form-label">Tên sản phẩm <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="form-input"
                            />
                        </div>
                        <div className="edit-grid-2">
                            <div className="form-group">
                                <label className="form-label">Danh mục <span className="text-red-500">*</span></label>
                                <select
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleInputChange}
                                    className="form-input"
                                >
                                    <option value="">Chọn danh mục</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Tình trạng</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                    className="form-input"
                                >
                                    <option value="active">Đang bán</option>
                                    <option value="inactive">Tạm ẩn</option>
                                    <option value="out_of_stock">Hết hàng</option>
                                </select>
                            </div>
                        </div>
                    </div>


                    <div className="product-card">
                        <h3 className="section-title">Mô tả</h3>
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label className="form-label">Mô tả ngắn</label>
                            <textarea
                                name="short_description"
                                value={formData.short_description}
                                onChange={handleInputChange}
                                className="form-input"
                                style={{ height: '5rem' }}
                            ></textarea>
                            <p className="form-hint">Một đoạn tóm tắt ngắn gọn về sản phẩm.</p>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Chi tiết sản phẩm</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                className="form-input"
                                style={{ height: '10rem' }}
                            ></textarea>
                        </div>
                    </div>


                    <div className="product-card">
                        <div className="dynamic-section-header">
                            <h3 className="section-title" style={{ marginBottom: 0, borderBottom: 'none' }}>Thông số kỹ thuật</h3>
                        </div>
                        <div className="dynamic-list">
                            {specs.map((spec) => (
                                <div key={spec.id} className="dynamic-row">
                                    <div className="spec-key">
                                        <input
                                            type="text"
                                            placeholder="Tên (VD: RAM)"
                                            className="form-input"
                                            value={spec.name || spec.key}
                                            onChange={(e) => updateSpec(spec.id, 'key', e.target.value)}
                                        />
                                    </div>
                                    <div className="spec-value">
                                        <input
                                            type="text"
                                            placeholder="Giá trị (VD: 16GB)"
                                            className="form-input"
                                            value={spec.value}
                                            onChange={(e) => updateSpec(spec.id, 'value', e.target.value)}
                                        />
                                    </div>
                                    <button onClick={() => removeSpec(spec.id)} className="btn-icon-danger" title="Xóa">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                            <button onClick={addSpec} className="btn-add-item">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                Thêm thông số
                            </button>
                        </div>
                    </div>


                    <div className="product-card">
                        <div className="dynamic-section-header">
                            <h3 className="section-title" style={{ marginBottom: 0, borderBottom: 'none' }}>Biến thể sản phẩm</h3>
                        </div>
                        <div className="dynamic-list">
                            {variants.map((variant) => (
                                <div key={variant.id} className="variant-card">
                                    <div className="variant-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 40px', gap: '10px', marginBottom: '10px', background: 'transparent', padding: 0, border: 'none' }}>
                                        <input
                                            type="text"
                                            placeholder="SKU"
                                            className="form-input"
                                            value={variant.sku}
                                            onChange={(e) => updateVariant(variant.id, 'sku', e.target.value)}
                                        />
                                        <input
                                            type="number"
                                            placeholder="Giá"
                                            className="form-input"
                                            value={variant.price}
                                            onChange={(e) => updateVariant(variant.id, 'price', e.target.value)}
                                        />
                                        <input
                                            type="number"
                                            placeholder="Kho"
                                            className="form-input"
                                            value={variant.stock_quantity || variant.stock}
                                            onChange={(e) => updateVariant(variant.id, 'stock', e.target.value)}
                                        />
                                        <button onClick={() => removeVariant(variant.id)} className="btn-icon-danger" title="Xóa">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>


                                    <div className="attribute-section">
                                        <p className="section-label">Thuộc tính (Option)</p>
                                        {variant.attributes && variant.attributes.map(attr => (
                                            <div key={attr.id} className="attribute-row">
                                                <input
                                                    type="text"
                                                    placeholder="Tên (VD: Màu sắc)"
                                                    className="form-input attribute-input"
                                                    value={attr.key}
                                                    onChange={(e) => updateAttributeInVariant(variant.id, attr.id, 'key', e.target.value)}
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Giá trị (VD: Đen)"
                                                    className="form-input attribute-input"
                                                    value={attr.value}
                                                    onChange={(e) => updateAttributeInVariant(variant.id, attr.id, 'value', e.target.value)}
                                                />
                                                <button
                                                    onClick={() => removeAttributeFromVariant(variant.id, attr.id)}
                                                    className="btn-icon-danger"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addAttributeToVariant(variant.id)}
                                            className="btn-add-attribute"
                                        >
                                            + Thêm thuộc tính
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <button onClick={addVariant} className="btn-add-item">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                Thêm biến thể
                            </button>
                        </div>
                    </div>
                </div>


                <div className="edit-column-right">


                    <div className="product-card">
                        <h3 className="section-title">Giá & Kho</h3>
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label className="form-label">Giá cơ bản ($) <span className="text-red-500">*</span></label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleInputChange}
                                className="form-input price-input"
                            />
                        </div>
                        <div className="edit-grid-2">
                            <div className="form-group">
                                <label className="form-label">SKU</label>
                                <input
                                    type="text"
                                    name="sku"
                                    value={formData.sku}
                                    onChange={handleInputChange}
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Số lượng</label>
                                <input
                                    type="number"
                                    name="stock_quantity"
                                    value={formData.stock_quantity}
                                    onChange={handleInputChange}
                                    className="form-input"
                                />
                            </div>
                        </div>
                    </div>


                    <div className="product-card">
                        <h3 className="section-title">Hình ảnh</h3>


                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label className="form-label">Ảnh đại diện</label>
                            <div className="image-upload-area" style={{ padding: '0.5rem' }}>
                                {thumbnailPreview ? (
                                    <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1' }}>
                                        <img src={thumbnailPreview} alt="Thumbnail Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                                        <button
                                            onClick={() => { setThumbnail(null); setThumbnailPreview(null); }}
                                            style={{ position: 'absolute', top: 5, right: 5, background: 'rgba(0,0,0,0.5)', color: 'white', borderRadius: '50%', border: 'none', cursor: 'pointer' }}
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <input type="file" onChange={handleThumbnailChange} accept="image/*" style={{ display: 'none' }} id="thumbnail-upload-edit" />
                                        <label htmlFor="thumbnail-upload-edit" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <p className="upload-text">Chọn ảnh mới</p>
                                        </label>
                                    </>
                                )}
                            </div>
                        </div>


                        <div className="form-group">
                            <label className="form-label">Bộ sưu tập</label>
                            <div className="image-upload-area" style={{ marginBottom: '1rem', padding: '0.5rem' }}>
                                <input type="file" multiple onChange={handleNewImagesChange} accept="image/*" style={{ display: 'none' }} id="gallery-upload-edit" />
                                <label htmlFor="gallery-upload-edit" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <p className="upload-text">Thêm ảnh mới</p>
                                </label>
                            </div>

                            <div className="preview-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>

                                {existingImages.map((img) => (
                                    <div key={img.id} className="preview-item">
                                        <img src={img.image_url} alt="Product" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                                        <button className="remove-image-btn" onClick={() => removeExistingImage(img.id)}>
                                            <svg className="remove-image-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                        </button>
                                    </div>
                                ))}


                                {newImagePreviews.map((src, index) => (
                                    <div key={`new-${index}`} className="preview-item" style={{ border: '2px dashed #4ade80' }}>
                                        <img src={src} alt="New" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                                        <button className="remove-image-btn" onClick={() => removeNewImage(index)}>
                                            <svg className="remove-image-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default EditProduct;
