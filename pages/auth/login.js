import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { useEffect } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!form.email || !form.password) return setError('Please fill all fields');
    setLoading(true);
    setError('');
    try {
      const res = await api.post(`/auth/login?email=${form.email}&password=${form.password}`);
      const { token, user: userData } = res.data.data;
      login(userData, token);
      if (userData.role === 'ADMIN') return router.replace('/admin');
      router.replace('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setError('');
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
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 48px;
        }
        .logo {
          font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 700;
          display: flex; align-items: center; gap: 10px;
        }
        .logo-mark {
          width: 36px; height: 36px; border-radius: 10px;
          background: #2563eb; display: flex; align-items: center;
          justify-content: center; font-size: 15px; font-weight: 800; color: #fff;
        }
        .blue { color: #60a5fa; }
        .orange { color: #fb923c; }
        .heading { text-align: center; margin-bottom: 32px; }
        .title {
          font-family: 'Sora', sans-serif; font-size: 26px;
          font-weight: 700; margin-bottom: 8px;
        }
        .sub { font-size: 14px; color: #64748b; }
        .card {
          background: #0d1117; border: 1px solid #1e293b;
          border-radius: 20px; padding: 28px 24px;
        }
        .field { margin-bottom: 16px; }
        .label {
          font-size: 12px; font-weight: 500; color: #94a3b8;
          margin-bottom: 6px; display: block;
        }
        .input-wrap { position: relative; }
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
        .forgot { text-align: right; margin-top: 6px; font-size: 12px; }
        .forgot a { color: #60a5fa; }
        .error-box {
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
          border-radius: 10px; padding: 12px 14px;
          font-size: 13px; color: #fca5a5; margin-bottom: 16px;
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
            <div className="logo">
              <div className="logo-mark">BB</div>
              <span className="blue">Brain</span>
              <span className="orange">Blitz</span>
            </div>
          </div>

          <div className="heading">
            <div className="title">Welcome back 👋</div>
            <div className="sub">Log in to continue your prep journey</div>
          </div>

          <div className="card">
            {error && <div className="error-box">{error}</div>}

            <div className="field">
              <label className="label">Email address</label>
              <input
                className="input"
                placeholder="you@gmail.com"
                value={form.email}
                onChange={set('email')}
                type="email"
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            <div className="field">
              <label className="label">Password</label>
              <div className="input-wrap">
                <input
                  className="input has-toggle"
                  placeholder="Your password"
                  value={form.password}
                  onChange={set('password')}
                  type={showPass ? 'text' : 'password'}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                />
                <button className="toggle" onClick={() => setShowPass(s => !s)}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
              <div className="forgot">
                <Link href="/auth/forgot-password">Forgot password?</Link>
              </div>
            </div>

            <button className="btn" onClick={handleSubmit} disabled={loading}>
              {loading ? <div className="spinner" /> : 'Log in →'}
            </button>
          </div>

          <div className="footer">
            New to BrainBlitz? <Link href="/auth/register">Create account</Link>
          </div>
        </div>
      </div>
    </>
  );
}
