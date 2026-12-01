import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useSuperAdminAuth } from '../../../context/SuperAdminAuthContext';
import superAdminApi from '../../../services/superAdminApi';
import { KeyRound, ShieldAlert, ArrowLeft, RefreshCw } from 'lucide-react';
import { message } from 'antd';
import { BrandLogo } from '../../../components/public/landing/BrandLogo';

export const SuperAdminVerifyOtp = () => {
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const { setAdmin, setToken } = useSuperAdminAuth();

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim().slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);
    if (pastedData.length === 6) {
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    const fullOtp = otp.join('');

    if (fullOtp.length !== 6) {
      setErrorMessage('Please enter all 6 digits of your verification code.');
      return;
    }

    try {
      setLoading(true);
      const res = await superAdminApi.post('/auth/verify-otp', {
        email,
        otp: fullOtp,
      });

      if (res.data.success) {
        message.success('Account verified and activated successfully!');
        setAdmin(res.data.admin);
        setToken(res.data.token);
        localStorage.setItem('levoralead_superadmin_token', res.data.token);
        localStorage.setItem('levoralead_superadmin_user', JSON.stringify(res.data.admin));
        navigate('/superadmin/dashboard');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      const res = await superAdminApi.post('/auth/resend-otp', { email });
      if (res.data.success) {
        message.success('A fresh verification code has been dispatched.');
        setCountdown(60);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to resend code.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-8 relative z-10">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <BrandLogo size="md" light={false} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-extrabold uppercase tracking-wider mb-2">
            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
            Security Verification
          </div>
          <h3 className="text-base font-bold text-slate-900 m-0">Verify Super Admin Email</h3>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            We have sent a 6-digit authentication code to <span className="font-semibold text-slate-800">{email || 'your email'}</span>
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!emailParam && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-3 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
              />
            </div>
          )}

          {/* 6 Digit Inputs */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-700 mb-3 text-center">
              Enter 6-Digit Verification Code
            </label>
            <div className="flex justify-between gap-2" onPaste={handlePaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-14 text-center text-xl font-bold bg-slate-50 border border-slate-300 rounded-xl text-amber-700 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-2 focus:ring-[#B88A2E]/20 transition-all shadow-sm"
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] hover:from-[#C5A257] hover:to-[#9F7624] text-white shadow-md shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Verifying Code...' : 'Activate Super Admin Account'}
          </button>
        </form>

        {/* Resend Countdown */}
        <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <Link
            to="/superadmin/login"
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-amber-700 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>

          <div>
            {canResend ? (
              <button
                type="button"
                onClick={handleResend}
                className="font-bold text-amber-700 hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Resend Code
              </button>
            ) : (
              <span>Resend code in <strong className="text-slate-800">{countdown}s</strong></span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
