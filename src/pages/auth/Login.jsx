// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Form, Input, Button, message, Modal } from 'antd';
// import { Lock, Mail, Building2, KeyRound, ArrowRight, ShieldCheck } from 'lucide-react';
// import { useAuth } from '../../context/AuthContext';
// import api from '../../services/api';

// export const Login = () => {
//   const { login } = useAuth();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [resetModalVisible, setResetModalVisible] = useState(false);
//   const [resetStep, setResetStep] = useState(1); // 1: Email, 2: OTP & New Password
//   const [resetEmail, setResetEmail] = useState('');
//   const [resetLoading, setResetLoading] = useState(false);

//   const [form] = Form.useForm();
//   const [resetForm] = Form.useForm();

//   const handleSubmit = async (values) => {
//     setLoading(true);
//     try {
//       await login(values.email, values.password);
//       message.success('Sign in successful');
//       navigate('/dashboard');
//     } catch (err) {
//       message.error(err.response?.data?.message || err.message || 'Authentication failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Demo account quick filler
//   const fillDemoAccount = (role) => {
//     const creds = {
//       owner: { email: 'owner@estateflow.com', password: 'Password@123' },
//       admin: { email: 'admin@estateflow.com', password: 'Password@123' },
//       hr: { email: 'hr@estateflow.com', password: 'Password@123' },
//       employee: { email: 'agent@estateflow.com', password: 'Password@123' },
//     };
//     if (creds[role]) {
//       form.setFieldsValue(creds[role]);
//     }
//   };

//   // Step 1: Request OTP for password reset
//   const handleRequestOtp = async (values) => {
//     setResetLoading(true);
//     try {
//       const res = await api.post('/auth/request-otp', { email: values.email });
//       message.success(res.data.message || 'Verification code sent to your email.');
//       setResetEmail(values.email);
//       setResetStep(2);
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Failed to send OTP code.');
//     } finally {
//       setResetLoading(false);
//     }
//   };

//   // Step 2: Set New Password with OTP
//   const handleResetPassword = async (values) => {
//     setResetLoading(true);
//     try {
//       await api.post('/auth/reset-password', {
//         email: resetEmail,
//         otp: values.otp,
//         newPassword: values.newPassword,
//       });
//       message.success('Password successfully reset! You can now log in.');
//       setResetModalVisible(false);
//       setResetStep(1);
//       form.setFieldsValue({ email: resetEmail, password: values.newPassword });
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Password reset failed');
//     } finally {
//       setResetLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#F8F8F6] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8 selection:bg-[#F5EBD3]">
//       <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
//         {/* Luxury Gold Emblem */}
//         <div className="mx-auto w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#B88A2E] flex items-center justify-center text-white shadow-gold-md mb-3">
//           <Building2 className="w-7 h-7 sm:w-8 sm:h-8" />
//         </div>
//         <h1 className="text-2xl sm:text-3xl font-extrabold text-[#262626] tracking-tight m-0">
//           ESTATEFLOW
//         </h1>
//         <p className="mt-1 text-[11px] sm:text-xs uppercase tracking-widest text-[#8C671D] font-bold">
//           Enterprise Real Estate Management
//         </p>
//       </div>

//       <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-md">
//         <div className="bg-white py-6 sm:py-8 px-4 sm:px-10 shadow-card rounded-xl border border-[#E8E2D5]">
//           <h2 className="text-base sm:text-lg font-bold text-[#262626] mb-5 text-center m-0">
//             Sign In to Your Workspace
//           </h2>

//           <Form
//             form={form}
//             layout="vertical"
//             onFinish={handleSubmit}
//             className="space-y-1"
//           >
//             <Form.Item
//               name="email"
//               label={<span className="text-xs font-semibold text-[#262626]">Official Email</span>}
//               rules={[
//                 { required: true, message: 'Please enter your email' },
//                 { type: 'email', message: 'Please enter a valid email address' },
//               ]}
//             >
//               <Input
//                 prefix={<Mail size={16} className="text-[#8C671D] mr-1" />}
//                 placeholder="name@estateflow.com"
//                 className="h-10 rounded-md"
//               />
//             </Form.Item>

//             <Form.Item
//               name="password"
//               label={
//                 <div className="w-full flex justify-between items-center">
//                   <span className="text-xs font-semibold text-[#262626]">Password</span>
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setResetStep(1);
//                       setResetModalVisible(true);
//                     }}
//                     className="text-xs text-[#B88A2E] hover:underline font-semibold"
//                   >
//                     Forgot password?
//                   </button>
//                 </div>
//               }
//               rules={[{ required: true, message: 'Please enter your password' }]}
//             >
//               <Input.Password
//                 prefix={<Lock size={16} className="text-[#8C671D] mr-1" />}
//                 placeholder="••••••••"
//                 className="h-10 rounded-md"
//               />
//             </Form.Item>

//             <Button
//               type="primary"
//               htmlType="submit"
//               loading={loading}
//               className="w-full h-11 text-xs sm:text-sm font-bold tracking-wide rounded-md mt-2"
//             >
//               Sign In
//             </Button>
//           </Form>

//           {/* Quick Demo Role Switcher for Convenience */}
//           {/* <div className="mt-6 pt-5 border-t border-[#F5EBD3]">
//             <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#737373] text-center mb-2">
//               Instant Demo Credentials:
//             </p>
//             <div className="grid grid-cols-2 gap-2">
//               <button
//                 type="button"
//                 onClick={() => fillDemoAccount('owner')}
//                 className="px-2 py-1.5 rounded text-[11px] sm:text-xs font-semibold bg-[#FCF8EF] text-[#8C671D] border border-[#DEC07A] hover:bg-[#F5EBD3] transition-colors truncate"
//               >
//                 Owner
//               </button>
//               <button
//                 type="button"
//                 onClick={() => fillDemoAccount('admin')}
//                 className="px-2 py-1.5 rounded text-[11px] sm:text-xs font-semibold bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors truncate"
//               >
//                 Admin
//               </button>
//               <button
//                 type="button"
//                 onClick={() => fillDemoAccount('hr')}
//                 className="px-2 py-1.5 rounded text-[11px] sm:text-xs font-semibold bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors truncate"
//               >
//                 HR
//               </button>
//               <button
//                 type="button"
//                 onClick={() => fillDemoAccount('employee')}
//                 className="px-2 py-1.5 rounded text-[11px] sm:text-xs font-semibold bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors truncate"
//               >
//                 Employee
//               </button>
//             </div>
//           </div> */}

//           <div className="mt-4 pt-4 border-t border-[#F5EBD3] text-center">
//             <p className="text-xs text-[#737373] m-0">
//               Don't have an account yet?{' '}
//               <a href="/register" className="font-bold text-[#8C671D] hover:underline">
//                 Register your Real Estate Business
//               </a>
//             </p>
//           </div>
//         </div>

//         {/* Footer info */}
//         {/* <p className="text-center text-xs text-[#737373] mt-5">
//           Need a fresh instance setup?{' '}
//           <a href="/setup" className="font-semibold text-[#8C671D] hover:underline">
//             First-time Bootstrap Wizard
//           </a>
//         </p> */}
//       </div>

//       {/* Forgot Password Modal with OTP Verification */}
//       <Modal
//         title={
//           <div className="flex items-center gap-2 text-[#8C671D]">
//             <KeyRound size={20} />
//             <span className="font-bold text-sm sm:text-base">Reset Password via Email OTP</span>
//           </div>
//         }
//         open={resetModalVisible}
//         onCancel={() => setResetModalVisible(false)}
//         footer={null}
//         width="95%"
//         style={{ maxWidth: 480 }}
//         destroyOnClose
//       >
//         {resetStep === 1 ? (
//           <Form layout="vertical" onFinish={handleRequestOtp} className="mt-3">
//             <p className="text-xs text-[#737373] mb-4">
//               Enter your registered official email address. We will send a secure 6-digit OTP verification code valid for 5 minutes.
//             </p>
//             <Form.Item
//               name="email"
//               label={<span className="text-xs font-semibold">Registered Email Address</span>}
//               rules={[
//                 { required: true, message: 'Please enter your email' },
//                 { type: 'email', message: 'Enter a valid email' },
//               ]}
//             >
//               <Input placeholder="name@estateflow.com" className="h-10" />
//             </Form.Item>
//             <Button
//               type="primary"
//               htmlType="submit"
//               loading={resetLoading}
//               className="w-full h-10 mt-2 font-bold"
//             >
//               Send Verification Code
//             </Button>
//           </Form>
//         ) : (
//           <Form layout="vertical" onFinish={handleResetPassword} className="mt-3">
//             <p className="text-xs text-[#737373] mb-3">
//               Verification code sent to <strong>{resetEmail}</strong>. Please enter the OTP code and set your new password.
//             </p>
//             <Form.Item
//               name="otp"
//               label={<span className="text-xs font-semibold">6-Digit Verification Code</span>}
//               rules={[{ required: true, message: 'Please enter the 6-digit OTP code' }]}
//             >
//               <Input
//                 placeholder="123456"
//                 maxLength={6}
//                 className="h-11 tracking-widest text-center text-lg font-bold"
//               />
//             </Form.Item>

//             <Form.Item
//               name="newPassword"
//               label={<span className="text-xs font-semibold">New Password</span>}
//               rules={[
//                 { required: true, message: 'Please enter new password' },
//                 { min: 8, message: 'Password must be at least 8 characters long' },
//               ]}
//             >
//               <Input.Password placeholder="Min 8 characters" className="h-10" />
//             </Form.Item>

//             <Button
//               type="primary"
//               htmlType="submit"
//               loading={resetLoading}
//               className="w-full h-10 mt-2 font-bold"
//             >
//               Set New Password
//             </Button>
//           </Form>
//         )}
//       </Modal>
//     </div>
//   );
// };






// import React, { useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { Form, Input, Button, message, Modal } from 'antd';
// import {
//   Lock,
//   Mail,
//   KeyRound,
//   ArrowRight,
//   ShieldCheck,
//   CheckCircle2,
//   Sparkles,
//   Building2,
//   Headset,
//   X
// } from 'lucide-react';

// import { useAuth } from '../../context/AuthContext';
// import api from '../../services/api';

// export const Login = () => {
//   const { login } = useAuth();
//   const navigate = useNavigate();

//   const [loading, setLoading] = useState(false);
//   const [resetModalVisible, setResetModalVisible] = useState(false);
//   const [resetStep, setResetStep] = useState(1);
//   const [resetEmail, setResetEmail] = useState('');
//   const [resetLoading, setResetLoading] = useState(false);

//   const [form] = Form.useForm();
//   const [resetForm] = Form.useForm();

//   // LOGIN
//   const handleSubmit = async (values) => {
//     setLoading(true);

//     try {
//       await login(values.email, values.password);

//       message.success('Welcome back! Sign in successful.');
//       navigate('/dashboard');

//     } catch (err) {
//       message.error(
//         err.response?.data?.message ||
//         err.message ||
//         'Authentication failed'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // OPEN FORGOT PASSWORD
//   const openResetModal = () => {
//     setResetStep(1);
//     setResetEmail('');
//     resetForm.resetFields();
//     setResetModalVisible(true);
//   };

//   // CLOSE FORGOT PASSWORD
//   const closeResetModal = () => {
//     setResetModalVisible(false);
//     setResetStep(1);
//     setResetEmail('');
//     resetForm.resetFields();
//   };

//   // REQUEST OTP
//   const handleRequestOtp = async (values) => {
//     setResetLoading(true);

//     try {
//       const res = await api.post('/auth/request-otp', {
//         email: values.email
//       });

//       message.success(
//         res.data.message ||
//         'Verification code sent to your email.'
//       );

//       setResetEmail(values.email);
//       setResetStep(2);

//     } catch (err) {
//       message.error(
//         err.response?.data?.message ||
//         'Failed to send OTP code.'
//       );
//     } finally {
//       setResetLoading(false);
//     }
//   };

//   // RESET PASSWORD
//   const handleResetPassword = async (values) => {
//     setResetLoading(true);

//     try {
//       await api.post('/auth/reset-password', {
//         email: resetEmail,
//         otp: values.otp,
//         newPassword: values.newPassword
//       });

//       message.success(
//         'Password successfully reset! You can now log in.'
//       );

//       setResetModalVisible(false);
//       setResetStep(1);

//       form.setFieldsValue({
//         email: resetEmail,
//         password: values.newPassword
//       });

//       resetForm.resetFields();

//     } catch (err) {
//       message.error(
//         err.response?.data?.message ||
//         'Password reset failed'
//       );
//     } finally {
//       setResetLoading(false);
//     }
//   };

//   return (
//     <div className="levora-login-page">

//       {/* MAIN AUTHENTICATION CARD */}
//       <main className="levora-login-card">

//         {/* =====================================
//             LEFT BRANDING PANEL
//         ====================================== */}

//         <section className="levora-brand-panel">

//           {/* Decorative Circles */}
//           <div className="levora-circle levora-circle-one" />
//           <div className="levora-circle levora-circle-two" />
//           <div className="levora-circle levora-circle-three" />

//           {/* Background Pattern */}
//           <div className="levora-pattern" />

//           {/* BRAND LOGO */}
//           <div className="levora-brand-header">

//             <Link to="/login" className="levora-logo-link">
//               <img
//                 src="/levoralead-logo.png"
//                 alt="LevoraLead"
//                 className="levora-logo"
//               />
//             </Link>

//           </div>

//           {/* MAIN BRAND CONTENT */}
//           <div className="levora-brand-content">

//             {/* Brand Badge */}
//             <div className="levora-brand-badge">
//               <Sparkles size={16} />

//               <span>
//                 YOUR BUSINESS. ONE PLATFORM.
//               </span>
//             </div>

//             {/* Main Heading */}
//             <h1 className="levora-brand-heading">
//               Manage Smarter.
//               <span>Grow Faster.</span>
//             </h1>

//             {/* Description */}
//             <p className="levora-brand-description">
//               Take control of your real estate operations.
//               Manage enquiries, coordinate your team, track
//               every opportunity and grow your business from
//               one powerful workspace.
//             </p>

//             {/* FEATURES */}
//             <div className="levora-feature-list">

//               <div className="levora-feature-item">
//                 <div className="levora-feature-icon">
//                   <CheckCircle2 size={19} />
//                 </div>

//                 <span>
//                   Centralized lead and enquiry management
//                 </span>
//               </div>

//               <div className="levora-feature-item">
//                 <div className="levora-feature-icon">
//                   <CheckCircle2 size={19} />
//                 </div>

//                 <span>
//                   Complete business and team visibility
//                 </span>
//               </div>

//               <div className="levora-feature-item">
//                 <div className="levora-feature-icon">
//                   <CheckCircle2 size={19} />
//                 </div>

//                 <span>
//                   Smarter follow-ups and sales tracking
//                 </span>
//               </div>

//             </div>

//           </div>

//           {/* LEFT PANEL FOOTER */}
//           <div className="levora-brand-footer">

//             <div className="levora-security-info">

//               <div className="levora-security-icon">
//                 <ShieldCheck size={31} />
//               </div>

//               <div>
//                 <p className="levora-security-title">
//                   Secure Workspace
//                 </p>

//                 <p className="levora-security-description">
//                   Your business data matters.
//                 </p>
//               </div>

//             </div>

//             <div className="levora-footer-divider" />

//             <p className="levora-footer-text">
//               Built for modern real estate businesses
//             </p>

//           </div>

//         </section>


//         {/* =====================================
//             RIGHT LOGIN PANEL
//         ====================================== */}

//         <section className="levora-form-panel">

//           <div className="levora-form-container">

//             {/* Mobile Logo */}
//             <div className="levora-mobile-brand">

//               <img
//                 src="/levoralead-logo.png"
//                 alt="LevoraLead"
//               />

//             </div>

//             {/* Heading */}
//             <div className="levora-form-heading">

//               <div className="levora-heading-line" />

//               <p className="levora-welcome-label">
//                 WELCOME BACK
//               </p>

//               <h2>
//                 Sign in to your
//                 <span> workspace.</span>
//               </h2>

//               <p className="levora-form-subtitle">
//                 Enter your credentials to access your
//                 business dashboard.
//               </p>

//             </div>


//             {/* LOGIN FORM */}
//             <Form
//               form={form}
//               layout="vertical"
//               onFinish={handleSubmit}
//               requiredMark={false}
//               className="levora-login-form"
//             >

//               {/* EMAIL */}
//               <Form.Item
//                 name="email"
//                 label="Official Email Address"
//                 rules={[
//                   {
//                     required: true,
//                     message: 'Please enter your email address'
//                   },
//                   {
//                     type: 'email',
//                     message: 'Please enter a valid email address'
//                   }
//                 ]}
//               >

//                 <Input
//                   prefix={
//                     <Mail
//                       size={19}
//                       className="levora-input-icon"
//                     />
//                   }
//                   placeholder="name@company.com"
//                   autoComplete="email"
//                   size="large"
//                   className="levora-input"
//                 />

//               </Form.Item>


//               {/* PASSWORD */}
//               <Form.Item
//                 name="password"
//                 label={
//                   <div className="levora-password-label">

//                     <span>
//                       Password
//                     </span>

//                     <button
//                       type="button"
//                       onClick={openResetModal}
//                       className="levora-forgot-link"
//                     >
//                       Forgot password?
//                     </button>

//                   </div>
//                 }
//                 rules={[
//                   {
//                     required: true,
//                     message: 'Please enter your password'
//                   }
//                 ]}
//               >

//                 <Input.Password
//                   prefix={
//                     <Lock
//                       size={19}
//                       className="levora-input-icon"
//                     />
//                   }
//                   placeholder="Enter your password"
//                   autoComplete="current-password"
//                   size="large"
//                   className="levora-input"
//                 />

//               </Form.Item>


//               {/* SECURITY MESSAGE */}
//               <div className="levora-protected-info">

//                 <ShieldCheck size={18} />

//                 <span>
//                   Protected access to your business workspace
//                 </span>

//               </div>


//               {/* SIGN IN BUTTON */}
//               <Button
//                 type="primary"
//                 htmlType="submit"
//                 loading={loading}
//                 block
//                 className="levora-submit-button"
//               >

//                 <span>
//                   Sign In to Workspace
//                 </span>

//                 {!loading && (
//                   <ArrowRight size={20} />
//                 )}

//               </Button>

//             </Form>


//             {/* REGISTER SECTION */}
//             <div className="levora-register-section">

//               <div className="levora-register-divider">
//                 <span />
//                 <p>New to the platform?</p>
//                 <span />
//               </div>

//               <Link
//                 to="/register"
//                 className="levora-register-link"
//               >
//                 Register Your Business
//                 <ArrowRight size={19} />
//               </Link>

//             </div>


//             {/* SUPPORT */}
//             <div className="levora-support-section">

//               <Headset size={16} />

//               <span>
//                 Need assistance? Contact your administrator.
//               </span>

//             </div>


//             {/* COPYRIGHT */}
//             <p className="levora-copyright">
//               © {new Date().getFullYear()} LevoraLead.
//               All rights reserved.
//             </p>

//           </div>

//         </section>

//       </main>


//       {/* =====================================
//           FORGOT PASSWORD MODAL
//       ====================================== */}

//       <Modal
//         open={resetModalVisible}
//         onCancel={closeResetModal}
//         footer={null}
//         centered
//         width={460}
//         destroyOnClose
//         closeIcon={
//           <X size={19} className="text-[#737D8D]" />
//         }
//         className="levora-reset-modal"
//         title={

//           <div className="levora-modal-heading">

//             <div className="levora-modal-icon">
//               <KeyRound size={21} />
//             </div>

//             <div>
//               <h3>
//                 Reset Your Password
//               </h3>

//               <p>
//                 Secure account recovery
//               </p>
//             </div>

//           </div>

//         }
//       >

//         {resetStep === 1 ? (

//           /* STEP 1 - EMAIL */

//           <Form
//             form={resetForm}
//             layout="vertical"
//             onFinish={handleRequestOtp}
//             requiredMark={false}
//             className="levora-reset-form"
//           >

//             <p className="levora-modal-description">
//               Enter your registered email address.
//               We will send a secure 6-digit OTP verification
//               code valid for 5 minutes.
//             </p>

//             <Form.Item
//               name="email"
//               label="Registered Email Address"
//               rules={[
//                 {
//                   required: true,
//                   message: 'Please enter your email'
//                 },
//                 {
//                   type: 'email',
//                   message: 'Enter a valid email address'
//                 }
//               ]}
//             >

//               <Input
//                 prefix={<Mail size={18} />}
//                 placeholder="name@company.com"
//                 size="large"
//                 className="levora-input"
//               />

//             </Form.Item>

//             <Button
//               type="primary"
//               htmlType="submit"
//               loading={resetLoading}
//               block
//               className="levora-modal-submit"
//             >
//               Send Verification Code
//               <ArrowRight size={18} />
//             </Button>

//           </Form>

//         ) : (

//           /* STEP 2 - OTP AND NEW PASSWORD */

//           <Form
//             form={resetForm}
//             layout="vertical"
//             onFinish={handleResetPassword}
//             requiredMark={false}
//             className="levora-reset-form"
//           >

//             <p className="levora-modal-description">
//               Verification code sent to{' '}
//               <strong>{resetEmail}</strong>.
//               Enter the OTP and create your new password.
//             </p>

//             <Form.Item
//               name="otp"
//               label="6-Digit Verification Code"
//               rules={[
//                 {
//                   required: true,
//                   message: 'Please enter the OTP'
//                 },
//                 {
//                   len: 6,
//                   message: 'OTP must contain exactly 6 digits'
//                 },
//                 {
//                   pattern: /^[0-9]{6}$/,
//                   message: 'OTP must contain only numbers'
//                 }
//               ]}
//             >

//               <Input
//                 placeholder="000000"
//                 maxLength={6}
//                 size="large"
//                 className="levora-input levora-otp-input"
//               />

//             </Form.Item>


//             <Form.Item
//               name="newPassword"
//               label="New Password"
//               rules={[
//                 {
//                   required: true,
//                   message: 'Please enter your new password'
//                 },
//                 {
//                   min: 8,
//                   message: 'Password must be at least 8 characters'
//                 }
//               ]}
//             >

//               <Input.Password
//                 placeholder="Enter your new password"
//                 size="large"
//                 className="levora-input"
//               />

//             </Form.Item>


//             <Button
//               type="primary"
//               htmlType="submit"
//               loading={resetLoading}
//               block
//               className="levora-modal-submit"
//             >
//               Update Password
//               <ArrowRight size={18} />
//             </Button>

//           </Form>

//         )}

//       </Modal>


//       {/* =====================================
//           RESPONSIVE DESIGN SYSTEM
//       ====================================== */}

//       <style>{`

//         /* GLOBAL */

//         .levora-login-page {
//           min-height: 100vh;
//           min-height: 100dvh;
//           width: 100%;
//           box-sizing: border-box;
//           padding: 24px;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           background: #F7F4EC;
//           overflow-x: hidden;
//           font-family: inherit;
//         }

//         .levora-login-page *,
//         .levora-login-page *::before,
//         .levora-login-page *::after {
//           box-sizing: border-box;
//         }


//         /* MAIN CARD */

//         .levora-login-card {
//           width: 100%;
//           max-width: 1540px;
//           min-height: 700px;
//           display: grid;
//           grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
//           background: #FFFFFF;
//           border: 1px solid #E8E0CF;
//           border-radius: 30px;
//           overflow: hidden;
//           box-shadow: 0 25px 80px rgba(17,24,39,0.13);
//         }


//         /* LEFT BRAND PANEL */

//         .levora-brand-panel {
//           position: relative;
//           isolation: isolate;
//           overflow: hidden;
//           min-width: 0;
//           padding: 54px 58px 32px;
//           display: flex;
//           flex-direction: column;
//           justify-content: space-between;
//           gap: 45px;
//           background: #111827;
//           color: #FFFFFF;
//         }

//         .levora-pattern {
//           position: absolute;
//           inset: 0;
//           z-index: -1;
//           opacity: 0.13;
//           background-image: radial-gradient(
//             #D9B45F 0.8px,
//             transparent 0.8px
//           );
//           background-size: 25px 25px;
//         }

//         .levora-circle {
//           position: absolute;
//           border-radius: 50%;
//           border: 1px solid rgba(217,180,95,0.19);
//           pointer-events: none;
//           z-index: -1;
//         }

//         .levora-circle-one {
//           width: 360px;
//           height: 360px;
//           top: -145px;
//           right: -100px;
//         }

//         .levora-circle-two {
//           width: 480px;
//           height: 480px;
//           top: -195px;
//           right: -150px;
//         }

//         .levora-circle-three {
//           width: 340px;
//           height: 340px;
//           bottom: -230px;
//           left: -150px;
//         }


//         /* LOGO */

//         .levora-brand-header {
//           position: relative;
//           z-index: 2;
//           display: flex;
//           align-items: center;
//           min-height: 75px;
//         }

//         .levora-logo-link {
//           display: inline-flex;
//           align-items: center;
//           max-width: 100%;
//           text-decoration: none;
//         }

//         .levora-logo {
//           display: block;
//           width: 230px;
//           max-width: 100%;
//           height: auto;
//           object-fit: contain;
//           object-position: left center;
//         }

//         .levora-mobile-brand {
//           display: none;
//         }


//         /* BRAND CONTENT */

//         .levora-brand-content {
//           position: relative;
//           z-index: 2;
//           width: 100%;
//           max-width: 590px;
//           margin: auto 0;
//           padding: 35px 0;
//         }

//         .levora-brand-badge {
//           width: fit-content;
//           max-width: 100%;
//           display: flex;
//           align-items: center;
//           gap: 11px;
//           padding: 11px 18px;
//           border: 1px solid rgba(217,180,95,0.35);
//           border-radius: 50px;
//           background: rgba(217,180,95,0.09);
//           color: #D9B45F;
//           font-size: 12px;
//           font-weight: 700;
//           letter-spacing: 0.7px;
//           margin-bottom: 34px;
//         }

//         .levora-brand-heading {
//           font-size: clamp(36px, 3.5vw, 60px);
//           line-height: 1.12;
//           font-weight: 850;
//           letter-spacing: -2px;
//           color: #FFFFFF;
//           margin: 0 0 26px;
//           overflow-wrap: anywhere;
//         }

//         .levora-brand-heading span {
//           display: block;
//           color: #D9B45F;
//           margin-top: 3px;
//         }

//         .levora-brand-description {
//           max-width: 520px;
//           font-size: 16px;
//           line-height: 1.85;
//           color: #D2D7E0;
//           margin: 0;
//         }


//         /* FEATURE LIST */

//         .levora-feature-list {
//           display: flex;
//           flex-direction: column;
//           gap: 19px;
//           margin-top: 40px;
//         }

//         .levora-feature-item {
//           display: flex;
//           align-items: center;
//           gap: 15px;
//           color: #F4F4F5;
//           font-size: 14px;
//           line-height: 1.6;
//         }

//         .levora-feature-icon {
//           width: 30px;
//           height: 30px;
//           min-width: 30px;
//           border-radius: 50%;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           color: #D9B45F;
//           background: rgba(217,180,95,0.13);
//         }


//         /* LEFT FOOTER */

//         .levora-brand-footer {
//           position: relative;
//           z-index: 2;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           flex-wrap: wrap;
//           gap: 20px;
//           padding-top: 25px;
//           border-top: 1px solid rgba(217,180,95,0.25);
//         }

//         .levora-security-info {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//         }

//         .levora-security-icon {
//           display: flex;
//           align-items: center;
//           color: #D9B45F;
//         }

//         .levora-security-title {
//           font-size: 13px;
//           font-weight: 700;
//           color: #FFFFFF;
//           margin: 0 0 5px;
//         }

//         .levora-security-description {
//           font-size: 11px;
//           color: #AEB7C6;
//           margin: 0;
//         }

//         .levora-footer-divider {
//           height: 40px;
//           width: 1px;
//           background: rgba(255,255,255,0.2);
//         }

//         .levora-footer-text {
//           font-size: 11px;
//           line-height: 1.6;
//           color: #B6BFCD;
//           margin: 0;
//         }


//         /* RIGHT FORM PANEL */

//         .levora-form-panel {
//           min-width: 0;
//           display: flex;
//           flex-direction: column;
//           justify-content: center;
//           align-items: center;
//           padding: 65px 55px;
//           background: #FDFCFA;
//         }

//         .levora-form-container {
//           width: 100%;
//           max-width: 470px;
//           margin: auto;
//         }


//         /* FORM HEADING */

//         .levora-form-heading {
//           margin-bottom: 43px;
//         }

//         .levora-heading-line {
//           width: 58px;
//           height: 5px;
//           border-radius: 20px;
//           background: #D9B45F;
//           margin-bottom: 26px;
//         }

//         .levora-welcome-label {
//           color: #92733C;
//           font-size: 12px;
//           font-weight: 800;
//           letter-spacing: 3px;
//           margin: 0 0 19px;
//         }

//         .levora-form-heading h2 {
//           font-size: clamp(30px, 3vw, 42px);
//           line-height: 1.2;
//           letter-spacing: -1.5px;
//           font-weight: 800;
//           color: #111827;
//           margin: 0;
//         }

//         .levora-form-heading h2 span {
//           display: block;
//         }

//         .levora-form-subtitle {
//           font-size: 14px;
//           line-height: 1.8;
//           color: #737D8D;
//           margin: 17px 0 0;
//         }


//         /* LOGIN FORM */

//         .levora-login-form {
//           width: 100%;
//         }

//         .levora-login-form .ant-form-item {
//           margin-bottom: 26px;
//         }

//         .levora-login-form .ant-form-item-label {
//           width: 100%;
//           padding-bottom: 9px;
//         }

//         .levora-login-form .ant-form-item-label > label {
//           width: 100%;
//           color: #111827;
//           font-size: 13px;
//           font-weight: 700;
//           height: auto;
//         }

//         .levora-login-form .ant-input-affix-wrapper,
//         .levora-reset-form .ant-input-affix-wrapper,
//         .levora-reset-form .ant-input {
//           min-height: 56px;
//           padding: 0 15px;
//           border: 1px solid #E8E0CF;
//           border-radius: 13px;
//           background: #FFFFFF;
//           box-shadow: none;
//           transition: all 0.25s ease;
//         }

//         .levora-login-form .ant-input-affix-wrapper:hover,
//         .levora-reset-form .ant-input-affix-wrapper:hover,
//         .levora-reset-form .ant-input:hover {
//           border-color: #D9B45F;
//         }

//         .levora-login-form .ant-input-affix-wrapper-focused,
//         .levora-reset-form .ant-input-affix-wrapper-focused,
//         .levora-reset-form .ant-input:focus {
//           border-color: #D9B45F !important;
//           box-shadow: 0 0 0 3px rgba(217,180,95,0.13) !important;
//         }

//         .levora-login-form .ant-input,
//         .levora-reset-form .ant-input {
//           font-size: 14px;
//           color: #111827;
//         }

//         .levora-login-form .ant-input::placeholder,
//         .levora-reset-form .ant-input::placeholder {
//           color: #A0A5AE;
//         }

//         .levora-input-icon {
//           color: #A48649;
//         }


//         /* PASSWORD LABEL */

//         .levora-password-label {
//           width: 100%;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 10px;
//         }

//         .levora-forgot-link {
//           border: none;
//           background: transparent;
//           color: #A87C29;
//           font-size: 12px;
//           font-weight: 700;
//           cursor: pointer;
//           white-space: nowrap;
//           padding: 0;
//           transition: color 0.2s ease;
//         }

//         .levora-forgot-link:hover {
//           color: #111827;
//           text-decoration: underline;
//         }


//         /* PROTECTED INFO */

//         .levora-protected-info {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           margin: 3px 0 27px;
//           color: #778294;
//           font-size: 12px;
//           line-height: 1.6;
//         }

//         .levora-protected-info svg {
//           color: #B88A2E;
//           flex-shrink: 0;
//         }


//         /* SIGN IN BUTTON */

//         .levora-submit-button {
//           height: 58px !important;
//           border: none !important;
//           border-radius: 13px !important;
//           background: #D9B45F !important;
//           color: #111827 !important;
//           font-size: 14px !important;
//           font-weight: 800 !important;
//           display: flex !important;
//           align-items: center;
//           justify-content: center;
//           gap: 13px;
//           box-shadow: 0 8px 22px rgba(217,180,95,0.23);
//           transition: all 0.25s ease !important;
//         }

//         .levora-submit-button:hover {
//           background: #C6A14D !important;
//           color: #111827 !important;
//           transform: translateY(-2px);
//           box-shadow: 0 12px 25px rgba(217,180,95,0.28);
//         }

//         .levora-submit-button:active {
//           transform: translateY(0);
//         }


//         /* REGISTER */

//         .levora-register-section {
//           margin-top: 43px;
//           padding-top: 27px;
//           border-top: 1px solid #EAE4D8;
//         }

//         .levora-register-divider {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//         }

//         .levora-register-divider span {
//           flex: 1;
//           height: 1px;
//           background: #E8E0CF;
//         }

//         .levora-register-divider p {
//           color: #737D8D;
//           font-size: 12px;
//           white-space: nowrap;
//           margin: 0;
//         }

//         .levora-register-link {
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           gap: 12px;
//           color: #A87C29;
//           font-size: 15px;
//           font-weight: 800;
//           text-decoration: none;
//           margin-top: 23px;
//           transition: all 0.2s ease;
//         }

//         .levora-register-link:hover {
//           color: #111827;
//           gap: 17px;
//         }


//         /* SUPPORT AND COPYRIGHT */

//         .levora-support-section {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           gap: 8px;
//           margin-top: 42px;
//           color: #858D9A;
//           font-size: 11px;
//           text-align: center;
//           line-height: 1.6;
//         }

//         .levora-support-section svg {
//           color: #A48649;
//           flex-shrink: 0;
//         }

//         .levora-copyright {
//           text-align: center;
//           font-size: 10px;
//           color: #A0A5AE;
//           margin: 17px 0 0;
//         }


//         /* RESET MODAL */

//         .levora-reset-modal .ant-modal-content {
//           padding: 27px;
//           border-radius: 21px;
//           background: #FFFFFF;
//           box-shadow: 0 20px 70px rgba(17,24,39,0.18);
//         }

//         .levora-reset-modal .ant-modal-header {
//           background: transparent;
//           margin-bottom: 12px;
//         }

//         .levora-modal-heading {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//         }

//         .levora-modal-icon {
//           width: 43px;
//           height: 43px;
//           border-radius: 12px;
//           background: #F7F4EC;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           color: #A48649;
//           flex-shrink: 0;
//         }

//         .levora-modal-heading h3 {
//           font-size: 16px;
//           font-weight: 800;
//           color: #111827;
//           margin: 0;
//         }

//         .levora-modal-heading p {
//           font-size: 11px;
//           color: #858D9A;
//           margin: 4px 0 0;
//           font-weight: 400;
//         }

//         .levora-modal-description {
//           font-size: 13px;
//           line-height: 1.8;
//           color: #737D8D;
//           margin-bottom: 23px;
//         }

//         .levora-modal-description strong {
//           color: #111827;
//           overflow-wrap: anywhere;
//         }

//         .levora-reset-form .ant-form-item-label > label {
//           font-size: 13px;
//           font-weight: 700;
//           color: #111827;
//         }

//         .levora-reset-form .ant-form-item {
//           margin-bottom: 21px;
//         }

//         .levora-otp-input input {
//           text-align: center;
//           letter-spacing: 7px;
//           font-weight: 800;
//         }

//         .levora-modal-submit {
//           height: 50px !important;
//           display: flex !important;
//           align-items: center;
//           justify-content: center;
//           gap: 10px;
//           border: none !important;
//           border-radius: 11px !important;
//           background: #D9B45F !important;
//           color: #111827 !important;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .levora-modal-submit:hover {
//           background: #C6A14D !important;
//           color: #111827 !important;
//         }


//         /* =====================================
//            LAPTOP RESPONSIVENESS
//         ====================================== */

//         @media (max-width: 1200px) {

//           .levora-login-page {
//             padding: 20px;
//           }

//           .levora-brand-panel {
//             padding: 42px 36px 27px;
//           }

//           .levora-form-panel {
//             padding: 45px 35px;
//           }

//           .levora-logo {
//             width: 205px;
//           }

//           .levora-brand-heading {
//             font-size: clamp(34px, 4vw, 48px);
//           }

//           .levora-brand-description {
//             font-size: 14px;
//           }

//           .levora-feature-item {
//             font-size: 13px;
//           }

//           .levora-brand-footer {
//             gap: 12px;
//           }

//         }


//         /* =====================================
//            TABLET AND MOBILE
//         ====================================== */

//         @media (max-width: 900px) {

//           .levora-login-page {
//             align-items: flex-start;
//             padding: 18px;
//           }

//           .levora-login-card {
//             grid-template-columns: minmax(0, 1fr);
//             max-width: 620px;
//             min-height: auto;
//             border-radius: 24px;
//           }

//           .levora-brand-panel {
//             min-height: auto;
//             padding: 32px 35px;
//             gap: 25px;
//           }

//           .levora-brand-content {
//             padding: 12px 0;
//             margin: 0;
//           }

//           .levora-brand-heading {
//             font-size: clamp(38px, 7vw, 49px);
//           }

//           .levora-brand-description {
//             max-width: 100%;
//           }

//           .levora-feature-list {
//             margin-top: 27px;
//             gap: 14px;
//           }

//           .levora-brand-footer {
//             padding-top: 20px;
//           }

//           .levora-form-panel {
//             padding: 42px 35px;
//           }

//           .levora-form-container {
//             max-width: 490px;
//           }

//           .levora-mobile-brand {
//             display: none;
//           }

//         }


//         /* =====================================
//            SMALL MOBILE
//         ====================================== */

//         @media (max-width: 600px) {

//           .levora-login-page {
//             padding: 12px;
//             align-items: flex-start;
//           }

//           .levora-login-card {
//             border-radius: 19px;
//             min-height: auto;
//           }

//           .levora-brand-panel {
//             padding: 24px 22px;
//             gap: 23px;
//           }

//           .levora-brand-header {
//             min-height: 50px;
//           }

//           .levora-logo {
//             width: 185px;
//           }

//           .levora-brand-badge {
//             padding: 9px 12px;
//             font-size: 9px;
//             margin-bottom: 23px;
//             gap: 8px;
//           }

//           .levora-brand-heading {
//             font-size: clamp(34px, 9vw, 43px);
//             letter-spacing: -1.4px;
//             margin-bottom: 18px;
//           }

//           .levora-brand-description {
//             font-size: 13px;
//             line-height: 1.8;
//           }

//           .levora-feature-list {
//             gap: 13px;
//             margin-top: 23px;
//           }

//           .levora-feature-item {
//             font-size: 12px;
//             gap: 11px;
//           }

//           .levora-feature-icon {
//             width: 26px;
//             height: 26px;
//             min-width: 26px;
//           }

//           .levora-feature-icon svg {
//             width: 16px;
//             height: 16px;
//           }

//           .levora-brand-footer {
//             padding-top: 18px;
//             gap: 13px;
//           }

//           .levora-security-icon svg {
//             width: 26px;
//           }

//           .levora-footer-divider {
//             display: none;
//           }

//           .levora-footer-text {
//             width: 100%;
//             font-size: 10px;
//           }

//           .levora-form-panel {
//             padding: 35px 22px 29px;
//           }

//           .levora-form-heading {
//             margin-bottom: 30px;
//           }

//           .levora-heading-line {
//             margin-bottom: 20px;
//           }

//           .levora-welcome-label {
//             font-size: 10px;
//             margin-bottom: 14px;
//           }

//           .levora-form-heading h2 {
//             font-size: 31px;
//             letter-spacing: -1px;
//           }

//           .levora-form-subtitle {
//             font-size: 12px;
//             line-height: 1.8;
//           }

//           .levora-login-form .ant-form-item {
//             margin-bottom: 21px;
//           }

//           .levora-login-form .ant-input-affix-wrapper {
//             min-height: 53px;
//           }

//           .levora-password-label {
//             gap: 7px;
//           }

//           .levora-password-label > span {
//             font-size: 12px;
//           }

//           .levora-forgot-link {
//             font-size: 11px;
//           }

//           .levora-protected-info {
//             font-size: 10px;
//             margin-bottom: 23px;
//           }

//           .levora-submit-button {
//             height: 54px !important;
//             font-size: 13px !important;
//           }

//           .levora-register-section {
//             margin-top: 32px;
//             padding-top: 23px;
//           }

//           .levora-register-link {
//             font-size: 13px;
//             margin-top: 19px;
//           }

//           .levora-support-section {
//             margin-top: 30px;
//             font-size: 10px;
//           }

//           .levora-copyright {
//             margin-top: 14px;
//           }

//         }


//         /* =====================================
//            EXTRA SMALL DEVICES
//         ====================================== */

//         @media (max-width: 360px) {

//           .levora-brand-panel {
//             padding: 21px 17px;
//           }

//           .levora-form-panel {
//             padding: 30px 17px 25px;
//           }

//           .levora-logo {
//             width: 165px;
//           }

//           .levora-brand-heading {
//             font-size: 32px;
//           }

//           .levora-form-heading h2 {
//             font-size: 28px;
//           }

//           .levora-password-label {
//             flex-wrap: wrap;
//           }

//         }


//         /* SHORT HEIGHT SCREENS */

//         @media (min-width: 901px) and (max-height: 760px) {

//           .levora-login-page {
//             align-items: flex-start;
//           }

//           .levora-login-card {
//             min-height: auto;
//           }

//           .levora-brand-panel {
//             padding-top: 32px;
//             padding-bottom: 25px;
//           }

//           .levora-brand-content {
//             padding: 25px 0;
//           }

//           .levora-brand-heading {
//             font-size: 42px;
//           }

//           .levora-brand-description {
//             font-size: 13px;
//           }

//           .levora-feature-list {
//             margin-top: 22px;
//             gap: 12px;
//           }

//           .levora-form-panel {
//             padding-top: 35px;
//             padding-bottom: 35px;
//           }

//           .levora-form-heading {
//             margin-bottom: 27px;
//           }

//           .levora-support-section {
//             margin-top: 25px;
//           }

//         }

//       `}</style>

//     </div>
//   );
// };

// export default Login;


/////////////////////////////  22-11-2026 Changes //////////////////////////////////





import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, message, Modal } from 'antd';
import {
  Lock,
  Mail,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  Check,
  Headset,
  X,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { BrandLogo } from '../../components/public/landing/BrandLogo';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const [form] = Form.useForm();
  const [resetForm] = Form.useForm();

  // ===== LOGIN =====
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('Welcome back! Sign in successful.');
      navigate('/dashboard');
    } catch (err) {
      message.error(
        err.response?.data?.message || err.message || 'Authentication failed'
      );
    } finally {
      setLoading(false);
    }
  };

  // ===== FORGOT PASSWORD =====
  const openResetModal = () => {
    setResetStep(1);
    setResetEmail('');
    resetForm.resetFields();
    setResetModalVisible(true);
  };

  const closeResetModal = () => {
    setResetModalVisible(false);
    setResetStep(1);
    setResetEmail('');
    resetForm.resetFields();
  };

  const handleRequestOtp = async (values) => {
    setResetLoading(true);
    try {
      const res = await api.post('/auth/request-otp', { email: values.email });
      message.success(res.data.message || 'Verification code sent to your email.');
      setResetEmail(values.email);
      resetForm.setFieldsValue({ otp: '', newPassword: '' });
      setResetStep(2);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to send OTP code.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (values) => {
    setResetLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email: resetEmail,
        otp: values.otp,
        newPassword: values.newPassword,
      });
      message.success('Password successfully reset! You can now log in.');
      setResetModalVisible(false);
      setResetStep(1);
      form.setFieldsValue({ email: resetEmail, password: '' });
      resetForm.resetFields();
    } catch (err) {
      message.error(err.response?.data?.message || 'Password reset failed');
    } finally {
      setResetLoading(false);
    }
  };

  // ===== CONTENT =====
  const features = [
    'Meta leads in one place',
    'Automatic assignment',
    'Follow-up reminders',
  ];

  // Illustrative pipeline data (replace with real stats if you want)
  const pipeline = [
    { stage: 'New', count: 12, name: 'Priya S.', note: '3 BHK · Meta Ad', delay: '0.3s' },
    { stage: 'Assigned', count: 9, name: 'Arun K.', note: 'Villa plot · Ravi', delay: '0.9s' },
    { stage: 'Follow-up', count: 6, name: 'Meena R.', note: 'Site visit · Today', delay: '1.5s' },
    { stage: 'Won', count: 3, name: 'Karthik V.', note: 'Booked', delay: '2.1s', won: true },
  ];

  return (
    <div className="lv-page">
      <main className="lv-card">
        {/* ============ LEFT: BRAND ============ */}
        <section className="lv-brand">
          <div className="lv-glow" />

          <header className="lv-brand-top">
            <Link to="/login" className="lv-logo-link">
              <img src="/levoralead-logo.png" alt="LevoraLead" className="lv-logo" />
            </Link>
          </header>

          <div className="lv-hero">
            <h1 className="lv-title">
              Turn every lead into your next <em>opportunity.</em>
            </h1>

            <p className="lv-lede">
              Capture leads from Meta Ads, assign every enquiry to the right
              person, and follow each one through to a closed sale.
            </p>

            <ul className="lv-pills">
              {features.map((f) => (
                <li key={f}>
                  <Check size={15} strokeWidth={3} />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Skyline */}
          <svg
            className="lv-skyline"
            viewBox="0 0 1000 230"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="lvSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#D9B45F" stopOpacity=".22" />
                <stop offset="1" stopColor="#D9B45F" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              fill="url(#lvSky)"
              d="M0 230V150h60v-40h50v60h40V90h60v80h50v-60h40v50h60V70h70v110h50v-50h50v40h60V100h60v70h50v-40h60v100z"
            />
          </svg>

          {/* Live pipeline */}
         
        </section>

        {/* ============ RIGHT: FORM ============ */}
        <section className="lv-form-panel">
          <div className="lv-form-wrap">
            {/* Mobile logo */}
            <div className="lv-mobile-brand">
              <BrandLogo size="md" light={false} />
            </div>

            <div className="lv-kicker">Welcome back</div>
            <h2 className="lv-h2">Sign in to your workspace</h2>
            <p className="lv-sub">
              Manage your Meta leads, sales enquiries and follow-ups from one
              place.
            </p>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              requiredMark={false}
              className="lv-form"
            >
              <Form.Item
                name="email"
                label="Work email"
                rules={[
                  { required: true, message: 'Please enter your email address' },
                  { type: 'email', message: 'Please enter a valid email address' },
                ]}
              >
                <Input
                  prefix={<Mail size={19} className="lv-ic" />}
                  placeholder="name@company.com"
                  autoComplete="email"
                  size="large"
                  className="lv-input"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label={
                  <div className="lv-pw-label">
                    <span>Password</span>
                    <button
                      type="button"
                      onClick={openResetModal}
                      className="lv-forgot"
                    >
                      Forgot password?
                    </button>
                  </div>
                }
                rules={[{ required: true, message: 'Please enter your password' }]}
              >
                <Input.Password
                  prefix={<Lock size={19} className="lv-ic" />}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  size="large"
                  className="lv-input"
                />
              </Form.Item>

              <div className="lv-secure">
                <ShieldCheck size={16} />
                <span>Encrypted sign-in</span>
              </div>

              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="lv-submit"
              >
                <span>Sign in</span>
                {!loading && <ArrowRight size={20} />}
              </Button>
            </Form>

            <div className="lv-register">
              <p>
                New to LevoraLead?{' '}
                <Link to="/register">Register your business</Link>
              </p>
            </div>

           

          </div>
        </section>
      </main>

      {/* ============ FORGOT PASSWORD MODAL ============ */}
      <Modal
        open={resetModalVisible}
        onCancel={closeResetModal}
        footer={null}
        centered
        width={460}
        destroyOnClose
        closeIcon={<X size={19} color="#737D8D" />}
        className="lv-modal"
        title={
          <div className="lv-modal-head">
            <div className="lv-modal-icon">
              <KeyRound size={22} />
            </div>
            <div>
              <h3>Reset your password</h3>
              <p>Secure account recovery</p>
            </div>
          </div>
        }
      >
        {resetStep === 1 ? (
          <Form
            form={resetForm}
            layout="vertical"
            onFinish={handleRequestOtp}
            requiredMark={false}
            className="lv-form lv-reset"
          >
            <p className="lv-modal-desc">
              Enter your registered email address. We will send a 6-digit
              verification code valid for 5 minutes.
            </p>

            <Form.Item
              name="email"
              label="Registered email"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Enter a valid email address' },
              ]}
            >
              <Input
                prefix={<Mail size={18} className="lv-ic" />}
                placeholder="name@company.com"
                size="large"
                className="lv-input"
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={resetLoading}
              block
              className="lv-submit"
            >
              Send verification code
              {!resetLoading && <ArrowRight size={18} />}
            </Button>
          </Form>
        ) : (
          <Form
            form={resetForm}
            layout="vertical"
            onFinish={handleResetPassword}
            requiredMark={false}
            className="lv-form lv-reset"
          >
            <p className="lv-modal-desc">
              Verification code sent to <strong>{resetEmail}</strong>. Enter the
              code and create your new password.
            </p>

            <Form.Item
              name="otp"
              label="6-digit verification code"
              rules={[
                { required: true, message: 'Please enter the OTP' },
                { len: 6, message: 'OTP must contain exactly 6 digits' },
                { pattern: /^[0-9]{6}$/, message: 'OTP must contain only numbers' },
              ]}
            >
              <Input
                placeholder="000000"
                maxLength={6}
                size="large"
                className="lv-input lv-otp"
              />
            </Form.Item>

            <Form.Item
              name="newPassword"
              label="New password"
              rules={[
                { required: true, message: 'Please enter your new password' },
                { min: 8, message: 'Password must be at least 8 characters' },
              ]}
            >
              <Input.Password
                placeholder="Enter your new password"
                size="large"
                className="lv-input"
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={resetLoading}
              block
              className="lv-submit"
            >
              Update password
              {!resetLoading && <ArrowRight size={18} />}
            </Button>
          </Form>
        )}
      </Modal>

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
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--cream);
          font-family: 'Manrope', system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
          box-sizing: border-box;
        }
        .lv-page *, .lv-page *::before, .lv-page *::after { box-sizing: border-box; }

        .lv-card {
          width: 100%;
          max-width: 1240px;
          min-height: 700px;
          display: grid;
          grid-template-columns: 1.1fr 1fr;
          background: #fff;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 30px 80px -30px rgba(10,16,32,.45);
        }

        /* ---------- LEFT ---------- */
        .lv-brand {
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          padding: 44px 48px;
          color: #fff;
          overflow: hidden;
          background: linear-gradient(160deg, var(--navy2), var(--navy));
        }
        .lv-glow {
          position: absolute;
          inset: 0;
          z-index: -1;
          background: radial-gradient(900px 500px at 85% -10%, #1F2A4D 0%, transparent 60%);
        }
        .lv-logo { display: block; width: 210px; max-width: 100%; height: auto; }
        .lv-logo-link { display: inline-flex; text-decoration: none; }

        .lv-hero { margin-top: 40px; position: relative; z-index: 2; }
        .lv-title {
          margin: 0 0 16px;
          max-width: 11em;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 800;
          font-size: clamp(38px, 4.4vw, 58px);
          line-height: 1;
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
        .lv-lede {
          margin: 0;
          max-width: 30em;
          color: #B9C1D9;
          font-size: 16px;
          line-height: 1.6;
        }
        .lv-pills {
          list-style: none;
          padding: 0;
          margin: 22px 0 0;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .lv-pills li {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border-radius: 99px;
          background: rgba(255,255,255,.06);
          border: 1px solid rgba(255,255,255,.1);
          font-size: 13.5px;
          font-weight: 600;
        }
        .lv-pills svg { color: var(--gold); }

        .lv-skyline {
          position: absolute;
          left: 0; right: 0; bottom: 0;
          width: 100%;
          height: 230px;
          z-index: -1;
          pointer-events: none;
        }

        /* pipeline */
        .lv-board { margin-top: auto; padding-top: 32px; position: relative; z-index: 2; }
        .lv-board-card {
          padding: 18px;
          border-radius: 20px;
          background: rgba(255,255,255,.07);
          border: 1px solid rgba(255,255,255,.12);
          backdrop-filter: blur(10px);
        }
        .lv-board-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
          font-size: 14px;
          color: #fff;
        }
        .lv-live {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--gold-light);
          font-size: 12px;
          font-weight: 700;
        }
        .lv-live i {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: var(--gold);
          animation: lvPulse 2s infinite;
        }
        @keyframes lvPulse {
          0% { box-shadow: 0 0 0 0 rgba(212,169,78,.6); }
          70% { box-shadow: 0 0 0 8px rgba(212,169,78,0); }
          100% { box-shadow: 0 0 0 0 rgba(212,169,78,0); }
        }
        .lv-cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
        .lv-col h4 {
          display: flex;
          justify-content: space-between;
          margin: 0 0 8px;
          color: #B9C1D9;
          font-size: 12px;
          font-weight: 700;
        }
        .lv-col h4 span { color: var(--gold-light); }
        .lv-lead {
          padding: 10px;
          border-radius: 12px;
          background: rgba(10,16,32,.65);
          border: 1px solid rgba(255,255,255,.1);
          font-size: 12px;
          line-height: 1.35;
          opacity: 0;
          transform: translateY(-14px);
          animation: lvDrop .7s cubic-bezier(.2,.8,.2,1) forwards;
        }
        .lv-lead b { display: block; font-size: 12.5px; color: #fff; }
        .lv-lead small { color: #98A0B6; }
        .lv-lead-won {
          border: 0;
          background: linear-gradient(135deg, var(--gold-light), var(--gold));
        }
        .lv-lead-won b { color: #1A1405; }
        .lv-lead-won small { color: #4D3D10; }
        @keyframes lvDrop { to { opacity: 1; transform: none; } }

        /* ---------- RIGHT ---------- */
        .lv-form-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 56px clamp(28px, 5vw, 64px);
          background: #fff;
        }
        .lv-form-wrap { width: 100%; max-width: 460px; }
        .lv-mobile-brand { display: none; }

        .lv-kicker {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
          color: var(--gold-dark);
          font-size: 14px;
          font-weight: 700;
        }
        .lv-kicker::before {
          content: '';
          width: 28px; height: 3px;
          border-radius: 3px;
          background: linear-gradient(90deg, var(--gold-light), var(--gold-dark));
        }
        .lv-h2 {
          margin: 0;
          color: var(--ink);
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 800;
          font-size: clamp(32px, 3.2vw, 40px);
          line-height: 1.05;
          letter-spacing: -0.03em;
        }
        .lv-sub {
          margin: 12px 0 30px;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.55;
        }

        .lv-form .ant-form-item { margin-bottom: 20px; }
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
          min-height: 56px;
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

        .lv-pw-label {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .lv-forgot {
          padding: 0;
          border: 0;
          background: none;
          color: var(--gold-dark);
          font: 700 13px 'Manrope', system-ui, sans-serif;
          cursor: pointer;
        }
        .lv-forgot:hover { text-decoration: underline; }
        .lv-forgot:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; border-radius: 4px; }

        .lv-secure {
          display: flex;
          align-items: center;
          gap: 7px;
          margin: -4px 0 22px;
          color: var(--muted);
          font-size: 13px;
          font-weight: 600;
        }
        .lv-secure svg { color: var(--gold-dark); }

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
          font-size: 16px !important;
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

        .lv-register {
          margin-top: 26px;
          padding-top: 22px;
          border-top: 1px solid var(--line);
          text-align: center;
        }
        .lv-register p { margin: 0; color: var(--muted); font-size: 14px; }
        .lv-register a { color: var(--gold-dark); font-weight: 700; text-decoration: none; }
        .lv-register a:hover { text-decoration: underline; }

        .lv-support {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 20px;
          color: #858D9A;
          font-size: 12px;
        }
        .lv-copy { margin: 12px 0 0; text-align: center; color: #A0A5AE; font-size: 11px; }

        /* ---------- MODAL ---------- */
        .lv-modal .ant-modal-content {
          padding: 26px;
          border: 1px solid var(--line);
          border-radius: 20px;
          background: #FDFCFA;
          box-shadow: 0 25px 75px rgba(17,24,39,.2);
        }
        .lv-modal .ant-modal-header { margin-bottom: 15px; background: transparent; }
        .lv-modal-head { display: flex; align-items: center; gap: 13px; }
        .lv-modal-icon {
          width: 45px; height: 45px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          border: 1px solid #E9DFCA;
          border-radius: 12px;
          background: #F7F4EC;
          color: var(--gold-dark);
        }
        .lv-modal-head h3 { margin: 0; color: var(--ink); font-size: 17px; font-weight: 800; }
        .lv-modal-head p { margin: 4px 0 0; color: #858D9A; font-size: 12px; font-weight: 400; }
        .lv-modal-desc {
          margin: 0 0 22px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }
        .lv-modal-desc strong { color: var(--ink); }
        .lv-otp.ant-input, .lv-otp input { text-align: center; font-weight: 800; letter-spacing: 7px; }

        /* ---------- RESPONSIVE ---------- */
        @media (max-width: 1100px) {
          .lv-brand { padding: 36px 32px; }
          .lv-logo { width: 185px; }
        }
        @media (max-width: 900px) {
          .lv-page { padding: 16px; align-items: flex-start; }
          .lv-card { grid-template-columns: 1fr; min-height: 0; max-width: 560px; border-radius: 22px; }
          .lv-brand { display: none; }
          .lv-form-panel { padding: 36px 26px 34px; }
          .lv-mobile-brand { display: block; margin-bottom: 28px; }
          .lv-mobile-brand img { width: 170px; max-width: 100%; height: auto; }
        }
        @media (max-width: 480px) {
          .lv-page { padding: 8px; }
          .lv-form-panel { padding: 28px 20px; }
          .lv-h2 { font-size: 30px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lv-lead { animation: none; opacity: 1; transform: none; }
          .lv-live i { animation: none; }
          .lv-submit:hover { transform: none; }
        }
      `}</style>
    </div>
  );
};

export default Login;