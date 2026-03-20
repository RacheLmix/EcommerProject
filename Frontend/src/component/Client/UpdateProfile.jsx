import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navmenu from '../UI/Navmenu';
import Footer from '../UI/Footer';
import '../../style/clientcss/UpdateProfile.css';
import { useAuth } from '../../context/AuthContext';
import Api, { getCsrfCookie } from '../../api/Api';
import { sileo } from 'sileo';

const UpdateProfile = () => {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalView, setModalView] = useState('options');
    const [urlInput, setUrlInput] = useState('');
    const [avatarPreview, setAvatarPreview] = useState('');
    const [avatarFile, setAvatarFile] = useState(null);
    const openModal = () => {
        setIsModalOpen(true);
        setModalView('options');
    };
    const closeModal = () => {
        setIsModalOpen(false);
        setUrlInput('');
    };
    const handleFileUploadTrigger = () => {
        document.getElementById('hidden-file-input').click();
        closeModal();
    };

    const { user, login } = useAuth();
    const [user_data, SetuserData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        avatar: '',
        password: '',
        password_confirmation: ''
    })

    useEffect(() => {
        if (user) {
            SetuserData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || '',
                phone: user.phone || '',
                avatar: user.avatar || '',
                password: '',
                password_confirmation: ''
            })
            setAvatarPreview(user.avatar || '');
        }
    }, [user])

    const handleChange = (e) => {
        SetuserData({ ...user_data, [e.target.name]: e.target.value })
    }

    const handleAvatarFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
        SetuserData({ ...user_data, avatar: '' });
    }

    const handleUrlSubmit = () => {
        if (!urlInput) return;

        setAvatarPreview(urlInput);
        setAvatarFile(null);

        SetuserData({
            ...user_data,
            avatar: urlInput
        });

        closeModal();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // 1. Get CSRF Cookie (for cookie-based auth)
            await getCsrfCookie();

            // 2. Prepare FormData (Required for files)
            const formData = new FormData();

            if (user_data.first_name !== user.first_name) formData.append('first_name', user_data.first_name);
            if (user_data.last_name !== user.last_name) formData.append('last_name', user_data.last_name);
            if (user_data.email !== user.email) formData.append('email', user_data.email);
            if (user_data.phone !== user.phone) formData.append('phone', user_data.phone);

            // Password
            if (user_data.password) {
                if (user_data.password !== user_data.password_confirmation) {
                    sileo.warning({
                        title: "Mật khẩu không khớp",
                        description: "Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại."
                    });
                    return;
                }
                formData.append('password', user_data.password);
                formData.append('password_confirmation', user_data.password_confirmation);
            }

            // Avatar
            if (avatarFile) {
                formData.append('avatar', avatarFile);
            } else if (user_data.avatar && user_data.avatar !== user.avatar) {
                // If user somehow set a string avatar url manually? usually strictly file for upload
                formData.append('avatar', user_data.avatar);
            }

            // Check if empty
            if ([...formData.keys()].length === 0) {
                sileo.info({
                    title: "Thông báo",
                    description: "Bạn chưa thay đổi thông tin nào."
                });
                return;
            }

            formData.append('_method', 'PUT'); // Spoofing

            // 3. Headers - Support both Cookie and Token
            const token = localStorage.getItem('token');
            const res = await Api.post('/auth/profile', formData);
            // 5. Update Context and Redirect
            if (res.data) {
                // AutherController usually returns { message, user }
                if (res.data.user) {
                    login(res.data.user);
                }
                sileo.success({
                    title: "Thành công",
                    description: "Cập nhật thông tin hồ sơ thành công!"
                });
                navigate(-1);
            }

        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Cập nhật thất bại';
            sileo.error({
                title: "Lỗi cập nhật",
                description: msg
            });
        }
    };









    return (
        <div className="update-profile-page">
            <Navmenu />

            <main className="container">
                <section className="edit-section animate-reveal-up">
                    <div className="edit-card mimic-border mimic-shadow-lg">
                        <h1 className="form-title font-black">Cập nhật hồ sơ</h1>

                        <form onSubmit={handleSubmit}>
                            <div className="avatar-upload-wrapper">
                                <div className="current-avatar mimic-border mimic-shadow">
                                    <img
                                        src={
                                            avatarPreview ||
                                            "https://ui-avatars.com/api/?name=User"
                                        }
                                        alt="Current Avatar"
                                    />
                                </div>
                                <div className="upload-btn-wrapper">
                                    <button type="button" className="upload-btn" onClick={openModal}>
                                        Chọn ảnh mới
                                    </button>
                                    <input
                                        type="file"
                                        id="hidden-file-input"
                                        name="avatar"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={handleAvatarFile}
                                    />
                                </div>
                                <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#64748b' }}>
                                    Dung lượng tối đa: 2MB
                                </p>
                            </div>

                            <div className="form-content">
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Họ</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            name="first_name"
                                            value={user_data.first_name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Tên</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            name="last_name"
                                            value={user_data.last_name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email</label>
                                        <input
                                            type="email"
                                            className="form-input"
                                            name="email"
                                            value={user_data.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Số điện thoại</label>
                                        <input
                                            type="tel"
                                            className="form-input"
                                            name="phone"
                                            value={user_data.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group full-width">
                                        <label className="form-label">Mật khẩu mới (Để trống nếu không đổi)</label>
                                        <input
                                            type="password"
                                            className="form-input"
                                            name="password"
                                            placeholder="********"
                                            value={user_data.password}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group full-width">
                                        <label className="form-label">Xác nhận mật khẩu</label>
                                        <input
                                            type="password"
                                            className="form-input"
                                            name="password_confirmation"
                                            placeholder="********"
                                            value={user_data.password_confirmation}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="form-actions">
                                    <button
                                        type="button"
                                        className="btn-cancel"
                                        onClick={() => navigate(-1)} // Go back
                                    >
                                        Hủy bỏ
                                    </button>
                                    <button type="submit" className="btn-save">
                                        Lưu thay đổi
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </section>
            </main>

            <Footer />

            {/* Avatar Selection Modal */}
            <div className={`modal-overlay ${isModalOpen ? 'active' : ''}`} onClick={(e) => { if (e.target.classList.contains('modal-overlay')) closeModal(); }}>
                <div className="modal-box">
                    <div className="modal-header">
                        <h2 className="modal-title">Chọn ảnh đại diện</h2>
                        <button className="modal-close" onClick={closeModal}>×</button>
                    </div>

                    {modalView === 'options' ? (
                        <div className="modal-options">
                            <div className="option-btn" onClick={handleFileUploadTrigger}>
                                <span className="option-icon">📂</span>
                                <span className="option-text">Tải lên từ máy</span>
                            </div>
                            <div className="option-btn" onClick={() => setModalView('urlInput')}>
                                <span className="option-icon">🔗</span>
                                <span className="option-text">Dùng URL ảnh</span>
                            </div>
                        </div>
                    ) : (
                        <div className="url-input-view active">
                            <div className="form-group">
                                <label className="form-label">Nhập URL hình ảnh</label>
                                <input
                                    type="url"
                                    className="form-input"
                                    placeholder="https://example.com/image.jpg"
                                    value={urlInput}
                                    onChange={(e) => setUrlInput(e.target.value)}
                                />
                            </div>
                            <div className="form-actions" style={{ marginTop: '1rem' }}>
                                <button type="button" className="btn-cancel" onClick={() => setModalView('options')}>Quay lại</button>
                                <button type="button" className="btn-save" onClick={handleUrlSubmit}>Xác nhận</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UpdateProfile;
