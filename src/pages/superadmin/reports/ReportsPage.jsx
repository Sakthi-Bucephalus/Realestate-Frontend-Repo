import React, { useState, useEffect, useCallback } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { formatDateIST, formatCurrencyINR } from '../../../utils/assetUrl';
import {
  Download,
  Building2,
  Users,
  ShieldCheck,
  Receipt,
  CreditCard,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { Spin, Empty, message } from 'antd';

const REPORT_CATEGORIES = [
  { key: 'owners', label: 'Owner Registrations', icon: Building2 },
  { key: 'employees', label: 'Employee Reports', icon: Users },
  { key: 'subscriptions', label: 'Subscription Reports', icon: ShieldCheck },
  { key: 'payments', label: 'Payment Reports', icon: Receipt },
  { key: 'transactions', label: 'Transaction Reports', icon: CreditCard },
  { key: 'account_status', label: 'Account Status Reports', icon: Activity },
];

export const ReportsPage = () => {
  const [category, setCategory] = useState('owners');
  const [datePreset, setDatePreset] = useState('this_month');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');

  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);

  const buildQueryParams = useCallback(() => {
    const params = new URLSearchParams({
      category,
      datePreset,
    });
    if (datePreset === 'monthly') {
      params.set('month', String(month));
      params.set('year', String(year));
    }
    if (datePreset === 'custom' && fromDate && toDate) {
      params.set('fromDate', fromDate);
      params.set('toDate', toDate);
    }
    return params;
  }, [category, datePreset, month, year, fromDate, toDate]);

  const fetchSummary = useCallback(async () => {
    if (datePreset === 'custom' && (!fromDate || !toDate)) return;
    try {
      setLoading(true);
      const res = await superAdminApi.get(`/reports/summary?${buildQueryParams().toString()}`);
      if (res.data?.success) {
        setReportData(res.data);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to load report data');
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams, datePreset, fromDate, toDate]);

  useEffect(() => {
    if (datePreset !== 'custom') {
      fetchSummary();
    }
  }, [category, datePreset, month, year]);

  const handleDownloadCsv = (type) => {
    const token = localStorage.getItem('levoralead_superadmin_token') || '';
    const params = buildQueryParams();
    params.set('token', token);
    const endpointMap = {
      owners: 'owners/export',
      employees: 'employees/export',
      payments: 'payments/export',
    };
    const path = endpointMap[type] || 'owners/export';
    window.open(`${superAdminApi.defaults.baseURL}/reports/${path}?${params.toString()}`, '_blank');
  };

  const breakdown = reportData?.breakdown || [];
  const maxCount = Math.max(...breakdown.map((b) => b.count || 0), 1);
  const summaryEntries = Object.entries(reportData?.summary || {});

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#182230] m-0">
            Reports &amp; Analytics
          </h2>
          <p className="text-xs text-[#667085] mt-1 m-0">
            Real-time backend analytics and CSV exports across Owners, Employees, Subscriptions, Payments, Transactions, and Account Statuses
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleDownloadCsv(category === 'employees' ? 'employees' : category === 'payments' || category === 'transactions' ? 'payments' : 'owners')}
            className="px-3.5 py-2 rounded-lg bg-[#0F172A] text-[#DEC07A] hover:bg-[#1E293B] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={fetchSummary}
            className="p-2 rounded-lg bg-white border border-[#E8E2D5] text-[#667085] hover:text-[#182230]"
            title="Refresh Report"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B88A2E]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Category Selector */}
      <div className="bg-white p-4 rounded-xl border border-[#E8E2D5] shadow-card space-y-3">
        <div className="flex flex-wrap gap-2">
          {REPORT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-[#DEC07A] border-[#0F172A]'
                    : 'bg-[#F8F8F6] text-[#182230] border-[#E8E2D5] hover:border-[#DEC07A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="pt-2.5 border-t border-[#E8E2D5]/70">
          <DateFilterBar
            datePreset={datePreset}
            onPresetChange={setDatePreset}
            month={month}
            year={year}
            onMonthYearChange={(m, y) => {
              setMonth(m);
              setYear(y);
            }}
            fromDate={fromDate}
            toDate={toDate}
            onCustomRangeChange={(f, t) => {
              setFromDate(f);
              setToDate(t);
              setCustomError('');
            }}
            onApplyCustomRange={() => {
              if (!fromDate || !toDate) return setCustomError('Select both dates.');
              if (fromDate > toDate) return setCustomError('From Date cannot exceed To Date.');
              setCustomError('');
              fetchSummary();
            }}
            onClear={() => {
              setDatePreset('all_time');
              setFromDate('');
              setToDate('');
              setCustomError('');
            }}
            customError={customError}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center bg-white rounded-xl border border-[#E8E2D5]">
          <Spin size="large" />
        </div>
      ) : (
        <>
          {/* Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {summaryEntries.map(([key, val]) => (
              <div key={key} className="bg-white border border-[#E8E2D5] rounded-xl p-4 shadow-card">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085] block">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <span className="text-xl font-extrabold text-[#182230] mt-1 block">
                  {key.toLowerCase().includes('amount') ? formatCurrencyINR(val) : val}
                </span>
              </div>
            ))}
          </div>

          {/* Breakdown Chart */}
          <div className="bg-white border border-[#E8E2D5] rounded-xl p-5 shadow-card">
            <h3 className="text-sm font-extrabold text-[#182230] m-0 mb-4">
              Category Distribution ({reportData?.dateRange?.label || 'All Time'})
            </h3>
            {breakdown.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No metrics for the selected date range" />
            ) : (
              <div className="space-y-3">
                {breakdown.map((item) => {
                  const pct = Math.min(100, Math.round(((item.count || 0) / maxCount) * 100));
                  return (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#182230]">{item.label}</span>
                        <span className="font-extrabold text-[#8C671D]">
                          {item.count}
                          {item.amount !== undefined ? ` (${formatCurrencyINR(item.amount)})` : ''}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#0F172A] to-[#B88A2E]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Records Preview Table */}
          {reportData?.rows?.length > 0 && (
            <div className="bg-white border border-[#E8E2D5] rounded-xl overflow-hidden shadow-card">
              <div className="px-4 py-3 bg-[#FCF8EF] border-b border-[#E8E2D5] text-xs font-extrabold uppercase tracking-wider text-[#8C671D]">
                Recent Matching Records (Up to 25)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#182230]">
                  <thead className="bg-[#0F172A] text-[#DEC07A] uppercase text-[11px] font-bold">
                    <tr>
                      <th className="px-4 py-3">Name / Reference</th>
                      <th className="px-3 py-3">Business / Email</th>
                      <th className="px-3 py-3">Date (IST)</th>
                      <th className="px-3 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EBD3]/60">
                    {reportData.rows.map((r, idx) => (
                      <tr key={r._id || r.id || idx} className="hover:bg-[#FCF8EF]/60">
                        <td className="px-4 py-3 font-bold">
                          {r.ownerName ||
                            (r.firstName ? `${r.firstName} ${r.lastName || ''}`.trim() : '') ||
                            r.paymentReference ||
                            r.planName ||
                            'Record'}
                        </td>
                        <td className="px-3 py-3 text-[#525252]">
                          {r.businessName || r.organizationId?.name || r.email || '—'}
                        </td>
                        <td className="px-3 py-3 text-[11px] text-[#525252]">
                          {formatDateIST(r.paymentDate || r.registrationDate || r.createdAt, true)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge
                            status={
                              r.effectiveStatus ||
                              r.subscriptionStatus ||
                              r.status ||
                              r.accountStatus ||
                              (r.isActive ? 'active' : 'blocked')
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
