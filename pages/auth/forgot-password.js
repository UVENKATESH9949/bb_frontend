import { useState,useEffect  } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPasswordPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const handleSubmit = async () => {
        if (!email) return setError('Please enter your email');
        setLoading(true);
        setError('');
        try {
            await api.post(`/auth/forgot-password?email=${email}`);
            setSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    if (authLoading) return;
    if (user) router.replace('/home');
}, [user, authLoading, router]);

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
                .label {
                    font-size: 12px; font-weight: 500; color: #94a3b8;
                    margin-bottom: 6px; display: block;
                }
                .input {
                    width: 100%; padding: 13px 16px;
                    background: #06090f; border: 1px solid #1e293b;
                    border-radius: 12px; color: #f0f4ff; font-size: 14px;
                    font-family: 'DM Sans', sans-serif; outline: none;
                    transition: border-color 0.2s; margin-bottom: 16px;
                }
                .input:focus { border-color: #2563eb; }
                .input::placeholder { color: #334155; }
                .error-box {
                    background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
                    border-radius: 10px; padding: 12px 14px;
                    font-size: 13px; color: #fca5a5; margin-bottom: 16px;
                }
                .success-box {
                    background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.25);
                    border-radius: 10px; padding: 16px;
                    font-size: 14px; color: #86efac; text-align: center;
                    line-height: 1.6;
                }
                .btn {
                    width: 100%; padding: 15px;
                    background: #2563eb; color: #fff; border: none;
                    border-radius: 14px; font-family: 'Sora', sans-serif;
                    font-size: 15px; font-weight: 600; cursor: pointer;
                    transition: all 0.2s;
                    display: flex; align-items: center; justify-content: center; gap: 8px;
                }
                .btn:hover:not(:disabled) { background: #1d4ed8; }
                .btn:disabled { opacity: 0.5; cursor: not-allowed; }
                .footer {
                    text-align: center; margin-top: 24px;
                    font-size: 13px; color: #64748b;
                }
                .footer a { color: #60a5fa; font-weight: 500; }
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

                    <div className="icon">🔐</div>
                    <div className="title">Forgot password?</div>
                    <div className="sub">
                        Enter your registered email and we will send you an OTP to reset your password.
                    </div>

                    <div className="card">
                        {error && <div className="error-box">{error}</div>}

                        {sent ? (
                            <div className="success-box">
                                ✅ OTP sent to <strong>{email}</strong><br />
                                <span style={{ fontSize: 13, color: '#64748b' }}>
                                    Check your inbox and click below to reset.
                                </span>
                                <br /><br />
                                <Link href={`/auth/reset-password?email=${email}`}
                                    style={{ color: '#60a5fa', fontWeight: 600 }}>
                                    Enter OTP & Reset Password →
                                </Link>
                            </div>
                        ) : (
                            <>
                                <label className="label">Email address</label>
                                <input
                                    className="input"
                                    placeholder="you@gmail.com"
                                    value={email}
                                    onChange={e => { setEmail(e.target.value); setError(''); }}
                                    type="email"
                                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                                />
                                <button className="btn" onClick={handleSubmit} disabled={loading}>
                                    {loading ? <div className="spinner" /> : 'Send OTP →'}
                                </button>
                            </>
                        )}
                    </div>

                    <div className="footer">
                        Remember your password? <Link href="/auth/login">Log in</Link>
                    </div>
                </div>
            </div>
        </>
    );
}
