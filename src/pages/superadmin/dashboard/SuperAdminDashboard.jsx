import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import superAdminApi from '../../../services/superAdminApi';
import { ProfileAvatar } from '../../../components/common/ProfileAvatar';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { formatDateIST, formatCurrencyINR } from '../../../utils/assetUrl';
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
  UserPlus,
  ShieldCheck,
  CreditCard,
  BarChart3,
  Sliders,
  Award,
} from 'lucide-react';
import { Select, Alert, Skeleton, Empty } from 'antd';

const ICON_THEMES = {
  amber: 'bg-[#FCF8EF] text-[#8C671D] border border-[#DEC07A]/60',
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  violet: 'bg-violet-50 text-violet-700 border border-violet-200',
  blue: 'bg-blue-50 text-blue-700 border border-blue-200',
  rose: 'bg-rose-50 text-rose-700 border border-rose-200',
  navy: 'bg-[#0F172A] text-[#DEC07A] border border-[#DEC07A]/40',
};

const SUB_ROWS = [
  { key: 'active', label: 'Active Subscriptions', dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  { key: 'trial', label: 'Trial Accounts', dot: 'bg-amber-500', bar: 'bg-amber-500' },
  { key: 'expired', label: 'Expired Subscriptions', dot: 'bg-rose-500', bar: 'bg-rose-500' },
  { key: 'pending', label: 'Payment Pending', dot: 'bg-sky-500', bar: 'bg-sky-500' },
  { key: 'suspended', label: 'Suspended Businesses', dot: 'bg-slate-500', bar: 'bg-slate-500' },
];

const KpiCard = ({ title, value, subValue, icon: Icon, theme, onClick }) => (
  <motion.div
    whileHover={{ y: -2 }}
    transition={{ duration: 0.15 }}
    onClick={onClick}
    className="group bg-white border border-[#E8E2D5] rounded-xl p-4 cursor-pointer shadow-card hover:border-[#DEC07A] transition-colors"
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#667085] m-0">
          {title}
        </p>
        <p className="text-xl sm:text-2xl font-extrabold text-[#182230] mt-1.5 mb-0 tracking-tight truncate">
          {value}
        </p>
        <p className="text-[11px] font-medium text-[#737373] mt-1 mb-0 truncate">{subValue}</p>
      </div>
      <div className={`p-2.5 rounded-xl shrink-0 ${ICON_THEMES[theme] || ICON_THEMES.amber}`}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
  </motion.div>
);

export const SuperAdminDashboard = () => {
  const [range, setRange] = useState('this_month');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [data, setData] = useState(null);
  const [recentOwners, setRecentOwners] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [charts, setCharts] = useState(null);

  const navigate = useNavigate();

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const [kpiRes, chartRes] = await Promise.all([
        superAdminApi.get(`/dashboard/kpis?range=${range}`),
        superAdminApi.get(`/dashboard/charts?datePreset=${range}`),
      ]);

      if (kpiRes.data?.success) {
        setData(kpiRes.data.data?.kpis || null);
        setRecentOwners(kpiRes.data.data?.recentOwners || []);
        setRecentRequests(kpiRes.data.data?.recentPaymentRequests || []);
        setRecentTransactions(kpiRes.data.data?.recentTransactions || []);
      }
      if (chartRes.data?.success) {
        setCharts(chartRes.data.data || null);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to load Super Admin dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const formatCompactCurrency = (amount) => {
    if (!amount) return '₹0';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}k`;
    return `₹${amount}`;
  };

  const revenues = charts?.monthlyRevenueChart?.revenues || [];
  const maxRev = Math.max(...revenues, 1);
  const regCounts = charts?.registrationTrendChart?.counts || [];
  const maxReg = Math.max(...regCounts, 1);
  const totalOwnersDenominator = data?.totalOwners || 1;

  const quickLinks = [
    { label: 'Owner Management', path: '/superadmin/owners', icon: Building2 },
    { label: 'User & Roles', path: '/superadmin/users', icon: Users },
    { label: 'Payment Requests', path: '/superadmin/payments', icon: Receipt },
    { label: 'Subscriptions', path: '/superadmin/subscriptions', icon: ShieldCheck },
    { label: 'Transactions', path: '/superadmin/transactions', icon: CreditCard },
    { label: 'Reports & Analytics', path: '/superadmin/reports', icon: BarChart3 },
    { label: 'System Settings', path: '/superadmin/settings/subscription', icon: Sliders },
  ];

  return (
    <div className="space-y-6">
      {/* Header Control Bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-xl bg-[#0F172A] border border-[#DEC07A]/30 p-5 sm:p-6 shadow-md text-white"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-1 self-stretch rounded-full bg-gradient-to-b from-[#F3DFAA] via-[#D6B46A] to-[#8C671D] shrink-0" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D6B46A]">
                  Founder &bull; LevoraLead
                </span>
                <span className="h-3 w-px bg-[#DEC07A]/35 hidden sm:inline-block" />
                <span className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.1em] text-[#F8E7B9]">
                  Mr. Sakthivel Rajendran
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight m-0 leading-tight">
                Platform Operations &amp; Overall Control
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <Select
              value={range}
              onChange={setRange}
              className="w-36 font-semibold"
              options={[
                { value: 'all_time', label: 'All Time' },
                { value: 'today', label: 'Today' },
                { value: 'yesterday', label: 'Yesterday' },
                { value: 'this_week', label: 'This Week' },
                { value: 'this_month', label: 'This Month' },
                { value: 'last_month', label: 'Last Month' },
                { value: 'this_year', label: 'This Year' },
              ]}
            />
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="p-2.5 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors"
              title="Refresh Dashboard"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => navigate('/superadmin/payments?action=record')}
              className="px-4 py-2 rounded-lg bg-[#D6B46A] hover:bg-[#C5A257] text-[#0F172A] font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <PlusCircle className="w-4 h-4" /> Record Payment
            </button>
          </div>
        </div>
      </motion.div>

      {errorMsg && (
        <Alert
          type="error"
          showIcon
          message="Dashboard Data Error"
          description={errorMsg}
          action={
            <button
              onClick={fetchDashboardData}
              className="px-3 py-1 rounded bg-rose-600 text-white text-xs font-bold"
            >
              Retry
            </button>
          }
        />
      )}

      {loading && !data ? (
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 space-y-6">
          <Skeleton active paragraph={{ rows: 2 }} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="p-4 rounded-xl border border-slate-100">
                <Skeleton active paragraph={{ rows: 1 }} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Primary Overview Metrics (All Requested Backend Metrics) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <KpiCard
              title="Total Owners"
              value={data?.totalOwners ?? 0}
              subValue={`${data?.activeOwners ?? 0} Active • ${data?.suspendedOwners ?? 0} Blocked`}
              icon={Building2}
              theme="navy"
              onClick={() => navigate('/superadmin/owners')}
            />
            <KpiCard
              title="Total Employees"
              value={data?.totalEmployees ?? 0}
              subValue={`${data?.totalUsers ?? 0} Total Platform Users`}
              icon={Users}
              theme="blue"
              onClick={() => navigate('/superadmin/users')}
            />
            <KpiCard
              title="Active Subscriptions"
              value={data?.activeSubscriptions ?? 0}
              subValue="Paid Active Plans"
              icon={CheckCircle}
              theme="emerald"
              onClick={() => navigate('/superadmin/subscriptions?status=active')}
            />
            <KpiCard
              title="Trial Accounts"
              value={data?.trialOwners ?? 0}
              subValue="Active Evaluation Tier"
              icon={Clock}
              theme="amber"
              onClick={() => navigate('/superadmin/subscriptions?status=trial')}
            />
            <KpiCard
              title="Expired Subscriptions"
              value={data?.expiredOwners ?? 0}
              subValue="Requires Renewal"
              icon={AlertCircle}
              theme="rose"
              onClick={() => navigate('/superadmin/subscriptions?status=expired')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <KpiCard
              title="Pending Payment Requests"
              value={data?.pendingCount ?? 0}
              subValue={`${formatCurrencyINR(data?.pendingAmount)} awaiting review`}
              icon={Receipt}
              theme="amber"
              onClick={() => navigate('/superadmin/payments?status=pending')}
            />
            <KpiCard
              title="Approved Payments"
              value={data?.totalConfirmedPayments ?? 0}
              subValue={`Confirmed: ${formatCurrencyINR(data?.totalRevenue)}`}
              icon={DollarSign}
              theme="emerald"
              onClick={() => navigate('/superadmin/transactions?status=confirmed')}
            />
            <KpiCard
              title="Rejected Payments"
              value={data?.rejectedCount ?? 0}
              subValue={`${formatCurrencyINR(data?.rejectedAmount)} rejected/failed`}
              icon={XCircle}
              theme="rose"
              onClick={() => navigate('/superadmin/payments?status=rejected')}
            />
            <KpiCard
              title="New Owner Registrations"
              value={data?.newOwnersCount ?? 0}
              subValue={`Today: ${data?.newOwnersToday ?? 0} • Month: ${data?.newOwnersThisMonth ?? 0}`}
              icon={UserPlus}
              theme="violet"
              onClick={() => navigate('/superadmin/onboarding')}
            />
            <KpiCard
              title="Range Revenue"
              value={formatCurrencyINR(data?.rangeRevenue)}
              subValue={`${data?.rangeConfirmedCount ?? 0} approved in period`}
              icon={TrendingUp}
              theme="navy"
              onClick={() => navigate('/superadmin/revenue')}
            />
          </div>

          {/* Quick Navigation Bar */}
          <div className="bg-white border border-[#E8E2D5] rounded-xl p-4 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#667085] m-0">
                Quick Module Navigation
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {quickLinks.map((q) => {
                const QIcon = q.icon;
                return (
                  <button
                    key={q.path}
                    onClick={() => navigate(q.path)}
                    className="px-3 py-2 rounded-lg bg-[#FCF8EF] hover:bg-[#F5EBD3] border border-[#E8E2D5] hover:border-[#DEC07A] text-[#182230] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <QIcon className="w-3.5 h-3.5 text-[#B88A2E]" />
                    {q.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Charts Row: Revenue Trend, Registration Activity, Subscription Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Revenue Trend */}
            <div className="bg-white border border-[#E8E2D5] rounded-xl p-5 shadow-card flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#182230] m-0">Recent Payment Activity</h3>
                  <p className="text-[11px] text-[#667085] m-0 mt-0.5">Approved monthly collections (6 months)</p>
                </div>
                <button
                  onClick={() => navigate('/superadmin/revenue')}
                  className="text-xs font-bold text-[#8C671D] hover:underline inline-flex items-center gap-1"
                >
                  Details <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="h-48 flex items-end justify-between gap-2 pt-4">
                {(charts?.monthlyRevenueChart?.labels || []).map((label, idx) => {
                  const rev = revenues[idx] || 0;
                  const pct = rev > 0 ? Math.max(12, Math.round((rev / maxRev) * 100)) : 4;
                  return (
                    <div key={label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-bold text-[#182230]">
                        {formatCompactCurrency(rev)}
                      </span>
                      <div
                        style={{ height: `${pct}%` }}
                        className="w-full max-w-[34px] rounded-t-md bg-gradient-to-t from-[#B88A2E] to-[#DEC07A]"
                      />
                      <span className="text-[10px] font-semibold text-[#667085]">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Owner Registration Activity */}
            <div className="bg-white border border-[#E8E2D5] rounded-xl p-5 shadow-card flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#182230] m-0">Owner Registration Activity</h3>
                  <p className="text-[11px] text-[#667085] m-0 mt-0.5">Monthly new Owner signups (6 months)</p>
                </div>
                <button
                  onClick={() => navigate('/superadmin/owners')}
                  className="text-xs font-bold text-[#8C671D] hover:underline inline-flex items-center gap-1"
                >
                  Owners <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="h-48 flex items-end justify-between gap-2 pt-4">
                {(charts?.registrationTrendChart?.labels || []).map((label, idx) => {
                  const cnt = regCounts[idx] || 0;
                  const pct = cnt > 0 ? Math.max(12, Math.round((cnt / maxReg) * 100)) : 4;
                  return (
                    <div key={label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-bold text-[#182230]">{cnt}</span>
                      <div
                        style={{ height: `${pct}%` }}
                        className="w-full max-w-[34px] rounded-t-md bg-[#0F172A]"
                      />
                      <span className="text-[10px] font-semibold text-[#667085]">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Subscription Distribution */}
            <div className="bg-white border border-[#E8E2D5] rounded-xl p-5 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#182230] m-0">Subscription Status Distribution</h3>
                    <p className="text-[11px] text-[#667085] m-0 mt-0.5">Across {data?.totalOwners ?? 0} Owners</p>
                  </div>
                </div>
                <div className="space-y-3 mt-3">
                  {SUB_ROWS.map((row) => {
                    const count = charts?.subscriptionDistribution?.[row.key] || 0;
                    const pct = Math.min(100, Math.round((count / totalOwnersDenominator) * 100));
                    return (
                      <div key={row.key}>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-[#182230] flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${row.dot}`} />
                            {row.label}
                          </span>
                          <span className="font-extrabold text-[#182230]">{count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div style={{ width: `${pct}%` }} className={`h-full ${row.bar} rounded-full`} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => navigate('/superadmin/subscriptions')}
                className="mt-4 w-full py-2 px-3 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-[#DEC07A] text-xs font-bold transition-colors"
              >
                Manage Subscriptions
              </button>
            </div>
          </div>

          {/* Recent Lists: Registrations, Pending Requests, Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Recent Owner Registrations */}
            <div className="bg-white border border-[#E8E2D5] rounded-xl shadow-card overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-[#E8E2D5] bg-[#FCF8EF] flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8C671D] m-0">
                  Recent Owner Registrations
                </h3>
                <button
                  onClick={() => navigate('/superadmin/owners')}
                  className="text-[11px] font-bold text-[#8C671D] hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {recentOwners.length === 0 ? (
                  <div className="p-6 text-center">
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No recent registrations" />
                  </div>
                ) : (
                  recentOwners.map((owner) => (
                    <div
                      key={owner.id}
                      onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                      className="p-3.5 hover:bg-[#FCF8EF]/60 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ProfileAvatar src={owner.ownerAvatar} name={owner.ownerName} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#182230] m-0 truncate">{owner.ownerName}</p>
                          <p className="text-[11px] text-[#667085] m-0 truncate">{owner.businessName}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <StatusBadge status={owner.subscriptionStatus} />
                        <span className="block text-[10px] text-[#737373] mt-1">
                          {formatDateIST(owner.registrationDate)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Payment Requests */}
            <div className="bg-white border border-[#E8E2D5] rounded-xl shadow-card overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-[#E8E2D5] bg-[#FCF8EF] flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8C671D] m-0">
                  Recent Payment Requests
                </h3>
                <button
                  onClick={() => navigate('/superadmin/payments')}
                  className="text-[11px] font-bold text-[#8C671D] hover:underline"
                >
                  Review All
                </button>
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {recentRequests.length === 0 ? (
                  <div className="p-6 text-center">
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No pending payment requests" />
                  </div>
                ) : (
                  recentRequests.map((req) => {
                    const name = req.ownerId
                      ? `${req.ownerId.firstName} ${req.ownerId.lastName}`.trim()
                      : 'Owner';
                    return (
                      <div
                        key={req._id}
                        onClick={() => navigate('/superadmin/payments?status=pending')}
                        className="p-3.5 hover:bg-[#FCF8EF]/60 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ProfileAvatar src={req.ownerId?.avatar} name={name} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#182230] m-0 truncate">
                              {req.organizationId?.name || name}
                            </p>
                            <p className="text-[11px] font-mono text-[#667085] m-0 truncate">
                              UTR: {req.transactionReference || req.paymentReference}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-extrabold text-[#182230] m-0">
                            {formatCurrencyINR(req.amount)}
                          </p>
                          <StatusBadge status={req.status} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white border border-[#E8E2D5] rounded-xl shadow-card overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-[#E8E2D5] bg-[#FCF8EF] flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8C671D] m-0">
                  Recent Transactions
                </h3>
                <button
                  onClick={() => navigate('/superadmin/transactions')}
                  className="text-[11px] font-bold text-[#8C671D] hover:underline"
                >
                  All Transactions
                </button>
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {recentTransactions.length === 0 ? (
                  <div className="p-6 text-center">
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No transactions recorded" />
                  </div>
                ) : (
                  recentTransactions.slice(0, 5).map((tx) => {
                    const name = tx.ownerId
                      ? `${tx.ownerId.firstName} ${tx.ownerId.lastName}`.trim()
                      : 'Owner';
                    return (
                      <div
                        key={tx._id}
                        onClick={() => navigate('/superadmin/transactions')}
                        className="p-3.5 hover:bg-[#FCF8EF]/60 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#182230] m-0 truncate">
                            {tx.organizationId?.name || name}
                          </p>
                          <p className="text-[11px] text-[#667085] m-0 truncate">
                            {tx.paymentMethod} • {formatDateIST(tx.paymentDate)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-extrabold text-[#182230] m-0">
                            {formatCurrencyINR(tx.amount)}
                          </p>
                          <StatusBadge status={tx.status} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Subtle Founder Identity Section */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3 }}
              whileHover={{ y: -1 }}
              className="rounded-xl bg-[#0F172A] border border-[#DEC07A]/40 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#DEC07A]/15 border border-[#DEC07A]/50 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5 text-[#DEC07A]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#DEC07A] m-0">
                    LevoraLead Founder
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-white m-0 mt-0.5 tracking-tight">
                    Mr. Sakthivel Rajendran
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-slate-300 sm:text-right">
                Enterprise Real Estate SaaS &amp; Automation Operating Platform
              </span>
            </motion.div>
        </>
      )}
    </div>
  );
};
