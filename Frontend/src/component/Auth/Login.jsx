import React, { useEffect, useState } from 'react'
import '../../style/Login.css'
import Api, { getCsrfCookie } from '../../api/Api'
import { sileo } from 'sileo'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const Login = () => {
    useEffect(() => {
        document.title = 'Login';
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        }
    }, [])

    const [user, SetUser] = useState({
        email: '',
        password: ''
    });

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        SetUser({ ...user, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await getCsrfCookie()
            const res = await Api.post('/auth/login', user)
            const { user: userData } = res.data;
            if (login(userData)) {
                sileo.success({ title: "Đăng nhập", description: res.data.message || 'Đăng nhập thành công' })
                if (userData?.role === 'admin') {
                    if (res.data.token) {
                        localStorage.setItem('auth_token', res.data.token);
                    }
                    navigate('/dashboard');
                } else {
                    if (res.data.token) {
                        localStorage.setItem('auth_token', res.data.token);
                    }
                    navigate('/');
                }
            } else {
                sileo.error({ title: "Đăng nhập thất bại", description: 'Đăng nhập thất bại: Không thể lưu thông tin phiên làm việc.' });
            }

        } catch (err) {
            const responseData = err?.response?.data;

            // Xử lý tài khoản chưa kích hoạt (OTP)
            if (responseData?.require_verify) {
                sileo.info({ title: "Xác thực tài khoản", description: responseData.message });
                // Chuyển hướng sang register với state để tự động nhảy tới step 4
                navigate('/resigner', { state: { email: responseData.email, step: 4 } });
                return;
            }

            if (responseData?.errors) {
                const firstError = Object.values(responseData.errors)[0][0]
                sileo.error({ title: "Đăng nhập thất bại", description: firstError })
                return
            }
            if (responseData?.message) {
                sileo.error({ title: "Đăng nhập thất bại", description: responseData.message })
                return
            }
            sileo.error({ title: "Lỗi Đăng Nhập", description: 'Có lỗi xảy ra, vui lòng thử lại' })
        }
    }



    return (
        <>
            <div className="login-wrapper">

                <div className="login-bg-decoration">
                    <div className="login-blob login-blob-1"></div>
                    <div className="login-blob login-blob-2"></div>
                </div>

                <div className="login-container">

                    <div className="login-header">
                        <h1 className="login-title">Chào mừng bạn đến với website,</h1>
                        <p className="login-subtitle">Hãy đăng nhập để tiếp tục.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="login-input-group login-delay-100">
                            <input
                                type="email"
                                id="email"
                                className="login-input"
                                placeholder="Email"
                                name='email'
                                value={user.email}
                                onChange={handleChange}
                            />
                            <label htmlFor="email" className="login-label">
                                Email của bạn
                            </label>
                            <div className="login-underline"></div>
                        </div>

                        <div className="login-input-group login-delay-200">
                            <input
                                type="password"
                                id="password"
                                className="login-input"
                                placeholder="Password"
                                name='password'
                                value={user.password}
                                onChange={handleChange}
                            />
                            <label htmlFor="password" className="login-label">
                                Mật khẩu
                            </label>
                            <div className="login-underline"></div>
                        </div>

                        <div className="login-actions login-delay-300">
                            <label className="login-checkbox-label">
                                <div className="login-checkbox-box">
                                    <input type="checkbox" className="login-checkbox-input" />
                                    <svg
                                        className="login-checkbox-icon"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="3"
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                    <div className="login-checkbox-bg"></div>
                                </div>
                                <span className="login-remember-text">Ghi nhớ tôi</span>
                            </label>

                            <a href="#" className="login-forgot-pass">
                                Quên mật khẩu?
                            </a>
                        </div>

                        <div className="login-btn-container login-delay-400">
                            <button type="submit" className="login-btn">
                                <div className="login-btn-shine"></div>
                                <span className="login-btn-content">
                                    Đăng nhập
                                    <svg
                                        className="login-btn-icon"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                                        />
                                    </svg>
                                </span>
                            </button>
                        </div>

                    </form>

                    <div className="login-footer login-delay-400">
                        Chưa có tài khoản?
                        <Link to={'/resigner'} className="login-create-account">
                            Tạo ngay
                            <span className="login-create-line"></span>
                        </Link>
                    </div>

                </div>
            </div>
        </>
    )
}

export default Login
