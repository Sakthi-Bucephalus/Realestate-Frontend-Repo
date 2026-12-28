import React, { useState, useEffect, useCallback } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatCard } from '../../../components/superadmin/StatCard';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import {
  DollarSign,
  TrendingUp,
  Clock,
  Receipt,
  RefreshCw,
  CreditCard,
  Wallet,
  Banknote,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { message, Spin } from 'antd';

export const RevenueAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [charts, setCharts] = useState(null);
  const [dateRangeInfo, setDateRangeInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');

  const fetchRevenueData = useCallback(async () => {
    if (datePreset === 'custom' && (!fromDate || !toDate)) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ datePreset });
      if (datePreset === 'monthly') {
        params.set('month', String(month));
        params.set('year', String(year));
      }
      if (datePreset === 'custom' && fromDate && toDate) {
        params.set('fromDate', fromDate);
        params.set('toDate', toDate);
      }

      const [kpiRes, chartRes] = await Promise.all([
        superAdminApi.get(`/dashboard/kpis?${params.toString()}`),
        superAdminApi.get(`/dashboard/charts?${params.toString()}`),
      ]);

      if (kpiRes.data.success) {
        setData(kpiRes.data.data.kpis);
        setDateRangeInfo(kpiRes.data.dateRange);
      }
      if (chartRes.data.success) setCharts(chartRes.data.data);
    } catch {
      message.error('Failed to load revenue analytics');
    } finally {
      setLoading(false);
    }
  }, [datePreset, month, year, fromDate, toDate]);

  useEffect(() => {
    if (datePreset !== 'custom') fetchRevenueData();
  }, [datePreset, month, year]);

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

  const getMethodIcon = (method) => {
    if (method === 'UPI') return <Wallet className="w-4 h-4 text-purple-600" />;
    if (method === 'Bank Transfer') return <CreditCard className="w-4 h-4 text-blue-600" />;
    return <Banknote className="w-4 h-4 text-emerald-600" />;
  };

  if (loading && !data) {
    return (
      <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
        <Spin size="large" />
        <p className="mt-2 text-xs text-slate-500 font-bold tracking-wider uppercase">Loading Revenue Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/90 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 m-0">Revenue &amp; Financial Analytics</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Approved revenue only (pending and rejected payments are strictly separated) • Asia/Kolkata
          </p>
        </div>
        <button
          onClick={fetchRevenueData}
          className="p-2 sm:p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
        </button>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <DateFilterBar
          datePreset={datePreset}
          onPresetChange={setDatePreset}
          month={month}
          year={year}
          onMonthYearChange={(m, y) => { setMonth(m); setYear(y); }}
          fromDate={fromDate}
          toDate={toDate}
          onCustomRangeChange={(f, t) => { setFromDate(f); setToDate(t); setCustomError(''); }}
          onApplyCustomRange={() => {
            if (!fromDate || !toDate) return setCustomError('Select both dates.');
            if (fromDate > toDate) return setCustomError('From Date cannot exceed To Date.');
            setCustomError('');
            fetchRevenueData();
          }}
          onClear={() => { setDatePreset('all_time'); setFromDate(''); setToDate(''); setCustomError(''); }}
          customError={customError}
        />

        {dateRangeInfo?.label && (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            Filter: {dateRangeInfo.label} ({data?.rangeConfirmedCount || 0} approved)
          </span>
        )}
      </div>

      {/* Primary Revenue KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Approved Revenue (Selected)"
          value={formatCurrency(data?.rangeRevenue)}
          subValue={`${data?.rangeConfirmedCount || 0} Approved Payments`}
          icon={DollarSign}
          color="gold"
        />
        <StatCard
          title="Daily Revenue (Today IST)"
          value={formatCurrency(data?.dailyRevenue)}
          subValue="Approved Today"
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard
          title="Monthly Revenue (MTD)"
          value={formatCurrency(data?.monthlyRevenue)}
          subValue="Current Calendar Month"
          icon={Receipt}
          color="blue"
        />
        <StatCard
          title="Yearly Revenue (YTD)"
          value={formatCurrency(data?.yearlyRevenue)}
          subValue={`Total Lifetime: ${formatCurrency(data?.totalRevenue)}`}
          icon={Receipt}
          color="violet"
        />
      </div>

      {/* Subscription & Conversion Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Paid Subscriptions</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">{data?.totalPaidSubscriptions ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">New Sub Revenue</span>
          <span className="text-xl font-black text-emerald-700 mt-1 block">{formatCurrency(data?.newSubscriptionRevenue)}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Renewal Revenue</span>
          <span className="text-xl font-black text-blue-700 mt-1 block">{formatCurrency(data?.renewalRevenue)}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Trial-to-Paid</span>
          <span className="text-xl font-black text-amber-700 mt-1 block">{data?.trialToPaidConversions ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Renewals Count</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">{data?.subscriptionRenewals ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Pending Amount (Unapproved)</span>
          <span className="text-xl font-black text-amber-700 mt-1 block">{formatCurrency(data?.pendingAmount)}</span>
        </div>
      </div>

      {/* Monthly Collection Trend Bar Chart */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 m-0">6-Month Approved Revenue Trend</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Approved Only
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 m-0 font-medium">
              Verified subscription collections
            </p>
          </div>
        </div>

        <div className="relative pt-6 pb-2">
          <div className="overflow-x-auto pb-1 scrollbar-none">
            <div className="h-56 sm:h-64 flex items-end justify-between gap-1.5 xs:gap-2 sm:gap-4 min-w-[280px] px-1 relative z-10">
              {charts?.monthlyRevenueChart?.labels?.map((label, idx) => {
                const rev = charts.monthlyRevenueChart.revenues[idx] || 0;
                const maxRev = Math.max(...(charts.monthlyRevenueChart.revenues || [0]), 1);
                const heightPercent = Math.max(14, Math.round((rev / maxRev) * 100));

                return (
                  <div
                    key={label}
                    className="flex-1 flex flex-col items-center gap-1.5 sm:gap-2 h-full justify-end group cursor-pointer"
                  >
                    <div className="text-[9px] sm:text-[11px] font-black text-amber-900 bg-amber-50/90 px-1 sm:px-2 py-0.5 rounded border border-amber-200/90 whitespace-nowrap">
                      <span className="sm:hidden">{formatCompactCurrency(rev)}</span>
                      <span className="hidden sm:inline">{formatCurrency(rev)}</span>
                    </div>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-[28px] xs:max-w-[34px] sm:max-w-[48px] rounded-t-lg sm:rounded-t-xl bg-gradient-to-t from-emerald-500 via-teal-400 to-emerald-400 transition-all shadow-xs"
                    />
                    <span className="text-[10px] sm:text-xs font-bold text-slate-600 truncate max-w-[42px] sm:max-w-none text-center">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 m-0 mb-4">Approved Payment Method Breakdown</h3>
          <div className="space-y-3">
            {(charts?.paymentMethodBreakdown || []).length === 0 ? (
              <p className="text-xs text-slate-400">No approved transactions in selected period.</p>
            ) : (
              (charts?.paymentMethodBreakdown || []).map((m) => (
                <div key={m.method} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">{getMethodIcon(m.method)}</div>
                    <div>
                      <span className="font-bold text-slate-900 text-xs">{m.method}</span>
                      <p className="text-[11px] text-slate-500 m-0 mt-0.5 font-medium">{m.count} approved transactions</p>
                    </div>
                  </div>
                  <span className="font-black text-emerald-600 text-sm bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {formatCurrency(m.total)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 m-0">Revenue vs Pending / Rejected</h3>
          <div className="space-y-3 text-xs text-slate-700">
            <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Total Approved Lifetime Revenue
              </span>
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                {formatCurrency(data?.totalRevenue)} ({data?.totalConfirmedPayments || 0})
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending Verification (Not in Revenue)
              </span>
              <span className="font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                {formatCurrency(data?.pendingAmount)} ({data?.pendingCount || 0})
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5 text-rose-600" /> Rejected / Failed Payments
              </span>
              <span className="font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200">
                {data?.rejectedCount || 0} Requests ({formatCurrency(data?.rejectedAmount)})
              </span>
            </div>
            <div className="flex justify-between items-center py-2.5">
              <span className="text-slate-500 font-medium">Net Retained Revenue (After Refunds)</span>
              <span className="font-black text-emerald-700 text-sm bg-emerald-50 px-3 py-1 rounded-md border border-emerald-200">
                {formatCurrency(data?.netRevenue)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
