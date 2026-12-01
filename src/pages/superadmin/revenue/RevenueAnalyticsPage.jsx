import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatCard } from '../../../components/superadmin/StatCard';
import { DollarSign, TrendingUp, Clock, Receipt, RefreshCw, ArrowUpRight, CreditCard, Wallet, Banknote } from 'lucide-react';
import { message, Spin } from 'antd';

export const RevenueAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      const [kpiRes, chartRes] = await Promise.all([
        superAdminApi.get('/dashboard/kpis?range=this_year'),
        superAdminApi.get('/dashboard/charts'),
      ]);

      if (kpiRes.data.success) setData(kpiRes.data.data.kpis);
      if (chartRes.data.success) setCharts(chartRes.data.data);
    } catch (err) {
      message.error('Failed to load revenue analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenueData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatCompactCurrency = (amount) => {
    if (!amount) return '₹0';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}k`;
    return `₹${amount}`;
  };

  if (loading) {
    return (
      <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
        <Spin size="large" />
        <p className="mt-2 text-xs text-slate-500 font-bold tracking-wider uppercase">Loading Revenue Data...</p>
      </div>
    );
  }

  const getMethodIcon = (method) => {
    if (method === 'UPI') return <Wallet className="w-4 h-4 text-purple-600" />;
    if (method === 'Bank Transfer') return <CreditCard className="w-4 h-4 text-blue-600" />;
    return <Banknote className="w-4 h-4 text-emerald-600" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/90 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 m-0">Revenue & Financial Analytics</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Confirmed subscription revenue, payment method distribution, and collection trends
          </p>
        </div>
        <button onClick={fetchRevenueData} className="p-2 sm:p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-xs">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard title="Total Lifetime Revenue" value={formatCurrency(data?.totalRevenue)} subValue="All Time Collections" icon={DollarSign} color="gold" />
        <StatCard title="Current Year Revenue" value={formatCurrency(data?.yearlyRevenue)} subValue="YTD Paid Invoices" icon={TrendingUp} color="emerald" />
        <StatCard title="Current Month Revenue" value={formatCurrency(data?.monthlyRevenue)} subValue="MTD Collections" icon={Receipt} color="blue" />
        <StatCard title="Net Collected Revenue" value={formatCurrency(data?.netRevenue)} subValue={`Refunded: ${formatCurrency(data?.refundedAmount)}`} icon={Receipt} color="violet" />
      </div>

      {/* Monthly Collection Trend Bar Chart (Fully Mobile-Responsive) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 m-0">6-Month Invoiced Revenue Velocity</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Live Data
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 m-0 font-medium">
              Confirmed tenant subscription inflows
            </p>
          </div>
        </div>

        <div className="relative pt-6 pb-2">
          {/* Guideline Grids */}
          <div className="absolute inset-x-0 top-8 bottom-8 flex flex-col justify-between pointer-events-none opacity-30">
            <div className="border-b border-dashed border-slate-300 w-full" />
            <div className="border-b border-dashed border-slate-300 w-full" />
            <div className="border-b border-dashed border-slate-300 w-full" />
            <div className="border-b border-slate-300 w-full" />
          </div>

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
                    <div className="text-[9px] sm:text-[11px] font-black text-amber-900 bg-amber-50/90 group-hover:bg-amber-100 px-1 sm:px-2 py-0.5 rounded border border-amber-200/90 shadow-2xs transition-all group-hover:scale-105 whitespace-nowrap">
                      <span className="sm:hidden">{formatCompactCurrency(rev)}</span>
                      <span className="hidden sm:inline">{formatCurrency(rev)}</span>
                    </div>

                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-[28px] xs:max-w-[34px] sm:max-w-[48px] rounded-t-lg sm:rounded-t-xl bg-gradient-to-t from-emerald-500 via-teal-400 to-emerald-400 group-hover:from-emerald-600 group-hover:to-teal-300 transition-all shadow-xs group-hover:shadow-md"
                    />

                    <span className="text-[10px] sm:text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors truncate max-w-[42px] sm:max-w-none text-center">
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
        {/* Payment Methods */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 m-0 mb-4">Payment Method Breakdown</h3>
          <div className="space-y-3">
            {(charts?.paymentMethodBreakdown || []).map((m) => (
              <div key={m.method} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between hover:bg-slate-100/80 transition-colors shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                    {getMethodIcon(m.method)}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 text-xs">{m.method}</span>
                    <p className="text-[11px] text-slate-500 m-0 mt-0.5 font-medium">{m.count} confirmed transactions</p>
                  </div>
                </div>
                <span className="font-black text-emerald-600 text-sm bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">{formatCurrency(m.total)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Highlights */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 m-0">Billing Health Overview</h3>
          <div className="space-y-3 text-xs text-slate-700">
            <div className="flex justify-between items-center py-2.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Total Confirmed Transactions</span><span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">{data?.totalConfirmedPayments} Invoices</span></div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Pending Invoice Amount</span><span className="font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">{formatCurrency(data?.pendingAmount)} ({data?.pendingCount} Invoices)</span></div>
            <div className="flex justify-between items-center py-2.5 border-b border-slate-100"><span className="text-slate-500 font-medium">Refunded Charges</span><span className="font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-200">{formatCurrency(data?.refundedAmount)}</span></div>
            <div className="flex justify-between items-center py-2.5"><span className="text-slate-500 font-medium">Net Retained Capital</span><span className="font-black text-emerald-600 text-sm bg-emerald-50 px-3 py-1 rounded-md border border-emerald-200">{formatCurrency(data?.netRevenue)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};
