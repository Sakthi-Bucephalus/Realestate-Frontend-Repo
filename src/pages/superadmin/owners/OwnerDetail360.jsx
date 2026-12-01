// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import superAdminApi from '../../../services/superAdminApi';
// import { StatusBadge } from '../../../components/superadmin/StatusBadge';
// import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
// import {
//   Building2,
//   User,
//   Users,
//   CreditCard,
//   Receipt,
//   ToggleLeft,
//   Share2,
//   History,
//   LifeBuoy,
//   ArrowLeft,
//   Calendar,
//   CheckCircle,
//   Ban,
//   Clock,
//   ExternalLink,
//   Edit,
//   Shield,
//   DollarSign,
//   AlertTriangle,
// } from 'lucide-react';
// import { Tabs, Spin, message, Modal, Input, Switch } from 'antd';

// export const OwnerDetail360 = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [activeTab, setActiveTab] = useState('overview');

//   // Modals state
//   const [extendTrialModal, setExtendTrialModal] = useState(false);
//   const [extendDays, setExtendDays] = useState(30);
//   const [extendReason, setExtendReason] = useState('');
//   const [extendLoading, setExtendLoading] = useState(false);

//   const [blockModal, setBlockModal] = useState(false);
//   const [blockAction, setBlockAction] = useState('block');
//   const [blockLoading, setBlockLoading] = useState(false);

//   const fetchOwner360 = async () => {
//     try {
//       setLoading(true);
//       const res = await superAdminApi.get(`/owners/${id}`);
//       if (res.data.success) {
//         setData(res.data.data);
//       }
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Failed to fetch Owner details');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchOwner360();
//   }, [id]);

//   const handleToggleFacebook = async (enabled) => {
//     try {
//       const res = await superAdminApi.patch(`/entitlements/owner/${id}/facebook-toggle`, {
//         enabled,
//         reason: enabled ? 'Facebook module enabled from 360 console' : 'Facebook module disabled from 360 console',
//       });
//       if (res.data.success) {
//         message.success(res.data.message);
//         fetchOwner360();
//       }
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Failed to toggle Facebook module');
//     }
//   };

//   const handleExtendTrialSubmit = async () => {
//     if (!data?.subscription) return;
//     try {
//       setExtendLoading(true);
//       const res = await superAdminApi.post('/subscriptions/extend-trial', {
//         subscriptionId: data.subscription._id,
//         additionalDays: extendDays,
//         reason: extendReason || `Trial extended by ${extendDays} days`,
//       });
//       if (res.data.success) {
//         message.success(res.data.message);
//         setExtendTrialModal(false);
//         fetchOwner360();
//       }
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Failed to extend trial');
//     } finally {
//       setExtendLoading(false);
//     }
//   };

//   const handleStatusToggleConfirm = async (reason) => {
//     try {
//       setBlockLoading(true);
//       const res = await superAdminApi.patch(`/owners/${id}/status`, {
//         action: blockAction,
//         reason,
//       });
//       if (res.data.success) {
//         message.success(res.data.message);
//         setBlockModal(false);
//         fetchOwner360();
//       }
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Status update failed');
//     } finally {
//       setBlockLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="py-24 text-center">
//         <Spin size="large" />
//         <p className="mt-3 text-xs text-slate-500 font-semibold tracking-wider uppercase">
//           Loading 360-Degree Business Record...
//         </p>
//       </div>
//     );
//   }

//   if (!data) {
//     return (
//       <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
//         <p className="text-base font-bold text-slate-800">Owner record not found</p>
//         <button
//           onClick={() => navigate('/superadmin/owners')}
//           className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] text-white text-xs font-bold shadow-sm"
//         >
//           Return to Owners List
//         </button>
//       </div>
//     );
//   }

//   const { organization, owner, subscription, entitlements, stats, metaIntegration, employees, payments, auditLogs } = data;

//   return (
//     <div className="space-y-6">
//       {/* Back Button */}
//       <button
//         onClick={() => navigate('/superadmin/owners')}
//         className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-700 transition-colors font-semibold"
//       >
//         <ArrowLeft className="w-4 h-4" /> Back to Owners Directory
//       </button>

//       {/* 360 Header Card */}
//       <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm relative overflow-hidden">
//         <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-indigo-500 to-emerald-500" />

//         <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
//           <div className="flex items-start gap-4">
//             <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-md shadow-amber-500/25">
//               {organization.name.charAt(0).toUpperCase()}
//             </div>
//             <div>
//               <div className="flex items-center gap-3 flex-wrap">
//                 <h2 className="text-xl font-black text-slate-900 m-0">{organization.name}</h2>
//                 <StatusBadge status={organization.isActive ? 'active' : 'suspended'} />
//                 <StatusBadge status={subscription?.status || 'trial'} />
//               </div>
//               <p className="text-xs text-slate-600 mt-1.5 m-0 font-medium">
//                 Owner: <strong className="text-slate-900">{owner.firstName} {owner.lastName}</strong> • {owner.email} • {owner.phone || 'No phone'}
//               </p>
//               <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-2 font-medium flex-wrap">
//                 <span className="bg-slate-100 px-2 py-0.5 rounded-md">Registered: {new Date(organization.createdAt).toLocaleDateString()}</span>
//                 <span>•</span>
//                 <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-bold">Plan: {subscription?.planName || '60_DAY_TRIAL'}</span>
//                 <span>•</span>
//                 <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-bold">Remaining: {subscription?.remainingDays || 0} days</span>
//               </div>
//             </div>
//           </div>

//           {/* Quick Action Controls */}
//           <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
//             <button
//               onClick={() => setExtendTrialModal(true)}
//               className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
//             >
//               <Clock className="w-3.5 h-3.5 text-amber-600" /> Extend Trial
//             </button>

//             <button
//               onClick={() => navigate(`/superadmin/payments?action=record&ownerId=${id}`)}
//               className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
//             >
//               <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Record Payment
//             </button>

//             {organization.isActive ? (
//               <button
//                 onClick={() => {
//                   setBlockAction('block');
//                   setBlockModal(true);
//                 }}
//                 className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
//               >
//                 <Ban className="w-3.5 h-3.5 text-rose-600" /> Suspend
//               </button>
//             ) : (
//               <button
//                 onClick={() => {
//                   setBlockAction('unblock');
//                   setBlockModal(true);
//                 }}
//                 className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
//               >
//                 <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Reactivate
//               </button>
//             )}
//           </div>
//         </div>

//         {/* 360 Quick Stats Row */}
//         <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
//           <div className="bg-blue-50/70 p-3.5 rounded-xl border border-blue-200">
//             <span className="text-[10px] text-blue-800 uppercase font-black tracking-wider">Total Staff</span>
//             <p className="text-xl font-black text-blue-950 m-0 mt-0.5">{stats.totalEmployees}</p>
//           </div>
//           <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200">
//             <span className="text-[10px] text-amber-800 uppercase font-black tracking-wider">Real Estate Leads</span>
//             <p className="text-xl font-black text-amber-950 m-0 mt-0.5">{stats.totalLeads}</p>
//           </div>
//           <div className="bg-sky-50/70 p-3.5 rounded-xl border border-sky-200">
//             <span className="text-[10px] text-sky-800 uppercase font-black tracking-wider">Facebook Status</span>
//             <p className="text-sm font-bold text-slate-800 m-0 mt-1">
//               <StatusBadge status={metaIntegration?.status || 'DISCONNECTED'} />
//             </p>
//           </div>
//           <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200">
//             <span className="text-[10px] text-emerald-800 uppercase font-black tracking-wider">Total Revenue Paid</span>
//             <p className="text-xl font-black text-emerald-700 m-0 mt-0.5">
//               ₹{(stats.totalPaidAmount || 0).toLocaleString('en-IN')}
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* 360 Tab Navigation */}
//       <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
//         <Tabs
//           activeKey={activeTab}
//           onChange={(key) => setActiveTab(key)}
//           items={[
//             {
//               key: 'overview',
//               label: (
//                 <span className="flex items-center gap-2 text-xs font-bold">
//                   <Building2 className="w-3.5 h-3.5 text-amber-600" /> Overview & Profile
//                 </span>
//               ),
//               children: (
//                 <div className="space-y-6 pt-4">
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-amber-500 shadow-xs space-y-3">
//                       <h4 className="text-xs font-black text-amber-800 uppercase tracking-wider m-0">Business Information</h4>
//                       <div className="text-xs space-y-2 text-slate-700">
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Business Name</span><span className="font-bold text-slate-900">{organization.name}</span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Legal Name</span><span>{organization.legalName || 'N/A'}</span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Official Email</span><span className="font-semibold text-slate-800">{organization.email}</span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Phone</span><span>{organization.phone || 'N/A'}</span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Website</span><span>{organization.website || 'N/A'}</span></div>
//                         <div className="flex justify-between py-1.5"><span className="text-slate-500 font-medium">Timezone / Currency</span><span>{organization.timezone} ({organization.currency?.symbol || '₹'})</span></div>
//                       </div>
//                     </div>

//                     <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-indigo-500 shadow-xs space-y-3">
//                       <h4 className="text-xs font-black text-indigo-800 uppercase tracking-wider m-0">Owner Root Credentials</h4>
//                       <div className="text-xs space-y-2 text-slate-700">
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Owner Name</span><span className="font-bold text-slate-900">{owner.firstName} {owner.lastName}</span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Login Email</span><span className="font-semibold text-slate-800">{owner.email}</span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Assigned Role</span><span className="capitalize font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">{owner.role}</span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Account Status</span><span><StatusBadge status={owner.accountStatus} /></span></div>
//                         <div className="flex justify-between py-1.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Email Verified</span><span className="font-bold text-emerald-600">{owner.isEmailVerified ? 'Yes' : 'No'}</span></div>
//                         <div className="flex justify-between py-1.5"><span className="text-slate-500 font-medium">Last Login</span><span>{owner.lastLoginAt ? new Date(owner.lastLoginAt).toLocaleString() : 'Never'}</span></div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               ),
//             },
//             {
//               key: 'employees',
//               label: (
//                 <span className="flex items-center gap-2 text-xs font-bold">
//                   <Users className="w-3.5 h-3.5 text-blue-600" /> Staff & Roles ({employees.length})
//                 </span>
//               ),
//               children: (
//                 <div className="pt-4">
//                   <div className="overflow-x-auto rounded-xl border border-slate-200">
//                     <table className="w-full text-left text-xs text-slate-700">
//                       <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
//                         <tr>
//                           <th className="px-4 py-3">Staff Name</th>
//                           <th className="px-4 py-3">Email & Phone</th>
//                           <th className="px-4 py-3">Assigned Role</th>
//                           <th className="px-4 py-3">Department</th>
//                           <th className="px-4 py-3">Status</th>
//                           <th className="px-4 py-3">Last Active</th>
//                         </tr>
//                       </thead>
//                       <tbody className="divide-y divide-slate-100 bg-white">
//                         {employees.map((emp) => (
//                           <tr key={emp._id} className="hover:bg-slate-50 transition-colors">
//                             <td className="px-4 py-3 font-semibold text-slate-900">{emp.firstName} {emp.lastName}</td>
//                             <td className="px-4 py-3">{emp.email}<br /><span className="text-[10px] text-slate-500">{emp.phone}</span></td>
//                             <td className="px-4 py-3 font-bold text-amber-800 uppercase text-[11px]">{emp.role}</td>
//                             <td className="px-4 py-3 text-slate-600">{emp.department} • {emp.designation}</td>
//                             <td className="px-4 py-3"><StatusBadge status={emp.accountStatus} /></td>
//                             <td className="px-4 py-3 text-slate-500 text-[11px]">{emp.lastLoginAt ? new Date(emp.lastLoginAt).toLocaleDateString() : 'Never'}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               ),
//             },
//             {
//               key: 'features',
//               label: (
//                 <span className="flex items-center gap-2 text-xs font-bold">
//                   <ToggleLeft className="w-3.5 h-3.5 text-emerald-600" /> Feature Entitlements
//                 </span>
//               ),
//               children: (
//                 <div className="pt-4 space-y-4">
//                   <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
//                     <div className="flex items-center justify-between pb-4 border-b border-slate-200">
//                       <div>
//                         <h4 className="text-sm font-bold text-slate-900 m-0">Facebook Lead Integration Module</h4>
//                         <p className="text-xs text-slate-500 mt-1 m-0">
//                           Enables Meta Lead Ads synchronization, Facebook page connections, and leadform ingest.
//                         </p>
//                       </div>
//                       <Switch
//                         checked={entitlements?.facebookModuleEnabled}
//                         onChange={handleToggleFacebook}
//                         className={entitlements?.facebookModuleEnabled ? '!bg-amber-600' : '!bg-slate-300'}
//                       />
//                     </div>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs text-slate-700">
//                       <div className="flex justify-between items-center p-3 rounded-lg bg-white border border-slate-200 shadow-sm">
//                         <span>Real Estate Lead Management</span>
//                         <span className="font-bold text-emerald-600">ENABLED</span>
//                       </div>
//                       <div className="flex justify-between items-center p-3 rounded-lg bg-white border border-slate-200 shadow-sm">
//                         <span>Follow-up Automation</span>
//                         <span className="font-bold text-emerald-600">ENABLED</span>
//                       </div>
//                       <div className="flex justify-between items-center p-3 rounded-lg bg-white border border-slate-200 shadow-sm">
//                         <span>Staff & Role Hierarchy</span>
//                         <span className="font-bold text-emerald-600">ENABLED</span>
//                       </div>
//                       <div className="flex justify-between items-center p-3 rounded-lg bg-white border border-slate-200 shadow-sm">
//                         <span>Reports & Data Export</span>
//                         <span className="font-bold text-emerald-600">ENABLED</span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               ),
//             },
//             {
//               key: 'meta',
//               label: (
//                 <span className="flex items-center gap-2 text-xs font-bold">
//                   <Share2 className="w-3.5 h-3.5 text-blue-600" /> Facebook Meta Status
//                 </span>
//               ),
//               children: (
//                 <div className="pt-4">
//                   {metaIntegration ? (
//                     <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
//                       <div className="flex items-center justify-between">
//                         <div>
//                           <h4 className="text-sm font-bold text-slate-900 m-0">Connected Account: {metaIntegration.facebookUserName || 'Active Profile'}</h4>
//                           <p className="text-xs text-slate-500 mt-0.5 m-0">Imported {metaIntegration.totalLeadsImported} Total Leads from Meta Lead Ads</p>
//                         </div>
//                         <StatusBadge status={metaIntegration.status} />
//                       </div>

//                       <div className="border-t border-slate-200 pt-3">
//                         <h5 className="text-xs font-bold text-amber-800 uppercase mb-2">Connected Pages & Forms</h5>
//                         <div className="space-y-2">
//                           {(metaIntegration.pages || []).map((page) => (
//                             <div key={page.pageId} className="p-3 rounded-lg bg-white border border-slate-200 shadow-sm">
//                               <div className="flex justify-between text-xs font-semibold text-slate-800">
//                                 <span>{page.pageName} (ID: {page.pageId})</span>
//                                 <span className={page.isSubscribedToWebhook ? 'text-emerald-600' : 'text-slate-400'}>
//                                   {page.isSubscribedToWebhook ? 'Webhook Subscribed' : 'Not Subscribed'}
//                                 </span>
//                               </div>
//                               {page.forms?.length > 0 && (
//                                 <div className="mt-2 text-[11px] text-slate-500 space-y-1">
//                                   {page.forms.map((form) => (
//                                     <div key={form.formId} className="flex justify-between">
//                                       <span>• {form.formName} ({form.formId})</span>
//                                       <span className="text-slate-700 font-medium">{form.leadsCount} leads synced</span>
//                                     </div>
//                                   ))}
//                                 </div>
//                               )}
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     </div>
//                   ) : (
//                     <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
//                       <Share2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
//                       <p className="font-semibold text-slate-700 m-0">No Facebook Account Connected</p>
//                       <p className="text-xs text-slate-400 m-0 mt-1">Tenant has not completed Meta OAuth integration</p>
//                     </div>
//                   )}
//                 </div>
//               ),
//             },
//             {
//               key: 'payments',
//               label: (
//                 <span className="flex items-center gap-2 text-xs font-bold">
//                   <Receipt className="w-3.5 h-3.5 text-violet-600" /> Payment Ledger ({payments.length})
//                 </span>
//               ),
//               children: (
//                 <div className="pt-4">
//                   <div className="overflow-x-auto rounded-xl border border-slate-200">
//                     <table className="w-full text-left text-xs text-slate-700">
//                       <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
//                         <tr>
//                           <th className="px-4 py-3">Reference</th>
//                           <th className="px-4 py-3">Category</th>
//                           <th className="px-4 py-3">Method</th>
//                           <th className="px-4 py-3">Date</th>
//                           <th className="px-4 py-3">Status</th>
//                           <th className="px-4 py-3 text-right">Amount</th>
//                         </tr>
//                       </thead>
//                       <tbody className="divide-y divide-slate-100 bg-white">
//                         {payments.length === 0 ? (
//                           <tr><td colSpan={6} className="py-8 text-center text-slate-400">No payment entries recorded</td></tr>
//                         ) : (
//                           payments.map((p) => (
//                             <tr key={p._id} className="hover:bg-slate-50 transition-colors">
//                               <td className="px-4 py-3 font-mono font-bold text-amber-800">{p.paymentReference}</td>
//                               <td className="px-4 py-3 capitalize">{p.category.replace('_', ' ')}</td>
//                               <td className="px-4 py-3">{p.paymentMethod}</td>
//                               <td className="px-4 py-3">{new Date(p.paymentDate).toLocaleDateString()}</td>
//                               <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
//                               <td className="px-4 py-3 text-right font-bold text-emerald-600">₹{p.amount?.toLocaleString('en-IN')}</td>
//                             </tr>
//                           ))
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               ),
//             },
//             {
//               key: 'audit',
//               label: (
//                 <span className="flex items-center gap-2 text-xs font-bold">
//                   <History className="w-3.5 h-3.5 text-slate-600" /> Administrative History
//                 </span>
//               ),
//               children: (
//                 <div className="pt-4 space-y-2">
//                   {auditLogs.length === 0 ? (
//                     <div className="py-8 text-center text-slate-400 text-xs">No administrative actions logged yet</div>
//                   ) : (
//                     auditLogs.map((log) => (
//                       <div key={log._id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
//                         <div>
//                           <span className="font-bold text-amber-800">{log.action}</span>
//                           <span className="text-slate-600 ml-2">by {log.superAdminName}</span>
//                           {log.details?.reason && <p className="text-[11px] text-slate-500 m-0 mt-0.5">Reason: {log.details.reason}</p>}
//                         </div>
//                         <span className="text-slate-400 text-[11px]">{new Date(log.timestamp).toLocaleString()}</span>
//                       </div>
//                     ))
//                   )}
//                 </div>
//               ),
//             },
//           ]}
//         />
//       </div>

//       {/* Extend Trial Modal */}
//       <Modal
//         open={extendTrialModal}
//         onCancel={() => setExtendTrialModal(false)}
//         onOk={handleExtendTrialSubmit}
//         confirmLoading={extendLoading}
//         title={<span className="text-slate-900 font-bold">Extend 60-Day Trial</span>}
//         okText="Extend Trial"
//         styles={{ content: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A' } }}
//       >
//         <div className="space-y-3 pt-3">
//           <div>
//             <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Days</label>
//             <Input
//               type="number"
//               value={extendDays}
//               onChange={(e) => setExtendDays(e.target.value)}
//               className="!bg-slate-50 !border-slate-300 !text-slate-900"
//             />
//           </div>
//           <div>
//             <label className="block text-xs font-semibold text-slate-700 mb-1">Extension Reason</label>
//             <Input.TextArea
//               rows={2}
//               value={extendReason}
//               onChange={(e) => setExtendReason(e.target.value)}
//               placeholder="e.g. Granted 30 additional days per client request"
//               className="!bg-slate-50 !border-slate-300 !text-slate-900"
//             />
//           </div>
//         </div>
//       </Modal>

//       {/* Suspend / Reactivate Confirmation Modal */}
//       <ConfirmModal
//         open={blockModal}
//         title={blockAction === 'block' ? `Suspend "${organization.name}"?` : `Reactivate "${organization.name}"?`}
//         content={
//           blockAction === 'block'
//             ? 'Suspending this account will immediately revoke all employee sessions and lock out the tenant.'
//             : 'Reactivating this account will restore full access for the tenant and employees.'
//         }
//         confirmText={blockAction === 'block' ? 'Suspend Account' : 'Reactivate Account'}
//         isDanger={blockAction === 'block'}
//         requireReason={true}
//         loading={blockLoading}
//         onConfirm={handleStatusToggleConfirm}
//         onCancel={() => setBlockModal(false)}
//       />
//     </div>
//   );
// };
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
import {
  Building2,
  Users,
  Receipt,
  ToggleLeft,
  Share2,
  History,
  ArrowLeft,
  CheckCircle,
  Ban,
  Clock,
  DollarSign,
} from 'lucide-react';
import { Tabs, Spin, message, Modal, Input, Switch } from 'antd';

const InfoRow = ({ label, children, last }) => (
  <div className={`flex justify-between gap-4 py-2 ${last ? '' : 'border-b border-slate-100'}`}>
    <span className="text-slate-500 font-medium">{label}</span>
    <span className="text-slate-800 text-right">{children}</span>
  </div>
);

const TableHead = ({ children }) => (
  <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
    <tr>{children}</tr>
  </thead>
);

export const OwnerDetail360 = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Modals state
  const [extendTrialModal, setExtendTrialModal] = useState(false);
  const [extendDays, setExtendDays] = useState(30);
  const [extendReason, setExtendReason] = useState('');
  const [extendLoading, setExtendLoading] = useState(false);

  const [blockModal, setBlockModal] = useState(false);
  const [blockAction, setBlockAction] = useState('block');
  const [blockLoading, setBlockLoading] = useState(false);

  const fetchOwner360 = async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.get(`/owners/${id}`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to fetch Owner details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwner360();
  }, [id]);

  const handleToggleFacebook = async (enabled) => {
    try {
      const res = await superAdminApi.patch(`/entitlements/owner/${id}/facebook-toggle`, {
        enabled,
        reason: enabled ? 'Facebook module enabled from 360 console' : 'Facebook module disabled from 360 console',
      });
      if (res.data.success) {
        message.success(res.data.message);
        fetchOwner360();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to toggle Facebook module');
    }
  };

  const handleExtendTrialSubmit = async () => {
    if (!data?.subscription) return;
    try {
      setExtendLoading(true);
      const res = await superAdminApi.post('/subscriptions/extend-trial', {
        subscriptionId: data.subscription._id,
        additionalDays: extendDays,
        reason: extendReason || `Trial extended by ${extendDays} days`,
      });
      if (res.data.success) {
        message.success(res.data.message);
        setExtendTrialModal(false);
        fetchOwner360();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to extend trial');
    } finally {
      setExtendLoading(false);
    }
  };

  const handleStatusToggleConfirm = async (reason) => {
    try {
      setBlockLoading(true);
      const res = await superAdminApi.patch(`/owners/${id}/status`, {
        action: blockAction,
        reason,
      });
      if (res.data.success) {
        message.success(res.data.message);
        setBlockModal(false);
        fetchOwner360();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setBlockLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Spin size="large" />
        <p className="mt-3 text-xs text-slate-500 font-semibold">Loading 360-degree business record...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <p className="text-base font-bold text-slate-800">Owner record not found</p>
        <button
          onClick={() => navigate('/superadmin/owners')}
          className="mt-3 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold shadow-sm transition-colors"
        >
          Return to Owners List
        </button>
      </div>
    );
  }

  const { organization, owner, subscription, entitlements, stats, metaIntegration, employees, payments, auditLogs } = data;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/superadmin/owners')}
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-700 transition-colors font-semibold"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Owners Directory
      </button>

      {/* 360 Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pl-2">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 font-black text-2xl flex items-center justify-center shrink-0">
              {organization.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-black text-slate-900 m-0">{organization.name}</h2>
                <StatusBadge status={organization.isActive ? 'active' : 'suspended'} />
                <StatusBadge status={subscription?.status || 'trial'} />
              </div>
              <p className="text-xs text-slate-600 mt-1.5 m-0 font-medium">
                Owner: <strong className="text-slate-900">{owner.firstName} {owner.lastName}</strong> • {owner.email} • {owner.phone || 'No phone'}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-slate-600 mt-2 font-medium flex-wrap">
                <span className="bg-slate-100 px-2 py-0.5 rounded-md">Registered: {new Date(organization.createdAt).toLocaleDateString()}</span>
                <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-bold">Plan: {subscription?.planName || '60_DAY_TRIAL'}</span>
                <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-bold">Remaining: {subscription?.remainingDays || 0} days</span>
              </div>
            </div>
          </div>

          {/* Quick Action Controls */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={() => setExtendTrialModal(true)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Clock className="w-3.5 h-3.5 text-amber-600" /> Extend Trial
            </button>

            <button
              onClick={() => navigate(`/superadmin/payments?action=record&ownerId=${id}`)}
              className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
            >
              <DollarSign className="w-3.5 h-3.5" /> Record Payment
            </button>

            {organization.isActive ? (
              <button
                onClick={() => {
                  setBlockAction('block');
                  setBlockModal(true);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <Ban className="w-3.5 h-3.5" /> Suspend
              </button>
            ) : (
              <button
                onClick={() => {
                  setBlockAction('unblock');
                  setBlockModal(true);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Reactivate
              </button>
            )}
          </div>
        </div>

        {/* 360 Quick Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Total Staff</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">{stats.totalEmployees}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Real Estate Leads</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">{stats.totalLeads}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Facebook Status</span>
            <p className="text-sm font-bold text-slate-800 m-0 mt-1">
              <StatusBadge status={metaIntegration?.status || 'DISCONNECTED'} />
            </p>
          </div>
          <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200">
            <span className="text-[11px] text-amber-800 font-semibold">Total Revenue Paid</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">
              ₹{(stats.totalPaidAmount || 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* 360 Tab Navigation */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <style>{`
          .owner-tabs .ant-tabs-nav { background: #F8FAFC; padding: 6px; border: 1px solid #E2E8F0; border-radius: 14px; margin-bottom: 8px; }
          .owner-tabs .ant-tabs-nav::before { border-bottom: 0 !important; }
          .owner-tabs .ant-tabs-ink-bar { display: none; }
          .owner-tabs .ant-tabs-tab { padding: 9px 16px; margin: 0 4px 0 0 !important; border-radius: 10px; transition: all .2s ease; }
          .owner-tabs .ant-tabs-tab .ant-tabs-tab-btn { color: #475569; }
          .owner-tabs .ant-tabs-tab:hover { background: #FFFFFF; }
          .owner-tabs .ant-tabs-tab:hover .ant-tabs-tab-btn { color: #0F172A; }
          .owner-tabs .ant-tabs-tab.ant-tabs-tab-active { background: #F59E0B; box-shadow: 0 4px 10px rgba(245, 158, 11, 0.35); }
          .owner-tabs .ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn { color: #0F172A !important; }
        `}</style>
        <Tabs
          className="owner-tabs"
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key)}
          items={[
            {
              key: 'overview',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Building2 className="w-3.5 h-3.5" /> Overview & Profile
                </span>
              ),
              children: (
                <div className="space-y-6 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-amber-500">
                      <h4 className="text-sm font-black text-slate-900 m-0 mb-2">Business Information</h4>
                      <div className="text-xs">
                        <InfoRow label="Business Name"><span className="font-bold text-slate-900">{organization.name}</span></InfoRow>
                        <InfoRow label="Legal Name">{organization.legalName || 'N/A'}</InfoRow>
                        <InfoRow label="Official Email"><span className="font-semibold">{organization.email}</span></InfoRow>
                        <InfoRow label="Phone">{organization.phone || 'N/A'}</InfoRow>
                        <InfoRow label="Website">{organization.website || 'N/A'}</InfoRow>
                        <InfoRow label="Timezone / Currency" last>{organization.timezone} ({organization.currency?.symbol || '₹'})</InfoRow>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-slate-800">
                      <h4 className="text-sm font-black text-slate-900 m-0 mb-2">Owner Root Credentials</h4>
                      <div className="text-xs">
                        <InfoRow label="Owner Name"><span className="font-bold text-slate-900">{owner.firstName} {owner.lastName}</span></InfoRow>
                        <InfoRow label="Login Email"><span className="font-semibold">{owner.email}</span></InfoRow>
                        <InfoRow label="Assigned Role"><span className="capitalize font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{owner.role}</span></InfoRow>
                        <InfoRow label="Account Status"><StatusBadge status={owner.accountStatus} /></InfoRow>
                        <InfoRow label="Email Verified"><span className="font-bold text-emerald-600">{owner.isEmailVerified ? 'Yes' : 'No'}</span></InfoRow>
                        <InfoRow label="Last Login" last>{owner.lastLoginAt ? new Date(owner.lastLoginAt).toLocaleString() : 'Never'}</InfoRow>
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'employees',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Users className="w-3.5 h-3.5" /> Staff & Roles ({employees.length})
                </span>
              ),
              children: (
                <div className="pt-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <TableHead>
                        <th className="px-4 py-3">Staff Name</th>
                        <th className="px-4 py-3">Email & Phone</th>
                        <th className="px-4 py-3">Assigned Role</th>
                        <th className="px-4 py-3">Department</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Last Active</th>
                      </TableHead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {employees.map((emp) => (
                          <tr key={emp._id} className="hover:bg-amber-50/40 transition-colors">
                            <td className="px-4 py-3 font-semibold text-slate-900">{emp.firstName} {emp.lastName}</td>
                            <td className="px-4 py-3">{emp.email}<br /><span className="text-[10px] text-slate-500">{emp.phone}</span></td>
                            <td className="px-4 py-3 font-bold text-slate-800 text-[11px] capitalize">{emp.role}</td>
                            <td className="px-4 py-3 text-slate-600">{emp.department} • {emp.designation}</td>
                            <td className="px-4 py-3"><StatusBadge status={emp.accountStatus} /></td>
                            <td className="px-4 py-3 text-slate-500 text-[11px]">{emp.lastLoginAt ? new Date(emp.lastLoginAt).toLocaleDateString() : 'Never'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
            {
              key: 'features',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <ToggleLeft className="w-3.5 h-3.5" /> Feature Entitlements
                </span>
              ),
              children: (
                <div className="pt-4 space-y-4">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 m-0">Facebook Lead Integration Module</h4>
                        <p className="text-xs text-slate-500 mt-1 m-0">
                          Enables Meta Lead Ads synchronization, Facebook page connections, and leadform ingest.
                        </p>
                      </div>
                      <Switch
                        checked={entitlements?.facebookModuleEnabled}
                        onChange={handleToggleFacebook}
                        className={entitlements?.facebookModuleEnabled ? '!bg-amber-600' : '!bg-slate-300'}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs text-slate-700">
                      {['Real Estate Lead Management', 'Follow-up Automation', 'Staff & Role Hierarchy', 'Reports & Data Export'].map((f) => (
                        <div key={f} className="flex justify-between items-center p-3 rounded-lg bg-white border border-slate-200">
                          <span>{f}</span>
                          <span className="font-bold text-emerald-600 text-[11px] px-2 py-0.5 rounded-full bg-emerald-50">Enabled</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'meta',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Share2 className="w-3.5 h-3.5" /> Facebook Meta Status
                </span>
              ),
              children: (
                <div className="pt-4">
                  {metaIntegration ? (
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 m-0">Connected Account: {metaIntegration.facebookUserName || 'Active Profile'}</h4>
                          <p className="text-xs text-slate-500 mt-0.5 m-0">Imported {metaIntegration.totalLeadsImported} Total Leads from Meta Lead Ads</p>
                        </div>
                        <StatusBadge status={metaIntegration.status} />
                      </div>

                      <div className="border-t border-slate-200 pt-3">
                        <h5 className="text-xs font-bold text-slate-900 mb-2">Connected Pages & Forms</h5>
                        <div className="space-y-2">
                          {(metaIntegration.pages || []).map((page) => (
                            <div key={page.pageId} className="p-3 rounded-lg bg-white border border-slate-200">
                              <div className="flex justify-between text-xs font-semibold text-slate-800">
                                <span>{page.pageName} (ID: {page.pageId})</span>
                                <span className={page.isSubscribedToWebhook ? 'text-emerald-600' : 'text-slate-400'}>
                                  {page.isSubscribedToWebhook ? 'Webhook Subscribed' : 'Not Subscribed'}
                                </span>
                              </div>
                              {page.forms?.length > 0 && (
                                <div className="mt-2 text-[11px] text-slate-500 space-y-1">
                                  {page.forms.map((form) => (
                                    <div key={form.formId} className="flex justify-between">
                                      <span>• {form.formName} ({form.formId})</span>
                                      <span className="text-slate-700 font-medium">{form.leadsCount} leads synced</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
                      <Share2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700 m-0">No Facebook Account Connected</p>
                      <p className="text-xs text-slate-400 m-0 mt-1">Tenant has not completed Meta OAuth integration</p>
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'payments',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Receipt className="w-3.5 h-3.5" /> Payment Ledger ({payments.length})
                </span>
              ),
              children: (
                <div className="pt-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <TableHead>
                        <th className="px-4 py-3">Reference</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                      </TableHead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {payments.length === 0 ? (
                          <tr><td colSpan={6} className="py-8 text-center text-slate-400">No payment entries recorded</td></tr>
                        ) : (
                          payments.map((p) => (
                            <tr key={p._id} className="hover:bg-amber-50/40 transition-colors">
                              <td className="px-4 py-3 font-mono font-bold text-slate-900">{p.paymentReference}</td>
                              <td className="px-4 py-3 capitalize">{p.category.replace('_', ' ')}</td>
                              <td className="px-4 py-3">{p.paymentMethod}</td>
                              <td className="px-4 py-3">{new Date(p.paymentDate).toLocaleDateString()}</td>
                              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                              <td className="px-4 py-3 text-right font-black text-slate-900">₹{p.amount?.toLocaleString('en-IN')}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
            {
              key: 'audit',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <History className="w-3.5 h-3.5" /> Administrative History
                </span>
              ),
              children: (
                <div className="pt-4 space-y-2">
                  {auditLogs.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">No administrative actions logged yet</div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log._id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 border-l-4 border-l-amber-500 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{log.action}</span>
                          <span className="text-slate-600 ml-2">by {log.superAdminName}</span>
                          {log.details?.reason && <p className="text-[11px] text-slate-500 m-0 mt-0.5">Reason: {log.details.reason}</p>}
                        </div>
                        <span className="text-slate-400 text-[11px]">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    ))
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Extend Trial Modal */}
      <Modal
        open={extendTrialModal}
        onCancel={() => setExtendTrialModal(false)}
        onOk={handleExtendTrialSubmit}
        confirmLoading={extendLoading}
        title={<span className="text-slate-900 font-bold">Extend 60-Day Trial</span>}
        okText="Extend Trial"
        styles={{ content: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A' } }}
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Days</label>
            <Input
              type="number"
              value={extendDays}
              onChange={(e) => setExtendDays(e.target.value)}
              className="!bg-slate-50 !border-slate-300 !text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Extension Reason</label>
            <Input.TextArea
              rows={2}
              value={extendReason}
              onChange={(e) => setExtendReason(e.target.value)}
              placeholder="e.g. Granted 30 additional days per client request"
              className="!bg-slate-50 !border-slate-300 !text-slate-900"
            />
          </div>
        </div>
      </Modal>

      {/* Suspend / Reactivate Confirmation Modal */}
      <ConfirmModal
        open={blockModal}
        title={blockAction === 'block' ? `Suspend "${organization.name}"?` : `Reactivate "${organization.name}"?`}
        content={
          blockAction === 'block'
            ? 'Suspending this account will immediately revoke all employee sessions and lock out the tenant.'
            : 'Reactivating this account will restore full access for the tenant and employees.'
        }
        confirmText={blockAction === 'block' ? 'Suspend Account' : 'Reactivate Account'}
        isDanger={blockAction === 'block'}
        requireReason={true}
        loading={blockLoading}
        onConfirm={handleStatusToggleConfirm}
        onCancel={() => setBlockModal(false)}
      />
    </div>
  );
};