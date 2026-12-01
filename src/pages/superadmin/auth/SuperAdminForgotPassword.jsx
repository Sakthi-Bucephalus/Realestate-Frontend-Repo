import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { Mail, ArrowLeft, KeyRound, ShieldAlert } from 'lucide-react';
import { message } from 'antd';
import { BrandLogo } from '../../../components/public/landing/BrandLogo';

export const SuperAdminForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email) {
      setErrorMessage('Please enter your administrator email.');
      return;
    }

    try {
      setLoading(true);
      const res = await superAdminApi.post('/auth/forgot-password', { email });
      if (res.data.success) {
        message.success('Recovery code dispatched to your email.');
        navigate(`/superadmin/reset-password?email=${encodeURIComponent(email)}`);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Failed to dispatch recovery code.');
    } finally {
      setLoading(false);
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
            Password Recovery
          </div>
          <h3 className="text-base font-bold text-slate-900 m-0">Reset Super Admin Access</h3>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Enter your registered administrator email to receive a password reset verification code.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Administrator Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@levoralead.in"
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] hover:from-[#C5A257] hover:to-[#9F7624] text-white shadow-md shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Sending Code...' : 'Dispatch Reset Code'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 text-center">
          <Link
            to="/superadmin/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-amber-700 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Super Admin Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
