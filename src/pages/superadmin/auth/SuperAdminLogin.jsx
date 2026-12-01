import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSuperAdminAuth } from '../../../context/SuperAdminAuthContext';
import { Eye, EyeOff, Lock, Mail, ShieldAlert, ArrowRight, Sparkles } from 'lucide-react';
import { message } from 'antd';
import { BrandLogo } from '../../../components/public/landing/BrandLogo';

export const SuperAdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login, bootstrapRequired } = useSuperAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Please provide both your administrator email and password.');
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      message.success('Super Admin authenticated successfully!');
      navigate('/superadmin/dashboard');
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Soft Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl shadow-2xl p-9 relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <BrandLogo size="lg" light={false} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50/90 border border-amber-200 text-amber-900 text-[11px] font-extrabold uppercase tracking-wider mb-2.5 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Super Admin Portal
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Centralized Real Estate SaaS Management System
          </p>
        </div>

        {/* Bootstrap Notice */}
        {bootstrapRequired && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900 m-0">Initial Setup Required</p>
                <p className="mt-1 text-[11px] text-amber-800/90 m-0">
                  No Super Admin account currently exists. Please complete one-time bootstrap registration.
                </p>
                <Link
                  to="/superadmin/register"
                  className="inline-flex items-center gap-1 mt-2 font-bold text-amber-700 hover:text-amber-800 hover:underline"
                >
                  Bootstrap First Super Admin <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Administrator Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@levoralead.in"
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Password
              </label>
              <Link
                to="/superadmin/forgot-password"
                className="text-xs text-amber-700 hover:text-amber-800 hover:underline font-semibold"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 bg-white text-[#B88A2E] focus:ring-[#B88A2E]"
              />
              <span className="text-xs text-slate-600">Keep me authenticated</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] hover:from-[#C5A257] hover:to-[#9F7624] text-white shadow-md shadow-amber-500/20 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Authenticating...
              </span>
            ) : (
              'Sign In to Super Admin'
            )}
          </button>
        </form>

        {/* Security Warning Notice */}
        <div className="mt-8 pt-6 border-t border-slate-200 text-center">
          <p className="text-[11px] text-slate-500 leading-relaxed m-0">
            Authorized LevoraLead administrators only. Owner credentials are not permitted here. All login attempts are audited with cryptographic provenance.
          </p>
        </div>
      </div>
    </div>
  );
};
