// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import superAdminApi from '../../../services/superAdminApi';
// import { StatCard } from '../../../components/superadmin/StatCard';
// import {
//   Building2,
//   Users,
//   CreditCard,
//   Receipt,
//   TrendingUp,
//   AlertCircle,
//   Clock,
//   CheckCircle,
//   XCircle,
//   DollarSign,
//   ArrowUpRight,
//   RefreshCw,
//   PlusCircle,
//   FileSpreadsheet,
//   ShieldCheck,
//   Zap,
// } from 'lucide-react';
// import { Select, Spin, message } from 'antd';

// export const SuperAdminDashboard = () => {
//   const [range, setRange] = useState('this_month');
//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [charts, setCharts] = useState(null);

//   const navigate = useNavigate();

//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true);
//       const [kpiRes, chartRes] = await Promise.all([
//         superAdminApi.get(`/dashboard/kpis?range=${range}`),
//         superAdminApi.get('/dashboard/charts'),
//       ]);

//       if (kpiRes.data.success) {
//         setData(kpiRes.data.data.kpis);
//       }
//       if (chartRes.data.success) {
//         setCharts(chartRes.data.data);
//       }
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Failed to load dashboard metrics');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchDashboardData();
//   }, [range]);

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat('en-IN', {
//       style: 'currency',
//       currency: 'INR',
//       maximumFractionDigits: 0,
//     }).format(amount || 0);
//   };

//   const formatCompactCurrency = (amount) => {
//     if (!amount) return '₹0';
//     if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
//     if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
//     if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}k`;
//     return `₹${amount}`;
//   };

//   return (
//     <div className="space-y-6">
//       {/* Top Hero Banner - High Standard SaaS Design */}
//       <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-6 shadow-sm">
//         {/* Subtle decorative background gradient glows */}
//         <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-amber-100/50 via-blue-50/30 to-transparent pointer-events-none" />
//         <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-emerald-100/40 rounded-full blur-2xl pointer-events-none" />

//         <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 relative z-10">
//           <div>
//             <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] sm:text-[11px] font-black uppercase tracking-wider mb-2">
//               <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
//               SaaS Central Operations
//             </div>
//             <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight m-0">
//               Platform Performance Dashboard
//             </h2>
//             <p className="text-xs text-slate-500 mt-1.5 m-0 font-medium max-w-2xl leading-relaxed">
//               Real-time multi-tenant telemetry: monitor 60-day tenant evaluations, incoming UPI/Bank revenues, Meta lead webhook syncs, and administrative audit provenance.
//             </p>
//           </div>

//           <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 flex-wrap">
//             <Select
//               value={range}
//               onChange={(val) => setRange(val)}
//               className="w-32 sm:w-36 font-semibold"
//               options={[
//                 { value: 'today', label: 'Today' },
//                 { value: 'last_7_days', label: 'Last 7 Days' },
//                 { value: 'this_month', label: 'This Month' },
//                 { value: 'last_month', label: 'Last Month' },
//                 { value: 'this_year', label: 'This Year' },
//               ]}
//             />

//             <button
//               onClick={fetchDashboardData}
//               disabled={loading}
//               className="p-2 sm:p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-xs"
//               title="Refresh Telemetry"
//             >
//               <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
//             </button>

//             <button
//               onClick={() => navigate('/superadmin/payments?action=record')}
//               className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/25 hover:from-amber-600 hover:to-yellow-700 transition-all active:scale-95"
//             >
//               <PlusCircle className="w-4 h-4" /> Record Payment
//             </button>
//           </div>
//         </div>
//       </div>

//       {loading && !data ? (
//         <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
//           <Spin size="large" />
//           <p className="mt-3 text-xs text-slate-500 font-bold tracking-wider uppercase">
//             Loading Real-Time Analytics...
//           </p>
//         </div>
//       ) : (
//         <>
//           {/* Top 4 Premium Revenue & Financial KPI Cards */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//             <StatCard
//               title="Total Confirmed Revenue"
//               value={formatCurrency(data?.totalRevenue)}
//               subValue={`${data?.totalConfirmedPayments || 0} Paid Invoices`}
//               icon={DollarSign}
//               color="gold"
//               onClick={() => navigate('/superadmin/revenue')}
//             />
//             <StatCard
//               title="Monthly Collections"
//               value={formatCurrency(data?.monthlyRevenue)}
//               subValue="Current Billing Cycle"
//               icon={TrendingUp}
//               color="emerald"
//               onClick={() => navigate('/superadmin/payments')}
//             />
//             <StatCard
//               title="Active 60-Day Trials"
//               value={`${data?.trialOwners || 0} Businesses`}
//               subValue="Evaluation Tier Active"
//               icon={Clock}
//               color="violet"
//               onClick={() => navigate('/superadmin/subscriptions?status=trial')}
//             />
//             <StatCard
//               title="Net Retained Capital"
//               value={formatCurrency(data?.netRevenue)}
//               subValue={`Refunded: ${formatCurrency(data?.refundedAmount)}`}
//               icon={Receipt}
//               color="blue"
//               onClick={() => navigate('/superadmin/revenue')}
//             />
//           </div>

//           {/* Business & Tenant Status Quick Cards */}
//           <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
//             <div
//               onClick={() => navigate('/superadmin/owners')}
//               className="group bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
//             >
//               <div className="flex items-center justify-between text-slate-500 mb-2">
//                 <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Tenants</span>
//                 <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 group-hover:scale-110 transition-transform">
//                   <Building2 className="w-3.5 h-3.5" />
//                 </div>
//               </div>
//               <span className="text-2xl font-black text-slate-900 group-hover:text-amber-800 transition-colors">{data?.totalOwners || 0}</span>
//               <p className="text-[10px] text-slate-400 font-semibold mt-1 m-0">Registered Businesses</p>
//             </div>

//             <div
//               onClick={() => navigate('/superadmin/owners?status=active')}
//               className="group bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
//             >
//               <div className="flex items-center justify-between text-slate-500 mb-2">
//                 <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Owners</span>
//                 <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 group-hover:scale-110 transition-transform">
//                   <CheckCircle className="w-3.5 h-3.5" />
//                 </div>
//               </div>
//               <span className="text-2xl font-black text-emerald-600">{data?.activeOwners || 0}</span>
//               <p className="text-[10px] text-slate-400 font-semibold mt-1 m-0">Live & Operating</p>
//             </div>

//             <div
//               onClick={() => navigate('/superadmin/subscriptions?status=trial')}
//               className="group bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
//             >
//               <div className="flex items-center justify-between text-slate-500 mb-2">
//                 <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">In 60D Trial</span>
//                 <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 group-hover:scale-110 transition-transform">
//                   <Clock className="w-3.5 h-3.5" />
//                 </div>
//               </div>
//               <span className="text-2xl font-black text-amber-600">{data?.trialOwners || 0}</span>
//               <p className="text-[10px] text-slate-400 font-semibold mt-1 m-0">Evaluation Tier</p>
//             </div>

//             <div
//               onClick={() => navigate('/superadmin/subscriptions?status=expired')}
//               className="group bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-rose-400 hover:shadow-md transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
//             >
//               <div className="flex items-center justify-between text-slate-500 mb-2">
//                 <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Expired Trials</span>
//                 <div className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/60 group-hover:scale-110 transition-transform">
//                   <AlertCircle className="w-3.5 h-3.5" />
//                 </div>
//               </div>
//               <span className="text-2xl font-black text-rose-600">{data?.expiredOwners || 0}</span>
//               <p className="text-[10px] text-slate-400 font-semibold mt-1 m-0">Needs Plan Activation</p>
//             </div>

//             <div
//               onClick={() => navigate('/superadmin/owners?status=suspended')}
//               className="group bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-purple-400 hover:shadow-md transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
//             >
//               <div className="flex items-center justify-between text-slate-500 mb-2">
//                 <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Suspended</span>
//                 <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-200/60 group-hover:scale-110 transition-transform">
//                   <XCircle className="w-3.5 h-3.5" />
//                 </div>
//               </div>
//               <span className="text-2xl font-black text-purple-600">{data?.suspendedOwners || 0}</span>
//               <p className="text-[10px] text-slate-400 font-semibold mt-1 m-0">Administrative Lock</p>
//             </div>

//             <div
//               onClick={() => navigate('/superadmin/owners')}
//               className="group bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
//             >
//               <div className="flex items-center justify-between text-slate-500 mb-2">
//                 <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Staff</span>
//                 <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/60 group-hover:scale-110 transition-transform">
//                   <Users className="w-3.5 h-3.5" />
//                 </div>
//               </div>
//               <span className="text-2xl font-black text-blue-600">{data?.totalEmployees || 0}</span>
//               <p className="text-[10px] text-slate-400 font-semibold mt-1 m-0">Tenant Employees</p>
//             </div>
//           </div>

//           {/* Visual Charts & Breakdown - Fully Mobile-Responsive */}
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
//             {/* Revenue Trend Chart */}
//             <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
//               {/* Chart Header */}
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3 sm:mb-4">
//                 <div>
//                   <div className="flex items-center gap-2">
//                     <h3 className="text-sm font-black text-slate-900 m-0">Monthly Revenue Collection Trend</h3>
//                     <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
//                       Past 6 Months
//                     </span>
//                   </div>
//                   <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 m-0 font-medium">
//                     Confirmed subscription receipts telemetry
//                   </p>
//                 </div>
//                 <button
//                   onClick={() => navigate('/superadmin/revenue')}
//                   className="text-xs text-amber-700 hover:text-amber-800 hover:underline flex items-center gap-1 font-bold self-start sm:self-auto"
//                 >
//                   View Details <ArrowUpRight className="w-3.5 h-3.5" />
//                 </button>
//               </div>

//               {/* Bar visualization with responsive layout & baseline grid */}
//               <div className="relative pt-6 pb-2">
//                 {/* Background Dotted Guideline Grids */}
//                 <div className="absolute inset-x-0 top-8 bottom-8 flex flex-col justify-between pointer-events-none opacity-30">
//                   <div className="border-b border-dashed border-slate-300 w-full" />
//                   <div className="border-b border-dashed border-slate-300 w-full" />
//                   <div className="border-b border-dashed border-slate-300 w-full" />
//                   <div className="border-b border-slate-300 w-full" />
//                 </div>

//                 {/* Bars Container: Smooth Touch Scroll on Small Screens */}
//                 <div className="overflow-x-auto pb-1 scrollbar-none">
//                   <div className="h-56 sm:h-64 flex items-end justify-between gap-1.5 xs:gap-2 sm:gap-4 min-w-[280px] px-1 relative z-10">
//                     {charts?.monthlyRevenueChart?.labels?.map((label, idx) => {
//                       const rev = charts.monthlyRevenueChart.revenues[idx] || 0;
//                       const maxRev = Math.max(...(charts.monthlyRevenueChart.revenues || [0]), 1);
//                       const heightPercent = Math.max(14, Math.round((rev / maxRev) * 100));

//                       return (
//                         <div
//                           key={label}
//                           className="flex-1 flex flex-col items-center gap-1.5 sm:gap-2 h-full justify-end group cursor-pointer"
//                         >
//                           {/* Amount Badge: Compact on phone screen, Full on desktop / hover */}
//                           <div className="text-[9px] sm:text-[11px] font-black text-amber-900 bg-amber-50/90 group-hover:bg-amber-100 px-1 sm:px-2 py-0.5 rounded border border-amber-200/90 shadow-2xs transition-all group-hover:scale-105 whitespace-nowrap">
//                             <span className="sm:hidden">{formatCompactCurrency(rev)}</span>
//                             <span className="hidden sm:inline">{formatCurrency(rev)}</span>
//                           </div>

//                           {/* Bar Column with Touch-friendly styling */}
//                           <div
//                             style={{ height: `${heightPercent}%` }}
//                             className="w-full max-w-[28px] xs:max-w-[34px] sm:max-w-[48px] rounded-t-lg sm:rounded-t-xl bg-gradient-to-t from-amber-500 via-amber-400 to-yellow-400 group-hover:from-amber-600 group-hover:to-yellow-300 transition-all shadow-xs group-hover:shadow-md"
//                           />

//                           {/* Month Label */}
//                           <span className="text-[10px] sm:text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors truncate max-w-[42px] sm:max-w-none text-center">
//                             {label}
//                           </span>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Subscription Distribution */}
//             <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
//               <div>
//                 <div className="flex items-center justify-between">
//                   <h3 className="text-sm font-black text-slate-900 m-0">Subscription Breakdown</h3>
//                   <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
//                     {data?.totalOwners || 0} Total
//                   </span>
//                 </div>
//                 <p className="text-xs text-slate-500 mt-0.5 m-0 font-medium">Active tenant subscription states</p>

//                 <div className="mt-5 space-y-3.5 sm:space-y-4">
//                   <div>
//                     <div className="flex justify-between text-xs font-semibold mb-1.5">
//                       <span className="text-amber-800 font-bold flex items-center gap-1.5">
//                         <span className="w-2 h-2 rounded-full bg-amber-500" />
//                         Active 60-Day Trials
//                       </span>
//                       <span className="text-slate-900 font-black">{charts?.subscriptionDistribution?.trial || 0}</span>
//                     </div>
//                     <div className="h-2 sm:h-2.5 rounded-full bg-slate-100 overflow-hidden">
//                       <div
//                         style={{ width: `${Math.min(100, ((charts?.subscriptionDistribution?.trial || 0) / (data?.totalOwners || 1)) * 100)}%` }}
//                         className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <div className="flex justify-between text-xs font-semibold mb-1.5">
//                       <span className="text-emerald-800 font-bold flex items-center gap-1.5">
//                         <span className="w-2 h-2 rounded-full bg-emerald-500" />
//                         Paid Subscriptions
//                       </span>
//                       <span className="text-slate-900 font-black">{charts?.subscriptionDistribution?.active || 0}</span>
//                     </div>
//                     <div className="h-2 sm:h-2.5 rounded-full bg-slate-100 overflow-hidden">
//                       <div
//                         style={{ width: `${Math.min(100, ((charts?.subscriptionDistribution?.active || 0) / (data?.totalOwners || 1)) * 100)}%` }}
//                         className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-500"
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <div className="flex justify-between text-xs font-semibold mb-1.5">
//                       <span className="text-rose-800 font-bold flex items-center gap-1.5">
//                         <span className="w-2 h-2 rounded-full bg-rose-500" />
//                         Expired Subscriptions
//                       </span>
//                       <span className="text-slate-900 font-black">{charts?.subscriptionDistribution?.expired || 0}</span>
//                     </div>
//                     <div className="h-2 sm:h-2.5 rounded-full bg-slate-100 overflow-hidden">
//                       <div
//                         style={{ width: `${Math.min(100, ((charts?.subscriptionDistribution?.expired || 0) / (data?.totalOwners || 1)) * 100)}%` }}
//                         className="h-full bg-gradient-to-r from-rose-400 to-rose-500 rounded-full transition-all duration-500"
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <div className="flex justify-between text-xs font-semibold mb-1.5">
//                       <span className="text-purple-800 font-bold flex items-center gap-1.5">
//                         <span className="w-2 h-2 rounded-full bg-purple-500" />
//                         Suspended Businesses
//                       </span>
//                       <span className="text-slate-900 font-black">{charts?.subscriptionDistribution?.suspended || 0}</span>
//                     </div>
//                     <div className="h-2 sm:h-2.5 rounded-full bg-slate-100 overflow-hidden">
//                       <div
//                         style={{ width: `${Math.min(100, ((charts?.subscriptionDistribution?.suspended || 0) / (data?.totalOwners || 1)) * 100)}%` }}
//                         className="h-full bg-gradient-to-r from-purple-400 to-purple-500 rounded-full transition-all duration-500"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="pt-5 sm:pt-6 border-t border-slate-100 mt-4">
//                 <button
//                   onClick={() => navigate('/superadmin/subscriptions')}
//                   className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 hover:border-amber-300 transition-all shadow-xs active:scale-95"
//                 >
//                   Manage All Subscriptions & Trials
//                 </button>
//               </div>
//             </div>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import {
  Building2,
  Users,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  DollarSign,
  ArrowUpRight,
  RefreshCw,
  PlusCircle,
  Receipt,
} from 'lucide-react';
import { Select, Spin, message } from 'antd';

/* Static class maps so Tailwind keeps them */
const ICON_THEMES = {
  amber: 'bg-amber-100 text-amber-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  violet: 'bg-violet-100 text-violet-700',
  blue: 'bg-blue-100 text-blue-700',
  rose: 'bg-rose-100 text-rose-700',
  purple: 'bg-purple-100 text-purple-700',
  slate: 'bg-slate-100 text-slate-700',
};

const ACCENT_BAR = {
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  violet: 'bg-violet-500',
  blue: 'bg-blue-500',
};

const SUB_ROWS = [
  { key: 'trial', label: 'Active 60-Day Trials', dot: 'bg-amber-500', bar: 'bg-amber-500' },
  { key: 'active', label: 'Paid Subscriptions', dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  { key: 'expired', label: 'Expired Subscriptions', dot: 'bg-rose-500', bar: 'bg-rose-500' },
  { key: 'suspended', label: 'Suspended Businesses', dot: 'bg-purple-500', bar: 'bg-purple-500' },
];

const KpiCard = ({ title, value, subValue, icon: Icon, theme, onClick }) => (
  <div
    onClick={onClick}
    className="group relative overflow-hidden bg-white border border-slate-200 rounded-2xl p-5 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
  >
    <div className={`absolute left-0 top-0 h-full w-1 ${ACCENT_BAR[theme]}`} />
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500 m-0">{title}</p>
        <p className="text-2xl font-black text-slate-900 mt-2 mb-0 tracking-tight truncate">{value}</p>
        <p className="text-[11px] font-medium text-slate-500 mt-1.5 mb-0">{subValue}</p>
      </div>
      <div className={`p-2.5 rounded-xl ${ICON_THEMES[theme]} group-hover:scale-105 transition-transform`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  </div>
);

const QuickCard = ({ title, value, hint, icon: Icon, theme, onClick }) => (
  <div
    onClick={onClick}
    className="group bg-white border border-slate-200 rounded-2xl p-4 cursor-pointer shadow-sm hover:border-slate-300 hover:shadow-md transition-all"
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-[11px] font-semibold text-slate-500">{title}</span>
      <div className={`p-1.5 rounded-lg ${ICON_THEMES[theme]}`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
    </div>
    <span className="text-2xl font-black text-slate-900">{value}</span>
    <p className="text-[11px] text-slate-400 font-medium mt-1 m-0">{hint}</p>
  </div>
);

export const SuperAdminDashboard = () => {
  const [range, setRange] = useState('this_month');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [charts, setCharts] = useState(null);

  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [kpiRes, chartRes] = await Promise.all([
        superAdminApi.get(`/dashboard/kpis?range=${range}`),
        superAdminApi.get('/dashboard/charts'),
      ]);
      if (kpiRes.data.success) setData(kpiRes.data.data.kpis);
      if (chartRes.data.success) setCharts(chartRes.data.data);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatCompactCurrency = (amount) => {
    if (!amount) return '₹0';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}k`;
    return `₹${amount}`;
  };

  const revenues = charts?.monthlyRevenueChart?.revenues || [];
  const maxRev = Math.max(...revenues, 1);
  const totalOwners = data?.totalOwners || 1;

  return (
    <div className="space-y-6">
      {/* Hero: the one bold element */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 sm:p-7 shadow-md">
        <div className="absolute -top-16 -right-10 w-64 h-64 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight m-0">
              Platform Performance Dashboard
            </h2>
            <p className="text-sm text-slate-300 mt-2 m-0 font-medium max-w-2xl leading-relaxed">
              Real-time multi-tenant telemetry: monitor 60-day tenant evaluations, incoming UPI/Bank revenues, Meta lead webhook syncs, and administrative audit provenance.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <Select
              value={range}
              onChange={setRange}
              className="w-36 font-semibold"
              options={[
                { value: 'today', label: 'Today' },
                { value: 'last_7_days', label: 'Last 7 Days' },
                { value: 'this_month', label: 'This Month' },
                { value: 'last_month', label: 'Last Month' },
                { value: 'this_year', label: 'This Year' },
              ]}
            />
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => navigate('/superadmin/payments?action=record')}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-xs flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4" /> Record Payment
            </button>
          </div>
        </div>
      </div>

      {loading && !data ? (
        <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Spin size="large" />
          <p className="mt-3 text-xs text-slate-500 font-semibold">Loading real-time analytics...</p>
        </div>
      ) : (
        <>
          {/* Revenue KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Total Confirmed Revenue"
              value={formatCurrency(data?.totalRevenue)}
              subValue={`${data?.totalConfirmedPayments || 0} Paid Invoices`}
              icon={DollarSign}
              theme="amber"
              onClick={() => navigate('/superadmin/revenue')}
            />
            <KpiCard
              title="Monthly Collections"
              value={formatCurrency(data?.monthlyRevenue)}
              subValue="Current Billing Cycle"
              icon={TrendingUp}
              theme="emerald"
              onClick={() => navigate('/superadmin/payments')}
            />
            <KpiCard
              title="Active 60-Day Trials"
              value={`${data?.trialOwners || 0} Businesses`}
              subValue="Evaluation Tier Active"
              icon={Clock}
              theme="violet"
              onClick={() => navigate('/superadmin/subscriptions?status=trial')}
            />
            <KpiCard
              title="Net Retained Capital"
              value={formatCurrency(data?.netRevenue)}
              subValue={`Refunded: ${formatCurrency(data?.refundedAmount)}`}
              icon={Receipt}
              theme="blue"
              onClick={() => navigate('/superadmin/revenue')}
            />
          </div>

          {/* Tenant status */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <QuickCard title="Total Tenants" value={data?.totalOwners || 0} hint="Registered Businesses" icon={Building2} theme="slate" onClick={() => navigate('/superadmin/owners')} />
            <QuickCard title="Active Owners" value={data?.activeOwners || 0} hint="Live & Operating" icon={CheckCircle} theme="emerald" onClick={() => navigate('/superadmin/owners?status=active')} />
            <QuickCard title="In 60D Trial" value={data?.trialOwners || 0} hint="Evaluation Tier" icon={Clock} theme="amber" onClick={() => navigate('/superadmin/subscriptions?status=trial')} />
            <QuickCard title="Expired Trials" value={data?.expiredOwners || 0} hint="Needs Plan Activation" icon={AlertCircle} theme="rose" onClick={() => navigate('/superadmin/subscriptions?status=expired')} />
            <QuickCard title="Suspended" value={data?.suspendedOwners || 0} hint="Administrative Lock" icon={XCircle} theme="purple" onClick={() => navigate('/superadmin/owners?status=suspended')} />
            <QuickCard title="Total Staff" value={data?.totalEmployees || 0} hint="Tenant Employees" icon={Users} theme="blue" onClick={() => navigate('/superadmin/owners')} />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-black text-slate-900 m-0">Monthly Revenue Collection Trend</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      Past 6 Months
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 m-0 font-medium">Confirmed subscription receipts</p>
                </div>
                <button
                  onClick={() => navigate('/superadmin/revenue')}
                  className="text-xs text-amber-700 hover:text-amber-800 flex items-center gap-1 font-bold self-start sm:self-auto"
                >
                  View Details <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative pt-6 pb-2">
                <div className="absolute inset-x-0 top-8 bottom-8 flex flex-col justify-between pointer-events-none opacity-40">
                  <div className="border-b border-dashed border-slate-300 w-full" />
                  <div className="border-b border-dashed border-slate-300 w-full" />
                  <div className="border-b border-dashed border-slate-300 w-full" />
                  <div className="border-b border-slate-300 w-full" />
                </div>

                <div className="overflow-x-auto pb-1">
                  <div className="h-56 sm:h-64 flex items-end justify-between gap-2 sm:gap-4 min-w-[280px] px-1 relative z-10">
                    {charts?.monthlyRevenueChart?.labels?.map((label, idx) => {
                      const rev = revenues[idx] || 0;
                      const heightPercent = Math.max(14, Math.round((rev / maxRev) * 100));
                      return (
                        <div key={label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer">
                          <div className="text-[9px] sm:text-[11px] font-bold text-slate-700 bg-white px-1.5 sm:px-2 py-0.5 rounded-md border border-slate-200 shadow-sm whitespace-nowrap">
                            <span className="sm:hidden">{formatCompactCurrency(rev)}</span>
                            <span className="hidden sm:inline">{formatCurrency(rev)}</span>
                          </div>
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className="w-full max-w-[30px] sm:max-w-[48px] rounded-t-lg bg-gradient-to-t from-amber-500 to-amber-300 group-hover:from-amber-600 group-hover:to-amber-400 transition-all"
                          />
                          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 group-hover:text-slate-900 transition-colors truncate max-w-[42px] sm:max-w-none text-center">
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900 m-0">Subscription Breakdown</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {data?.totalOwners || 0} Total
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 m-0 font-medium">Active tenant subscription states</p>

                <div className="mt-5 space-y-4">
                  {SUB_ROWS.map((row) => {
                    const count = charts?.subscriptionDistribution?.[row.key] || 0;
                    const pct = Math.min(100, (count / totalOwners) * 100);
                    return (
                      <div key={row.key}>
                        <div className="flex justify-between text-xs font-semibold mb-1.5">
                          <span className="text-slate-700 flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${row.dot}`} />
                            {row.label}
                          </span>
                          <span className="text-slate-900 font-black">{count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div style={{ width: `${pct}%` }} className={`h-full ${row.bar} rounded-full transition-all duration-500`} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100">
                <button
                  onClick={() => navigate('/superadmin/subscriptions')}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all active:scale-95"
                >
                  Manage All Subscriptions & Trials
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};