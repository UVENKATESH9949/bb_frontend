import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../utils/api';

export default function ResetPasswordPage() {
    const router = useRouter();
    const { email } = router.query;
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [resendTimer, setResendTimer] = useState(60);
    const [resending, setResending] = useState(false);
    const inputs = useRef([]);

    useEffect(() => {
        if (!router.isReady) return;
        if (!email) router.replace('/auth/forgot-password');
    }, [router, router.isReady, email]);

    useEffect(() => {
        if (resendTimer <= 0) return;
        const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
        return () => clearTimeout(t);
    }, [resendTimer]);

    const handleOtpChange = (i, val) => {
        if (!/^\d*$/.test(val)) return;
        const next = [...otp];
        next[i] = val.slice(-1);
        setOtp(next);
        setError('');
        if (val && i < 5) inputs.current[i + 1]?.focus();
    };

    const handleKeyDown = (i, e) => {
        if (e.key === 'Backspace' && !otp[i] && i > 0) {
            inputs.current[i - 1]?.focus();
        }
    };

    const handleSubmit = async () => {
        const otpCode = otp.join('');
        if (otpCode.length < 6) return setError('Please enter the 6-digit OTP');
        if (!password || password.length < 8) return setError('Password must be at least 8 characters');
        if (password !== confirm) return setError('Passwords do not match');

        setLoading(true);
        setError('');
        try {
            await api.post(`/auth/reset-password?email=${email}&otp=${otpCode}&newPassword=${password}`);
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
            setOtp(['', '', '', '', '', '']);
            inputs.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    const resendOtp = async () => {
        if (resendTimer > 0) return;
        setResending(true);
        try {
            await api.post(`/auth/forgot-password?email=${email}`);
            setResendTimer(60);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not resend OTP');
        } finally {
            setResending(false);
        }
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500&display=swap');
                * { box-sizing: border-box; margin: 0; padding: 0; }
                .root {
                    min-height: 100vh; background: #06090f;
                    color: #f0f4ff; font-family: 'DM Sans', sans-serif;
                    display: flex; flex-direction: column;
                }
                .bg {
                    position: fixed; inset: 0; z-index: 0;
                    background-image:
                        linear-gradient(rgba(37,99,235,0.05) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(37,99,235,0.05) 1px, transparent 1px);
                    background-size: 40px 40px; pointer-events: none;
                }
                .wrap {
                    position: relative; z-index: 1;
                    max-width: 480px; margin: 0 auto; width: 100%;
                    padding: 24px 20px 40px; flex: 1;
                    display: flex; flex-direction: column;
                }
                .top {
                    display: flex; align-items: center; gap: 12px;
                    margin-bottom: 48px;
                }
                .back {
                    width: 36px; height: 36px; border-radius: 10px;
                    background: #0d1117; border: 1px solid #1e293b;
                    display: flex; align-items: center; justify-content: center;
                    cursor: pointer; color: #94a3b8; font-size: 16px;
                }
                .back:hover { border-color: #334155; color: #f0f4ff; }
                .logo {
                    font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 700;
                    display: flex; align-items: center; gap: 8px;
                }
                .logo-mark {
                    width: 32px; height: 32px; border-radius: 8px;
                    background: #2563eb; display: flex; align-items: center;
                    justify-content: center; font-size: 14px; font-weight: 800; color: #fff;
                }
                .blue { color: #60a5fa; }
                .orange { color: #fb923c; }
                .icon {
                    width: 64px; height: 64px; border-radius: 18px;
                    background: rgba(37,99,235,0.12); border: 1px solid rgba(37,99,235,0.25);
                    display: flex; align-items: center; justify-content: center;
                    font-size: 28px; margin-bottom: 20px;
                }
                .title {
                    font-family: 'Sora', sans-serif; font-size: 24px;
                    font-weight: 700; margin-bottom: 8px;
                }
                .sub { font-size: 14px; color: #64748b; margin-bottom: 32px; line-height: 1.6; }
                .card {
                    background: #0d1117; border: 1px solid #1e293b;
                    border-radius: 20px; padding: 28px 24px;
                }
                .otp-inputs {
                    display: flex; gap: 8px; margin-bottom: 20px;
                    max-width: 360px;
                }
                .otp-input {
                    width: 52px; height: 56px; flex-shrink: 0;
                    background: #06090f; border: 1.5px solid #1e293b;
                    border-radius: 14px; color: #f0f4ff;
                    font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700;
                    text-align: center; outline: none; transition: all 0.2s;
                }
                .otp-input:focus { border-color: #2563eb; background: #0f1929; }
                .otp-input.filled { border-color: #334155; }
                .otp-input.err { border-color: #ef4444; }
                .label {
                    font-size: 12px; font-weight: 500; color: #94a3b8;
                    margin-bottom: 6px; display: block;
                }
                .input-wrap { position: relative; margin-bottom: 16px; }
                .input {
                    width: 100%; padding: 13px 16px;
                    background: #06090f; border: 1px solid #1e293b;
                    border-radius: 12px; color: #f0f4ff; font-size: 14px;
                    font-family: 'DM Sans', sans-serif; outline: none;
                    transition: border-color 0.2s;
                }
                .input:focus { border-color: #2563eb; }
                .input::placeholder { color: #334155; }
                .has-toggle { padding-right: 44px; }
                .toggle {
                    position: absolute; right: 12px; top: 50%;
                    transform: translateY(-50%);
                    background: none; border: none; color: #64748b;
                    cursor: pointer; font-size: 16px;
                }
                .error-box {
                    background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
                    border-radius: 10px; padding: 12px 14px;
                    font-size: 13px; color: #fca5a5; margin-bottom: 16px;
                }
                .success-box {
                    background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.25);
                    border-radius: 10px; padding: 20px;
                    font-size: 14px; color: #86efac; text-align: center;
                    line-height: 1.8;
                }
                .btn {
                    width: 100%; padding: 15px;
                    background: #2563eb; color: #fff; border: none;
                    border-radius: 14px; font-family: 'Sora', sans-serif;
                    font-size: 15px; font-weight: 600; cursor: pointer;
                    transition: all 0.2s; margin-top: 4px;
                    display: flex; align-items: center; justify-content: center; gap: 8px;
                }
                .btn:hover:not(:disabled) { background: #1d4ed8; }
                .btn:disabled { opacity: 0.5; cursor: not-allowed; }
                .resend {
                    text-align: center; margin-top: 16px;
                    font-size: 13px; color: #64748b;
                }
                .resend-link { color: #60a5fa; cursor: pointer; font-weight: 500; }
                .resend-link.disabled { color: #334155; cursor: not-allowed; }
                .resend-timer { color: #2563eb; font-weight: 500; }
                .section-label {
                    font-size: 11px; color: #475569; text-transform: uppercase;
                    letter-spacing: 0.05em; margin-bottom: 12px; margin-top: 20px;
                }
                .spinner {
                    width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3);
                    border-top-color: #fff; border-radius: 50%;
                    animation: spin 0.7s linear infinite;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>

            <div className="root">
                <div className="bg" />
                <div className="wrap">
                    <div className="top">
                        <div className="back" onClick={() => router.back()}>←</div>
                        <div className="logo">
                            <div className="logo-mark">BB</div>
                            <span className="blue">Brain</span>
                            <span className="orange">Blitz</span>
                        </div>
                    </div>

                    <div className="icon">🔑</div>
                    <div className="title">Reset password</div>
                    <div className="sub">
                        Enter the OTP sent to <strong style={{ color: '#94a3b8' }}>{email}</strong> and choose a new password.
                    </div>

                    <div className="card">
                        {error && <div className="error-box">{error}</div>}

                        {success ? (
                            <div className="success-box">
                                ✅ Password reset successfully!<br />
                                <span style={{ fontSize: 13, color: '#64748b' }}>
                                    You can now log in with your new password.
                                </span>
                                <br /><br />
                                <Link href="/auth/login"
                                    style={{ color: '#60a5fa', fontWeight: 600 }}>
                                    Go to Login →
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="section-label">Enter OTP</div>
                                <div className="otp-inputs">
                                    {otp.map((d, i) => (
                                        <input
                                            key={i}
                                            ref={el => (inputs.current[i] = el)}
                                            className={`otp-input ${d ? 'filled' : ''} ${error ? 'err' : ''}`}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={d}
                                            onChange={e => handleOtpChange(i, e.target.value)}
                                            onKeyDown={e => handleKeyDown(i, e)}
                                        />
                                    ))}
                                </div>

                                <div className="resend">
                                    Didn&apos;t receive it?{' '}
                                    {resendTimer > 0 ? (
                                        <>Resend in <span className="resend-timer">{resendTimer}s</span></>
                                    ) : (
                                        <span
                                            className={`resend-link ${resending ? 'disabled' : ''}`}
                                            onClick={resendOtp}
                                        >
                                            {resending ? 'Sending...' : 'Resend OTP'}
                                        </span>
                                    )}
                                </div>

                                <div className="section-label" style={{ marginTop: 24 }}>New Password</div>

                                <label className="label">Password</label>
                                <div className="input-wrap">
                                    <input
                                        className="input has-toggle"
                                        placeholder="Min 8 characters"
                                        value={password}
                                        onChange={e => { setPassword(e.target.value); setError(''); }}
                                        type={showPass ? 'text' : 'password'}
                                    />
                                    <button className="toggle" onClick={() => setShowPass(s => !s)}>
                                        {showPass ? '🙈' : '👁'}
                                    </button>
                                </div>

                                <label className="label">Confirm Password</label>
                                <div className="input-wrap">
                                    <input
                                        className="input"
                                        placeholder="Repeat your password"
                                        value={confirm}
                                        onChange={e => { setConfirm(e.target.value); setError(''); }}
                                        type="password"
                                    />
                                </div>

                                <button
                                    className="btn"
                                    onClick={handleSubmit}
                                    disabled={loading || otp.join('').length < 6}
                                >
                                    {loading ? <div className="spinner" /> : 'Reset Password →'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
