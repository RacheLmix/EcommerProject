import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../../style/admincss/admin-products.css';
import '../../../style/admincss/Products/create-product.css';
import Api from '../../../api/Api';
import { useAdminNoti } from '../../../hook/useAdminNoti';

const CreateProduct = () => {
    const navigate = useNavigate();
    const { success, error: errorNoti } = useAdminNoti();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);


    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        price: '',
        stock_quantity: 0,
        category_id: '',
        brand_id: '',
        status: 'active',
        short_description: '',
        description: '',
    });

    const [thumbnail, setThumbnail] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(null);
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);


    const [specs, setSpecs] = useState([]);
    const [variants, setVariants] = useState([]);


    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await Api.get('/categories');
                if (res.data && res.data.data) {
                    setCategories(res.data.data);
                } else {

                    setCategories(res.data || []);
                }
            } catch (error) {
                console.error("Failed to load categories", error);
            }
        };
        fetchCategories();
    }, []);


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
                errorNoti('Lỗi', 'Dung lượng ảnh không được vượt quá 2MB');
                return;
            }
            setThumbnail(file);
            setThumbnailPreview(URL.createObjectURL(file));
        }
    };

    const handleImagesChange = (e) => {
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
                errorNoti('Cảnh báo', 'Một số ảnh đã bị bỏ qua vì dung lượng lớn hơn 2MB');
            }

            setImages(prev => [...prev, ...validFiles]);
            setImagePreviews(prev => [...prev, ...validPreviews]);
        }
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };


    const addSpec = () => {
        setSpecs([...specs, { id: Date.now(), name: '', value: '' }]);
    };

    const removeSpec = (id) => {
        setSpecs(specs.filter(spec => spec.id !== id));
    };

    const updateSpec = (id, field, value) => {
        setSpecs(specs.map(spec => spec.id === id ? { ...spec, [field]: value } : spec));
    };


    const addVariant = () => {
        setVariants([...variants, { id: Date.now(), sku: '', price: '', stock_quantity: '', attributes: [] }]);
    };

    const removeVariant = (id) => {
        setVariants(variants.filter(variant => variant.id !== id));
    };

    const updateVariant = (id, field, value) => {
        setVariants(variants.map(variant => variant.id === id ? { ...variant, [field]: value } : variant));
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
        if (!formData.name || !formData.price || !formData.category_id) {
            errorNoti('Lỗi Validation', 'Vui lòng điền các trường bắt buộc (Tên, Giá, Danh mục)');
            return;
        }

        setLoading(true);
        const data = new FormData();


        Object.keys(formData).forEach(key => {
            if (formData[key] !== null && formData[key] !== undefined) {
                data.append(key, formData[key]);
            }
        });


        if (thumbnail) {
            data.append('thumbnail', thumbnail);
        }


        images.forEach((image) => {
            data.append('images[]', image);
        });


        data.append('specs', JSON.stringify(specs));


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
                stock_quantity: v.stock_quantity,
                attributes: attributesObj,
            };
        });
        data.append('variants', JSON.stringify(formattedVariants));

        try {
            await Api.post('/products', data);
            success('Thành công', 'Tạo sản phẩm thành công!');
            navigate('/dashboard/products');
        } catch (error) {
            console.error('Error creating product:', error);
            const msg = error.response?.data?.message || error.response?.data?.error || 'Có lỗi xảy ra khi tạo sản phẩm';
            errorNoti('Lỗi', msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-home">
            <div className="page-header">
                <div className="header-title-group">
                    <h1>Thêm sản phẩm mới</h1>
                    <p>Dashboard / Products / Create</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to="/dashboard/products" className="btn-secondary">
                        Hủy
                    </Link>
                    <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
                        {loading ? 'Đang tạo...' : 'Tạo sản phẩm'}
                    </button>
                </div>
            </div>

            <div className="create-product-grid">


                <div className="create-column-left">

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
                                placeholder="Nhập tên sản phẩm"
                            />
                        </div>
                        <div className="create-grid-2">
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
                                    <option value="draft">Bản nháp</option>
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
                                placeholder="Mô tả ngắn gọn..."
                            ></textarea>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Chi tiết sản phẩm</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                className="form-input"
                                style={{ height: '10rem' }}
                                placeholder="Chi tiết đầy đủ..."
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
                                            value={spec.name}
                                            onChange={(e) => updateSpec(spec.id, 'name', e.target.value)}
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
                                            placeholder="SKU Biến thể"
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
                                            value={variant.stock_quantity}
                                            onChange={(e) => updateVariant(variant.id, 'stock_quantity', e.target.value)}
                                        />
                                        <button onClick={() => removeVariant(variant.id)} className="btn-icon-danger" title="Xóa Biến thể">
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


                <div className="create-column-right">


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
                                placeholder="0.00"
                            />
                        </div>
                        <div className="create-grid-2">
                            <div className="form-group">
                                <label className="form-label">SKU</label>
                                <input
                                    type="text"
                                    name="sku"
                                    value={formData.sku}
                                    onChange={handleInputChange}
                                    className="form-input"
                                    placeholder="SKU Sản phẩm"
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
                                    placeholder="0"
                                />
                            </div>
                        </div>
                    </div>


                    <div className="product-card">
                        <h3 className="section-title">Ảnh đại diện</h3>
                        <div className="image-upload-area" style={{ padding: '1rem' }}>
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
                                    <input type="file" onChange={handleThumbnailChange} accept="image/*" style={{ display: 'none' }} id="thumbnail-upload" />
                                    <label htmlFor="thumbnail-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        <svg className="image-upload-icon" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <p className="upload-text">Chọn ảnh đại diện</p>
                                    </label>
                                </>
                            )}
                        </div>
                    </div>


                    <div className="product-card">
                        <h3 className="section-title">Bộ sưu tập ảnh</h3>
                        <div className="image-upload-area" style={{ marginBottom: '1rem' }}>
                            <input type="file" multiple onChange={handleImagesChange} accept="image/*" style={{ display: 'none' }} id="gallery-upload" />
                            <label htmlFor="gallery-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <p className="upload-text">Thêm ảnh vào bộ sưu tập</p>
                            </label>
                        </div>
                        <div className="preview-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                            {imagePreviews.map((src, index) => (
                                <div key={index} className="preview-item" style={{ position: 'relative', aspectRatio: '1/1' }}>
                                    <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                                    <button
                                        className="remove-image-btn"
                                        onClick={() => removeImage(index)}
                                    >
                                        <svg className="remove-image-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};


export default CreateProduct;
