import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function OTPPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { email } = router.query;
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [resending, setResending] = useState(false);
  const inputs = useRef([]);

  useEffect(() => {
    if (!email) return;
    inputs.current[0]?.focus();
  }, [email]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  useEffect(() => {
    if (!router.isReady) return;
    if (!email) {
        router.replace('/auth/register');
    }
}, [router, router.isReady, email]);

  const handleChange = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    setError('');
    if (val && i < 5) inputs.current[i + 1]?.focus();
    if (next.every(d => d) && next.join('').length === 6) {
      submitOtp(next.join(''));
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste.length === 6) {
      const next = paste.split('');
      setOtp(next);
      inputs.current[5]?.focus();
      submitOtp(paste);
    }
  };

  const submitOtp = async (code) => {
    if (!code || code.length < 6) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.post(`/auth/verify-otp?email=${email}&otp=${code}`);
const { token, user: userData } = res.data.data;
login(userData, token);
router.replace('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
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
      await api.post(`/auth/resend-otp?email=${email}`);
      setResendTimer(60);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  const maskedEmail = email
    ? email.replace(/(.{2}).*(@.*)/, '$1***$2')
    : '';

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
          padding: 24px 20px; flex: 1;
          display: flex; flex-direction: column;
        }
        .top {
          display: flex; align-items: center; gap: 12px; margin-bottom: 48px;
        }
        .back {
          width: 36px; height: 36px; border-radius: 10px;
          background: #0d1117; border: 1px solid #1e293b;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #94a3b8; font-size: 16px;
        }
        .back:hover { border-color: #334155; color: #f0f4ff; }
        .logo {
          font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 700;
          display: flex; align-items: center; gap: 8px;
        }
        .logo-mark {
          width: 28px; height: 28px; border-radius: 7px;
          background: #2563eb; display: flex; align-items: center;
          justify-content: center; font-size: 12px; font-weight: 800; color: #fff;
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
        .sub { font-size: 14px; color: #64748b; margin-bottom: 36px; line-height: 1.6; }
        .sub strong { color: #94a3b8; }
        .otp-inputs {
  display: flex; gap: 8px; margin-bottom: 24px;
  max-width: 360px;
}
        .otp-input {
          width: 52px; height: 56px; flex-shrink: 0;
          background: #0d1117; border: 1.5px solid #1e293b;
          border-radius: 14px; color: #f0f4ff;
          font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700;
          text-align: center; outline: none; transition: all 0.2s;
        }
        .otp-input:focus { border-color: #2563eb; background: #0f1929; }
        .otp-input.filled { border-color: #334155; }
        .otp-input.err { border-color: #ef4444; }
        .error-box {
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
          border-radius: 10px; padding: 12px 14px;
          font-size: 13px; color: #fca5a5; margin-bottom: 20px; text-align: center;
        }
        .btn {
          width: 100%; padding: 15px;
          background: #2563eb; color: #fff; border: none;
          border-radius: 14px; font-family: 'Sora', sans-serif;
          font-size: 15px; font-weight: 600; cursor: pointer;
          transition: all 0.2s; margin-bottom: 20px;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .btn:hover:not(:disabled) { background: #1d4ed8; }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .resend { text-align: center; font-size: 13px; color: #64748b; }
        .resend-link { color: #60a5fa; cursor: pointer; font-weight: 500; }
        .resend-link.disabled { color: #334155; cursor: not-allowed; }
        .resend-timer { color: #2563eb; font-weight: 500; }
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

          <div className="icon">📧</div>
          <div className="title">Check your email</div>
          <div className="sub">
            We sent a 6-digit code to{' '}
            <strong>{maskedEmail}</strong>.<br />
            Enter it below to verify your account.
          </div>

          {error && <div className="error-box">{error}</div>}

          <div className="otp-inputs" onPaste={handlePaste}>
            {otp.map((d, i) => (
              <input
                key={i}
                ref={el => (inputs.current[i] = el)}
                className={`otp-input ${d ? 'filled' : ''} ${error ? 'err' : ''}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
              />
            ))}
          </div>

          <button
            className="btn"
            onClick={() => submitOtp(otp.join(''))}
            disabled={otp.join('').length < 6 || loading}
          >
            {loading ? <div className="spinner" /> : 'Verify email →'}
          </button>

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
        </div>
      </div>
    </>
  );
}
