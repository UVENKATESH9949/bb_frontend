import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../utils/api';
import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const strengthLevel = (p) => {
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[^a-zA-Z0-9]/.test(p)) s++;
    return s;
  };
  const strength = strengthLevel(form.password);
  const strengthColors = ['#1e293b', '#ef4444', '#f97316', '#eab308', '#22c55e'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  const validate = () => {
    const e = {};
    if (!form.name || form.name.length < 3) e.name = 'Min 3 characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || form.password.length < 8) e.password = 'Min 8 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);
    setLoading(true);
    setServerError('');
    try {
      await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      router.push({
        pathname: '/auth/verify-otp',
        query: { email: form.email }
      });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setErrors(er => ({ ...er, [k]: '' }));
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
          max-width: 480px; margin: 0 auto;
          width: 100%; padding: 24px 20px 40px;
          flex: 1; display: flex; flex-direction: column;
        }
        .top {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 40px;
        }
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
        .card {
          background: #0d1117; border: 1px solid #1e293b;
          border-radius: 20px; padding: 28px 24px;
        }
        .title {
          font-family: 'Sora', sans-serif; font-size: 22px;
          font-weight: 700; margin-bottom: 6px;
        }
        .subtitle { font-size: 13px; color: #64748b; margin-bottom: 28px; }
        .field { margin-bottom: 16px; }
        .label {
          font-size: 12px; font-weight: 500; color: #94a3b8;
          margin-bottom: 6px; display: block;
        }
        .input {
          width: 100%; padding: 13px 16px;
          background: #06090f; border: 1px solid #1e293b;
          border-radius: 12px; color: #f0f4ff; font-size: 14px;
          font-family: 'DM Sans', sans-serif; outline: none;
          transition: border-color 0.2s;
        }
        .input:focus { border-color: #2563eb; }
        .input.error { border-color: #ef4444; }
        .input::placeholder { color: #334155; }
        .err { font-size: 11px; color: #ef4444; margin-top: 4px; }
        .strength-bar {
          height: 3px; border-radius: 2px; margin-top: 8px;
          display: flex; gap: 3px;
        }
        .strength-seg {
          flex: 1; height: 100%; border-radius: 2px; transition: background 0.3s;
        }
        .strength-label { font-size: 11px; margin-top: 4px; }
        .btn {
          width: 100%; padding: 15px;
          background: #2563eb; color: #fff; border: none;
          border-radius: 14px; font-family: 'Sora', sans-serif;
          font-size: 15px; font-weight: 600; cursor: pointer;
          margin-top: 8px; transition: all 0.2s;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .btn:hover:not(:disabled) { background: #1d4ed8; }
        .btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .server-err {
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3);
          border-radius: 10px; padding: 12px 14px;
          font-size: 13px; color: #fca5a5; margin-bottom: 16px;
        }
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

          <div className="card">
            <div className="title">Create your account</div>
            <div className="subtitle">Join thousands cracking their exams with BrainBlitz</div>

            {serverError && <div className="server-err">{serverError}</div>}

            <div className="field">
              <label className="label">Full Name</label>
              <input
                className={`input ${errors.name ? 'error' : ''}`}
                placeholder="e.g. Rahul Kumar"
                value={form.name}
                onChange={set('name')}
              />
              {errors.name && <div className="err">{errors.name}</div>}
            </div>

            <div className="field">
              <label className="label">Email address</label>
              <input
                className={`input ${errors.email ? 'error' : ''}`}
                placeholder="you@gmail.com"
                value={form.email}
                onChange={set('email')}
                type="email"
              />
              {errors.email && <div className="err">{errors.email}</div>}
            </div>

            <div className="field">
              <label className="label">Password</label>
              <input
                className={`input ${errors.password ? 'error' : ''}`}
                placeholder="Min 8 characters"
                value={form.password}
                onChange={set('password')}
                type="password"
              />
              {form.password && (
                <>
                  <div className="strength-bar">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="strength-seg"
                        style={{ background: i <= strength ? strengthColors[strength] : '#1e293b' }}
                      />
                    ))}
                  </div>
                  <div className="strength-label" style={{ color: strengthColors[strength] }}>
                    {strengthLabels[strength]}
                  </div>
                </>
              )}
              {errors.password && <div className="err">{errors.password}</div>}
            </div>

            <div className="field">
              <label className="label">Confirm password</label>
              <input
                className={`input ${errors.confirm ? 'error' : ''}`}
                placeholder="Repeat your password"
                value={form.confirm}
                onChange={set('confirm')}
                type="password"
              />
              {errors.confirm && <div className="err">{errors.confirm}</div>}
            </div>

            <button className="btn" onClick={handleSubmit} disabled={loading}>
              {loading ? <div className="spinner" /> : 'Create account →'}
            </button>
          </div>

          <div className="footer">
            Already have an account? <Link href="/auth/login">Log in</Link>
          </div>
        </div>
      </div>
    </>
  );
}
