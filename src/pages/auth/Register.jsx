import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, message } from 'antd';
import {
  Lock,
  User,
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Building2,
  MessageCircle,
  UserCheck,
  CalendarCheck,
  Key,
  Zap,
  Bell,
  RotateCw,
  Edit2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { BrandLogo } from '../../components/public/landing/BrandLogo';
import { markOnboardingWelcomePending } from '../../components/common/OnboardingWelcomeModal';

export const Register = () => {
  const { login, setAuthSession } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('details'); // 'details' | 'otp'
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [registeredName, setRegisteredName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [trialDays, setTrialDays] = useState(30);

  const [form] = Form.useForm();
  const otpRefs = useRef([]);

  useEffect(() => {
    let mounted = true;
    api
      .get('/subscription/public-config')
      .then((res) => {
        if (mounted && res.data?.data?.freeTrialDays) {
          setTrialDays(Number(res.data.data.freeTrialDays) || 30);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Cooldown countdown timer
  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Step 1: Submit details and send Email OTP
  const handleSubmitDetails = async (values) => {
    if (values.password !== values.confirmPassword) {
      message.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register-send-otp', {
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      if (res.data.success) {
        message.success(res.data.message || 'Verification code sent to your email!');
        setRegisteredEmail(values.email.trim().toLowerCase());
        setRegisteredName(values.name.trim());
        setResendCooldown(60);
        setStep('otp');
        setOtp(['', '', '', '', '', '']);
        setTimeout(() => {
          if (otpRefs.current[0]) otpRefs.current[0].focus();
        }, 150);
      }
    } catch (err) {
      message.error(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and Register Account
  const handleVerifyOtp = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const code = otp.join('').trim();
    if (code.length !== 6) {
      message.error('Please enter the complete 6-digit verification code');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await api.post('/auth/register-verify-otp', {
        email: registeredEmail,
        otp: code,
      });

      if (res.data.success) {
        message.success(`Account successfully registered! ${trialDays}-Day Free Trial Activated.`);
        markOnboardingWelcomePending(res.data.user);
        if (res.data.token) {
          localStorage.setItem('estateflow_token', res.data.token);
          localStorage.setItem('estateflow_user', JSON.stringify(res.data.user));
          if (setAuthSession) {
            setAuthSession(res.data.token, res.data.user);
          }
        }
        // Direct redirect inside to the dashboard
        navigate('/dashboard');
      }
    } catch (err) {
      message.error(err.response?.data?.message || err.message || 'OTP verification failed. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  // Resend OTP handler
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || !registeredEmail || resendLoading) return;
    setResendLoading(true);
    try {
      const res = await api.post('/auth/register-resend-otp', {
        email: registeredEmail,
      });
      message.success(res.data.message || 'Fresh verification code dispatched to your email.');
      setResendCooldown(60);
      setOtp(['', '', '', '', '', '']);
      if (otpRefs.current[0]) otpRefs.current[0].focus();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResendLoading(false);
    }
  };

  // Back to edit details
  const handleBackToDetails = () => {
    setStep('details');
    setOtp(['', '', '', '', '', '']);
  };

  // OTP box input handlers
  const handleOtpChange = (index, value) => {
    const cleanVal = value.replace(/\D/g, '');
    const newOtp = [...otp];

    if (!cleanVal) {
      newOtp[index] = '';
      setOtp(newOtp);
      return;
    }

    newOtp[index] = cleanVal.slice(-1);
    setOtp(newOtp);

    // Auto-advance to next box
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    } else if (e.key === 'Enter') {
      handleVerifyOtp(e);
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || '';
    }
    setOtp(newOtp);

    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  };

  // Orbit decoration
  const orbitItems = [
    { Icon: Building2, size: 340, dur: 26, delay: -4, rev: false },
    { Icon: CalendarCheck, size: 340, dur: 26, delay: -17, rev: false },
    { Icon: MessageCircle, size: 244, dur: 19, delay: -9, rev: true },
    { Icon: UserCheck, size: 244, dur: 19, delay: -18.5, rev: true },
    { Icon: Key, size: 170, dur: 13, delay: -2, rev: false },
  ];

  const autoSteps = [
    { Icon: Zap, text: 'Auto Meta Leads' },
    { Icon: Bell, text: 'Auto Follow-ups' },
    { Icon: UserCheck, text: 'Auto Assign' },
  ];

  const MetaLogo = ({ size = 30 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.2 16.5c-2.3 0-3.7-2.2-3.7-4.5s1.4-4.5 3.7-4.5c3.8 0 5.8 9 11.6 9 2.3 0 3.7-2.2 3.7-4.5S20.1 7.5 17.8 7.5c-5.8 0-7.8 9-11.6 9z"/>
    </svg>
  );

  return (
    <div className="lv-page">
      <main className="lv-card">
        {/* ============ LEFT: BRAND ============ */}
        <section className="lv-brand">
          <div className="lv-glow" />
          <div className="lv-grid" />

          <header className="lv-top">
            <Link to="/login" className="lv-logo-link">
              <img src="/levoralead-logo.png" alt="LevoraLead" className="lv-logo" />
            </Link>
            <span className="lv-re-badge">
              <Building2 size={15} />
              Built for Real Estate
            </span>
          </header>

          <h1 className="lv-title">
            Real estate leads on <em>autopilot.</em>
          </h1>

          <ul className="lv-auto">
            {autoSteps.map(({ Icon, text }) => (
              <li key={text}>
                <Icon size={15} />
                {text}
              </li>
            ))}
          </ul>

          <div className="lv-stage" aria-hidden="true">
            <div className="lv-orbit">
              <span className="lv-ring lv-ring-1" />
              <span className="lv-ring lv-ring-2" />
              <span className="lv-ring lv-ring-3" />

              {orbitItems.map(({ Icon, size, dur, delay, rev }, i) => (
                <div
                  className="lv-arm"
                  key={i}
                  style={{
                    '--size': `${size}px`,
                    '--dur': `${dur}s`,
                    '--delay': `${delay}s`,
                    animationDirection: rev ? 'reverse' : 'normal',
                  }}
                >
                  <div className="lv-node" style={{ animationDirection: rev ? 'normal' : 'reverse' }}>
                    <Icon size={18} />
                  </div>
                </div>
              ))}

              <div className="lv-core">
                <MetaLogo size={40} />
              </div>
            </div>

            {/* rotating trial stamp */}
            <div className="lv-stamp">
              <svg viewBox="0 0 150 150" width="100%" height="100%">
                <defs>
                  <path id="lvCircle" d="M75,75 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" />
                  <linearGradient id="lvGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#F7E2A0" />
                    <stop offset="1" stopColor="#C39A3E" />
                  </linearGradient>
                </defs>
                <g className="lv-stamp-ring">
                  <text fill="#F0D58A" fontSize="12.5" fontWeight="800" letterSpacing="1">
                    <textPath href="#lvCircle" textLength="355" lengthAdjust="spacing">
                      {`${trialDays} DAYS FREE TRIAL • ${trialDays} DAYS FREE TRIAL •`}
                    </textPath>
                  </text>
                </g>
                <circle cx="75" cy="75" r="42" fill="url(#lvGold)" />
                <text x="75" y="83" textAnchor="middle" fontSize="40" fontWeight="800"
                  fill="#1A1405" fontFamily="'Bricolage Grotesque', sans-serif" letterSpacing="-2">{trialDays}</text>
                <text x="75" y="99" textAnchor="middle" fontSize="11" fontWeight="800"
                  fill="#1A1405" letterSpacing="1.5">DAYS FREE</text>
              </svg>
            </div>
          </div>

          <svg className="lv-skyline" viewBox="0 0 1000 230" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="lvSkyR" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#D9B45F" stopOpacity=".2" />
                <stop offset="1" stopColor="#D9B45F" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path fill="url(#lvSkyR)" d="M0 230V150h60v-40h50v60h40V90h60v80h50v-60h40v50h60V70h70v110h50v-50h50v40h60V100h60v70h50v-40h60v100z" />
          </svg>
        </section>

        {/* ============ RIGHT: FORM ============ */}
        <section className="lv-form-panel">
          <div className="lv-form-wrap">
            <div className="lv-mobile-brand">
              <BrandLogo size="md" light={false} />
            </div>

            {step === 'details' ? (
              <>
                <div className="lv-trial">
                  <Sparkles size={14} />
                  {trialDays}-Day Free Trial Included
                </div>

                <h2 className="lv-h2">Register your real estate business</h2>
                <p className="lv-sub">
                  Create your organization and Owner account. An email verification code will be sent to activate your workspace.
                </p>

                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSubmitDetails}
                  requiredMark={false}
                  className="lv-form"
                >
                  <Form.Item
                    name="name"
                    label="Full name / Business name"
                    rules={[
                      { required: true, message: 'Please enter your name or business name' },
                      { min: 3, message: 'Name must be at least 3 characters' },
                    ]}
                  >
                    <Input
                      prefix={<User size={19} className="lv-ic" />}
                      placeholder="e.g. Rajesh Kumar (Skyline Realty)"
                      size="large"
                      className="lv-input"
                    />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label="Official business email"
                    rules={[
                      { required: true, message: 'Please enter your email' },
                      { type: 'email', message: 'Please enter a valid email address' },
                    ]}
                  >
                    <Input
                      prefix={<Mail size={19} className="lv-ic" />}
                      placeholder="rajesh@skylinerealty.com"
                      autoComplete="email"
                      size="large"
                      className="lv-input"
                    />
                  </Form.Item>

                  <div className="lv-two">
                    <Form.Item
                      name="password"
                      label="Password"
                      rules={[
                        { required: true, message: 'Please enter password' },
                        { min: 8, message: 'Password must be at least 8 characters' },
                      ]}
                    >
                      <Input.Password
                        prefix={<Lock size={19} className="lv-ic" />}
                        placeholder="Min. 8 characters"
                        autoComplete="new-password"
                        size="large"
                        className="lv-input"
                      />
                    </Form.Item>

                    <Form.Item
                      name="confirmPassword"
                      label="Confirm password"
                      dependencies={['password']}
                      rules={[
                        { required: true, message: 'Please confirm password' },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('Passwords do not match'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password
                        prefix={<Lock size={19} className="lv-ic" />}
                        placeholder="Re-enter password"
                        autoComplete="new-password"
                        size="large"
                        className="lv-input"
                      />
                    </Form.Item>
                  </div>

                  <div className="lv-secure">
                    <ShieldCheck size={16} />
                    <span>Your data is encrypted. We will send an OTP to your email to verify your account.</span>
                  </div>

                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    className="lv-submit"
                  >
                    <span>Send Verification Code</span>
                    {!loading && <ArrowRight size={20} />}
                  </Button>
                </Form>

                <div className="lv-register">
                  <p>
                    Already have an account? <Link to="/login">Sign in here</Link>
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="lv-trial" style={{ background: '#FCF8EF', borderColor: '#DEC07A', color: '#8C671D' }}>
                  <ShieldCheck size={14} className="text-[#B88A2E]" />
                  Email Verification Required
                </div>

                <h2 className="lv-h2">Verify your email address</h2>
                <p className="lv-sub" style={{ marginBottom: '16px' }}>
                  We have dispatched a 6-digit verification code to
                </p>

                {/* Email Chip with Edit Option */}
                <div className="lv-email-chip">
                  <div className="lv-email-chip-left">
                    <Mail size={16} className="text-[#8C671D]" />
                    <span className="lv-email-chip-text">{registeredEmail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackToDetails}
                    className="lv-email-chip-edit"
                  >
                    <Edit2 size={13} />
                    <span>Change</span>
                  </button>
                </div>

                {/* OTP Form */}
                <form onSubmit={handleVerifyOtp} className="lv-otp-form">
                  <label className="lv-otp-label">
                    Enter 6-Digit Verification Code
                  </label>

                  <div className="lv-otp-grid" onPaste={handleOtpPaste}>
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => (otpRefs.current[i] = el)}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        className={`lv-otp-box ${digit ? 'has-value' : ''}`}
                        autoFocus={i === 0}
                      />
                    ))}
                  </div>

                  <p className="lv-otp-hint">
                    Code expires in 10 minutes. Please check your Inbox and Spam/Junk folder.
                  </p>

                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={otpLoading}
                    block
                    className="lv-submit"
                  >
                    <span>Verify &amp; Register Account</span>
                    {!otpLoading && <ArrowRight size={20} />}
                  </Button>
                </form>

                {/* Resend Section */}
                <div className="lv-resend-box">
                  {resendCooldown > 0 ? (
                    <span className="lv-resend-countdown">
                      <RotateCw size={14} className="animate-spin text-[#8C671D]" />
                      Resend code in <strong>{resendCooldown}s</strong>
                    </span>
                  ) : (
                    <p className="lv-resend-text">
                      Didn't receive the code?{' '}
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resendLoading}
                        className="lv-resend-btn"
                      >
                        {resendLoading ? 'Sending...' : 'Resend Code'}
                      </button>
                    </p>
                  )}
                </div>

                <div className="lv-register">
                  <button
                    type="button"
                    onClick={handleBackToDetails}
                    className="lv-back-link"
                  >
                    <ArrowLeft size={15} />
                    <span>Back to Registration Details</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      {/* ============ STYLES ============ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

        .lv-page {
          --navy: #0A1020;
          --navy2: #121A30;
          --gold: #D4A94E;
          --gold-light: #F0D58A;
          --gold-dark: #A8812F;
          --cream: #F6F3EC;
          --line: #E6E1D4;
          --muted: #6A7186;
          --ink: #0F1730;

          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          padding: 0;
          display: flex;
          align-items: stretch;
          justify-content: center;
          background: #fff;
          font-family: 'Manrope', system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
          box-sizing: border-box;
        }
        .lv-page *, .lv-page *::before, .lv-page *::after { box-sizing: border-box; }

        .lv-card {
          width: 100%;
          max-width: none;
          min-height: 100vh;
          min-height: 100dvh;
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          background: #fff;
          border-radius: 0;
          overflow: hidden;
          box-shadow: none;
        }

        /* ---------- LEFT ---------- */
        .lv-brand {
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          padding: 48px clamp(32px, 4.5vw, 80px) 0;
          color: #fff;
          overflow: hidden;
          background: linear-gradient(160deg, var(--navy2), var(--navy));
        }
        .lv-glow {
          position: absolute;
          inset: 0;
          z-index: -2;
          background:
            radial-gradient(520px 420px at 50% 62%, rgba(212,169,78,.16), transparent 70%),
            radial-gradient(900px 500px at 85% -10%, #1F2A4D 0%, transparent 60%);
        }
        .lv-grid {
          position: absolute;
          inset: 0;
          z-index: -2;
          opacity: .5;
          background-image: radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px);
          background-size: 26px 26px;
          -webkit-mask-image: radial-gradient(circle at 50% 60%, #000 20%, transparent 75%);
          mask-image: radial-gradient(circle at 50% 60%, #000 20%, transparent 75%);
        }
        .lv-logo { display: block; width: 210px; max-width: 100%; height: auto; }
        .lv-logo-link { display: inline-flex; text-decoration: none; }

        .lv-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .lv-re-badge {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 8px 14px;
          border-radius: 99px;
          background: rgba(212,169,78,.12);
          border: 1px solid rgba(212,169,78,.4);
          color: var(--gold-light);
          font-size: 12.5px; font-weight: 800;
          white-space: nowrap;
        }
        .lv-auto {
          list-style: none; padding: 0; margin: 20px 0 0;
          display: flex; flex-wrap: wrap; gap: 10px;
        }
        .lv-auto li {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 14px;
          border-radius: 99px;
          background: rgba(255,255,255,.06);
          border: 1px solid rgba(255,255,255,.12);
          font-size: 13px; font-weight: 700;
        }
        .lv-auto svg { color: var(--gold); }
        .lv-title {
          margin: 36px 0 0;
          max-width: 11em;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 800;
          font-size: clamp(38px, 4vw, 64px);
          line-height: 1.02;
          letter-spacing: -0.035em;
          color: #fff;
        }
        .lv-title em {
          font-style: normal;
          background: linear-gradient(90deg, var(--gold-light), var(--gold));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .lv-skyline {
          position: absolute;
          left: 0; right: 0; bottom: 0;
          width: 100%;
          height: 150px;
          z-index: -1;
          pointer-events: none;
        }

        /* orbit stage */
        .lv-stage {
          position: relative;
          flex: 1;
          min-height: 430px;
          display: grid;
          place-items: center;
          padding: 24px 0 48px;
        }
        .lv-orbit { position: relative; width: 340px; height: 340px; }
        .lv-ring {
          position: absolute;
          border-radius: 50%;
          border: 1px dashed rgba(212,169,78,.35);
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
        }
        .lv-ring-1 { width: 340px; height: 340px; }
        .lv-ring-2 { width: 244px; height: 244px; border-style: solid; border-color: rgba(212,169,78,.22); }
        .lv-ring-3 { width: 170px; height: 170px; border-color: rgba(212,169,78,.45); }

        .lv-arm {
          position: absolute;
          top: 50%; left: 50%;
          border-radius: 50%;
          animation: lvSpin var(--dur) linear infinite;
          animation-delay: var(--delay);
          margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
          width: var(--size); height: var(--size);
        }
        .lv-node {
          position: absolute;
          top: -19px; left: 50%;
          margin-left: -19px;
          width: 38px; height: 38px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 50%;
          background: linear-gradient(135deg, #F7E2A0, #D4A94E);
          color: #1A1405;
          font-weight: 800;
          font-size: 15px;
          box-shadow: 0 8px 20px -6px rgba(212,169,78,.7);
          animation: lvSpin var(--dur) linear infinite reverse;
          animation-delay: var(--delay);
        }
        @keyframes lvSpin { to { transform: rotate(360deg); } }

        .lv-core {
          position: absolute;
          top: 50%; left: 50%;
          width: 92px; height: 92px;
          margin: -46px 0 0 -46px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 50%;
          background: #0866FF;
          color: #fff;
          box-shadow: 0 0 0 10px rgba(8,102,255,.18), 0 0 0 22px rgba(8,102,255,.08), 0 18px 40px -8px rgba(8,102,255,.8);
          animation: lvBeat 3s ease-in-out infinite;
        }
        @keyframes lvBeat { 50% { transform: scale(1.06); } }

        /* 60-day stamp */
        .lv-stamp {
          position: absolute;
          right: -6px; top: 8px;
          width: 158px; height: 158px;
          filter: drop-shadow(0 14px 26px rgba(212,169,78,.35));
        }
        .lv-stamp-ring { transform-origin: 75px 75px; animation: lvSpin 16s linear infinite; }

        /* ---------- RIGHT ---------- */
        .lv-form-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px clamp(28px, 5vw, 80px);
          background:
            radial-gradient(circle at 100% 0%, rgba(212,169,78,.08), transparent 40%),
            #fff;
        }
        .lv-form-wrap { width: 100%; max-width: 500px; }
        .lv-mobile-brand { display: none; }

        .lv-trial {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 16px;
          padding: 7px 12px;
          border-radius: 99px;
          background: #FCF8EF;
          border: 1px solid #E3C985;
          color: var(--gold-dark);
          font-size: 13px;
          font-weight: 700;
        }
        .lv-h2 {
          margin: 0;
          color: var(--ink);
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 800;
          font-size: clamp(30px, 3vw, 38px);
          line-height: 1.05;
          letter-spacing: -0.03em;
        }
        .lv-sub { margin: 12px 0 26px; color: var(--muted); font-size: 15px; line-height: 1.55; }

        .lv-form .ant-form-item { margin-bottom: 18px; }
        .lv-form .ant-form-item-label { width: 100%; padding-bottom: 8px; }
        .lv-form .ant-form-item-label > label {
          width: 100%;
          height: auto;
          color: var(--ink);
          font-size: 13.5px;
          font-weight: 700;
        }
        .lv-form .ant-input-affix-wrapper,
        .lv-form .ant-input {
          min-height: 54px;
          padding: 0 16px;
          border: 1.5px solid var(--line);
          border-radius: 14px;
          background: #FBFAF6;
          box-shadow: none;
          transition: border-color .2s, box-shadow .2s, background .2s;
        }
        .lv-form .ant-input-affix-wrapper .ant-input {
          min-height: 0;
          padding: 0;
          border: 0;
          background: transparent;
        }
        .lv-form .ant-input-affix-wrapper:hover,
        .lv-form .ant-input:hover { border-color: var(--gold); }
        .lv-form .ant-input-affix-wrapper-focused,
        .lv-form .ant-input:focus {
          border-color: var(--gold) !important;
          background: #fff !important;
          box-shadow: 0 0 0 4px rgba(212,169,78,.22) !important;
        }
        .lv-form .ant-input { font-size: 16px; color: var(--ink); }
        .lv-form .ant-input::placeholder { color: #9AA1B2; }
        .lv-ic { color: var(--gold-dark); margin-right: 4px; }

        .lv-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        .lv-secure {
          display: flex;
          align-items: center;
          gap: 7px;
          margin: 2px 0 20px;
          color: var(--muted);
          font-size: 12.5px;
          font-weight: 600;
          line-height: 1.4;
        }
        .lv-secure svg { color: var(--gold-dark); flex-shrink: 0; }

        .lv-submit {
          height: 58px !important;
          display: flex !important;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border: 0 !important;
          border-radius: 14px !important;
          background: linear-gradient(135deg, #F0D58A, #D4A94E 60%, #C39A3E) !important;
          color: #1A1405 !important;
          font-size: 15px !important;
          font-weight: 800 !important;
          box-shadow: 0 14px 28px -12px rgba(168,129,47,.7);
          transition: transform .15s, box-shadow .15s !important;
        }
        .lv-submit:hover {
          transform: translateY(-2px);
          color: #1A1405 !important;
          box-shadow: 0 18px 32px -12px rgba(168,129,47,.8);
        }
        .lv-submit:active { transform: none; }

        /* Email Chip */
        .lv-email-chip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          background: #FCF8EF;
          border: 1px solid #E8E2D5;
          border-radius: 12px;
          margin-bottom: 22px;
        }
        .lv-email-chip-left {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .lv-email-chip-text {
          font-size: 14px;
          font-weight: 700;
          color: var(--ink);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .lv-email-chip-edit {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: none;
          border: none;
          color: var(--gold-dark);
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 6px;
          transition: background .15s;
        }
        .lv-email-chip-edit:hover {
          background: rgba(212,169,78,.15);
          text-decoration: underline;
        }

        /* OTP Form & Boxes */
        .lv-otp-form { margin-top: 8px; }
        .lv-otp-label {
          display: block;
          font-size: 13.5px;
          font-weight: 700;
          color: var(--ink);
          margin-bottom: 12px;
        }
        .lv-otp-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 10px;
          margin-bottom: 16px;
        }
        .lv-otp-box {
          width: 100%;
          height: 60px;
          border: 1.5px solid var(--line);
          border-radius: 14px;
          background: #FBFAF6;
          font-family: 'Bricolage Grotesque', monospace, sans-serif;
          font-size: 24px;
          font-weight: 800;
          text-align: center;
          color: var(--ink);
          outline: none;
          transition: all .2s;
        }
        .lv-otp-box:hover {
          border-color: var(--gold);
        }
        .lv-otp-box:focus {
          border-color: var(--gold);
          background: #fff;
          box-shadow: 0 0 0 4px rgba(212,169,78,.22);
        }
        .lv-otp-box.has-value {
          border-color: var(--gold-dark);
          background: #fff;
        }
        .lv-otp-hint {
          font-size: 12.5px;
          color: var(--muted);
          margin: 0 0 22px;
          line-height: 1.5;
        }

        /* Resend Section */
        .lv-resend-box {
          margin-top: 18px;
          text-align: center;
        }
        .lv-resend-countdown {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: var(--muted);
          background: #F8F8F6;
          padding: 6px 14px;
          border-radius: 99px;
          border: 1px solid var(--line);
        }
        .lv-resend-countdown strong {
          color: var(--gold-dark);
        }
        .lv-resend-text {
          margin: 0;
          font-size: 13.5px;
          color: var(--muted);
        }
        .lv-resend-btn {
          background: none;
          border: none;
          color: var(--gold-dark);
          font-weight: 700;
          font-size: 13.5px;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
        }
        .lv-resend-btn:hover {
          color: var(--ink);
        }
        .lv-back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: var(--muted);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 8px;
          transition: color .15s;
        }
        .lv-back-link:hover {
          color: var(--gold-dark);
        }

        .lv-register {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid var(--line);
          text-align: center;
        }
        .lv-register p { margin: 0; color: var(--muted); font-size: 14px; }
        .lv-register a { color: var(--gold-dark); font-weight: 700; text-decoration: none; }
        .lv-register a:hover { text-decoration: underline; }

        /* ---------- RESPONSIVE ---------- */
        @media (max-width: 1100px) {
          .lv-brand { padding: 36px 32px 0; }
          .lv-stamp { width: 128px; height: 128px; right: -14px; }
          .lv-re-badge { display: none; }
          .lv-logo { width: 185px; }
        }
        @media (max-width: 900px) {
          .lv-card { grid-template-columns: 1fr; }
          .lv-brand { display: none; }
          .lv-form-panel { padding: 36px clamp(22px, 8vw, 80px) 34px; }
          .lv-form-wrap { max-width: 560px; }
          .lv-mobile-brand { display: block; margin-bottom: 24px; }
          .lv-mobile-brand img { width: 170px; max-width: 100%; height: auto; }
        }
        @media (max-width: 560px) {
          .lv-form-panel { padding: 28px 20px; }
          .lv-h2 { font-size: 28px; }
          .lv-two { grid-template-columns: 1fr; gap: 0; }
          .lv-submit { font-size: 14px !important; }
          .lv-otp-grid { gap: 6px; }
          .lv-otp-box { height: 50px; font-size: 20px; border-radius: 10px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lv-arm, .lv-node, .lv-stamp-ring, .lv-core { animation: none; }
          .lv-submit:hover { transform: none; }
        }
      `}</style>
    </div>
  );
};

export default Register;
