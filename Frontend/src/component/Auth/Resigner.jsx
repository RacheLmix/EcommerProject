import React, { useEffect, useState } from 'react'
import Api, { getCsrfCookie } from '../../api/Api'
import { sileo } from 'sileo'
import '../../style/resigner.css'
import { Link, useNavigate, useLocation } from 'react-router-dom'

const Resigner = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const [currentStep, setCurrentStep] = useState(location.state?.step || 1);
    const [users, SetUser] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        email: location.state?.email || '',
        password: '',
        password_confirmation: ''
    });
    const [otp, setOtp] = useState('');
    const [countdown, setCountdown] = useState(0);

    const updateIndicators = (step) => {
        return [1, 2, 3, 4].map((i) =>
            i <= step ? "indicator active" : "indicator"
        );
    };

    const validateStep = (step) => {
        if (step === 1) {
            if (!users.first_name || !users.last_name || !users.email) {
                sileo.error({ title: "Thông tin trống", description: "Vui lòng điền đầy đủ thông tin" });
                return false;
            }
        }
        if (step === 2) {
            if (!users.phone) {
                sileo.error({ title: "Thông tin trống", description: "Vui lòng nhập số điện thoại" });
                return false;
            }
        }
        return true;
    };

    const nextStep = (step) => {
        if (step > 4) return;
        if (step > currentStep) {
            if (!validateStep(currentStep)) return;
        }
        setCurrentStep(step);
    };

    const prevStep = (step) => {
        if (step < 1) return;
        setCurrentStep(step);
    };

    const getStepClass = (step) => {
        if (step === currentStep) return "step-container";
        if (step < currentStep)
            return "step-container hidden-state translate-left";
        return "step-container hidden-state translate-right";
    };


    const handleChange = (e) => {
        SetUser({ ...users, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await getCsrfCookie()
            if (users.password === users.password_confirmation) {
                const res = await Api.post('/auth/register', users)
                sileo.success({ title: "Gửi mã OTP", description: res.data.message || 'Mã OTP đã được gửi tới email của bạn' })
                setCurrentStep(4)
                setCountdown(60)
            } else {
                sileo.error({ title: "Mật khẩu lỗi", description: 'Mật khẩu xác nhận không trùng khớp' })
            }
        } catch (err) {
            const responseData = err?.response?.data;
            if (responseData?.errors) {
                const firstError = Object.values(responseData.errors)[0][0]
                sileo.error({ title: "Đăng ký thất bại", description: firstError })
                return
            }
            if (responseData?.message) {
                sileo.error({ title: "Đăng ký thất bại", description: responseData.message })
                return
            }
            sileo.error({ title: "Lỗi hệ thống", description: 'Có lỗi xảy ra, vui lòng thử lại sau' })
        }
    }

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!otp || otp.length !== 6) {
            sileo.error({ title: "Lỗi OTP", description: "Vui lòng nhập đúng 6 số mã OTP" });
            return;
        }
        try {
            const res = await Api.post('/auth/verify-otp', {
                email: users.email,
                otp: otp
            });
            sileo.success({ title: "Xác thực thành công", description: res.data.message });
            if (res.data.token) {
                localStorage.setItem('auth_token', res.data.token);
            }
            navigate('/login');
        } catch (err) {
            const responseData = err?.response?.data;
            sileo.error({
                title: "Xác thực thất bại",
                description: responseData?.message || "Mã OTP không chính xác hoặc đã hết hạn"
            });
        }
    }

    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setInterval(() => {
                setCountdown(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [countdown]);

    const resendOtp = async () => {
        if (countdown > 0) return;
        try {
            const res = await Api.post('/auth/register', users); // Backend will resend OTP if user exists but pending
            sileo.success({ title: "Đã gửi lại mã", description: res.data.message });
            setCountdown(60);
        } catch (err) {
            sileo.error({ title: "Lỗi", description: "Không thể gửi lại mã lúc này" });
        }
    };

    return (
        <>
            <div className="register-page-wrapper">
                <div className="bg-decoration">
                    <div className="blob-1"></div>
                    <div className="blob-2"></div>
                </div>

                <div className="content-container">
                    <div className="header">
                        <h1>Tạo tài khoản,</h1>
                        <p className="subtitle">Bắt đầu hành trình của bạn.</p>

                        <div className="step-indicators">
                            {updateIndicators(currentStep).map((cls, i) => (
                                <div key={i} className={cls}></div>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className={getStepClass(1)}>
                            <div className="input-group animate-slide-up delay-100">
                                <input name='first_name' onChange={handleChange} value={users.first_name} type="text" placeholder="First Name" />
                                <label className="input-label">Họ</label>
                                <div className="input-underline"></div>
                            </div>

                            <div className="input-group animate-slide-up delay-200">
                                <input name='last_name' onChange={handleChange} value={users.last_name} type="text" placeholder="Last Name" />
                                <label className="input-label">Tên</label>
                                <div className="input-underline"></div>
                            </div>

                            <div className="input-group mb-10 animate-slide-up delay-300">
                                <input name='email' onChange={handleChange} value={users.email} type="email" placeholder="Email" />
                                <label className="input-label">Email</label>
                                <div className="input-underline"></div>
                            </div>

                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => nextStep(2)}
                            >
                                <div className="btn-hover-effect"></div>
                                <span className="btn-content">
                                    Tiếp tục
                                    <svg
                                        className="icon arrow"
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

                        <div className={getStepClass(2)}>
                            <div className="input-group mb-10">
                                <input name='phone' onChange={handleChange} value={users.phone} type="tel" placeholder="Phone" />
                                <label className="input-label">Số điện thoại</label>
                                <div className="input-underline"></div>
                            </div>

                            <div className="actions-group">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => prevStep(1)}
                                >
                                    Quay lại
                                </button>

                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => nextStep(3)}
                                >
                                    <div className="btn-hover-effect"></div>
                                    <span className="btn-content">
                                        Tiếp tục
                                        <svg
                                            className="icon arrow"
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
                        </div>

                        <div className={getStepClass(3)}>
                            <div className="input-group">
                                <input name='password' onChange={handleChange} value={users.password} type="password" placeholder="Password" />
                                <label className="input-label">Mật khẩu</label>
                                <div className="input-underline"></div>
                            </div>

                            <div className="input-group mb-10">
                                {/* Fixed: changed name to password_confirmation */}
                                <input name='password_confirmation' onChange={handleChange} value={users.password_confirmation} type="password" placeholder="Confirm Password" />
                                <label className="input-label">Xác nhận mật khẩu</label>
                                <div className="input-underline"></div>
                            </div>

                            <div className="actions-group">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => prevStep(2)}
                                >
                                    Quay lại
                                </button>

                                <button type="submit" className="btn-primary">
                                    <div className="btn-hover-effect"></div>
                                    <span className="btn-content">
                                        Đăng Ký
                                        <svg
                                            className="icon check"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className={getStepClass(4)}>
                            <div className="otp-message-info">
                                <p>Chúng tôi đã gửi mã xác thực 6 số đến email:</p>
                                <strong>{users.email}</strong>
                            </div>

                            <div className="input-group mb-10">
                                <input
                                    name='otp'
                                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                    value={otp}
                                    type="text"
                                    maxLength="6"
                                    placeholder="000000"
                                    spellCheck="false"
                                    autoComplete="one-time-code"
                                    className="otp-input-field"
                                />
                                <label className="input-label">Mã xác thực OTP</label>
                                <div className="input-underline"></div>
                            </div>

                            <div className="resend-container">
                                {countdown > 0 ? (
                                    <p className="resend-text">Gửi lại mã sau <span>{countdown}s</span></p>
                                ) : (
                                    <button type="button" onClick={resendOtp} className="resend-btn">Gửi lại mã</button>
                                )}
                            </div>

                            <div className="actions-group">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => prevStep(3)}
                                >
                                    Quay lại
                                </button>

                                <button type="button" onClick={handleVerifyOtp} className="btn-primary">
                                    <div className="btn-hover-effect"></div>
                                    <span className="btn-content">
                                        Xác Thực
                                    </span>
                                </button>
                            </div>
                        </div>
                    </form>

                    <p className="footer animate-slide-up delay-500">
                        Đã có tài khoản?{" "}
                        <Link to="/login" className="link">
                            Đăng nhập
                        </Link>
                    </p>
                </div>
            </div>
        </>
    )
}
export default Resigner