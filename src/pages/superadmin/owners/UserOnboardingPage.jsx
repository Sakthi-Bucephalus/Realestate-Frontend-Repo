import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import {
  Search,
  Eye,
  FileSpreadsheet,
  Building2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Users,
  CalendarCheck,
  Clock,
  CreditCard,
  Instagram,
  Facebook,
} from 'lucide-react';
import { Select, Spin, message, Avatar } from 'antd';
import { formatDateIST, resolveAssetUrl } from '../../../utils/assetUrl';

export const UserOnboardingPage = () => {
  const navigate = useNavigate();
  const [owners, setOwners] = useState([]);
  const [summary, setSummary] = useState(null);
  const [dateRangeInfo, setDateRangeInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] = useState('');
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const buildQueryParams = useCallback(
    (page = 1) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        segment: 'onboarding',
        dateField: 'onboarding',
        datePreset,
        search,
        status,
        subscriptionStatus,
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
    },
    [pagination.limit, datePreset, month, year, fromDate, toDate, search, status, subscriptionStatus]
  );

  const fetchOnboarding = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) {
        return;
      }
      try {
        setLoading(true);
        const params = buildQueryParams(page);
        const res = await superAdminApi.get(`/owners?${params.toString()}`);
        if (res.data.success) {
          setOwners(res.data.data || []);
          setSummary(res.data.summary || null);
          setDateRangeInfo(res.data.dateRange || null);
          setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
        }
      } catch (err) {
        message.error(err.response?.data?.message || 'Failed to load onboarding records');
      } finally {
        setLoading(false);
      }
    },
    [buildQueryParams, datePreset, fromDate, toDate]
  );

  useEffect(() => {
    if (datePreset !== 'custom') {
      fetchOnboarding(1);
    }
  }, [datePreset, month, year, status, subscriptionStatus]);

  const handleApplyCustom = () => {
    if (!fromDate || !toDate) {
      setCustomError('Please select both From Date and To Date.');
      return;
    }
    if (fromDate > toDate) {
      setCustomError('From Date cannot be later than To Date.');
      return;
    }
    setCustomError('');
    fetchOnboarding(1);
  };

  const handleClearDate = () => {
    setDatePreset('all_time');
    setFromDate('');
    setToDate('');
    setCustomError('');
  };

  const handleExportCsv = () => {
    const token = localStorage.getItem('levoralead_superadmin_token');
    const params = buildQueryParams(1);
    params.set('token', token || '');
    window.open(`${superAdminApi.defaults.baseURL}/reports/owners/export?${params.toString()}`, '_blank');
  };

  const activeFilterSummary = summary?.filteredBreakdown;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">User Onboarding & Registrations</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Monitor newly registered Owners, trial activations, and date-wise onboarding metrics (Asia/Kolkata)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 text-xs font-bold flex items-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export Filtered CSV
          </button>
          <button
            onClick={() => fetchOnboarding(pagination.page)}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-all"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Onboarding Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold">Total Owners</span>
            <Building2 className="w-4 h-4 text-slate-600" />
          </div>
          <span className="text-2xl font-black text-slate-900">{summary?.totalOwners ?? 0}</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold">Onboarded Today</span>
            <CalendarCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-slate-900">{summary?.onboardedToday ?? 0}</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold">This Week</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-2xl font-black text-slate-900">{summary?.onboardedThisWeek ?? 0}</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold">This Month</span>
            <Users className="w-4 h-4 text-violet-600" />
          </div>
          <span className="text-2xl font-black text-slate-900">{summary?.onboardedThisMonth ?? 0}</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold">
              {activeFilterSummary ? 'Paid (Filtered)' : 'Paid Users'}
            </span>
            <CreditCard className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-emerald-700">
            {activeFilterSummary ? activeFilterSummary.paidUsers : summary?.paidUsers ?? 0}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold">
              {activeFilterSummary ? 'Trial (Filtered)' : 'Free Trial Users'}
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-black text-amber-700">
            {activeFilterSummary ? activeFilterSummary.freeTrialUsers : summary?.freeTrialUsers ?? 0}
          </span>
        </div>
      </div>

      {/* Filters & Date Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOnboarding(1);
            }}
            className="w-full md:w-96 relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Owner name, business, email, or phone..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
            />
          </form>

          <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
            <Select
              value={subscriptionStatus}
              onChange={setSubscriptionStatus}
              className="w-40 font-semibold"
              options={[
                { value: '', label: 'All Subscriptions' },
                { value: 'trial', label: 'Free Trial' },
                { value: 'active', label: 'Paid' },
                { value: 'expired', label: 'Expired' },
              ]}
            />
            <Select
              value={status}
              onChange={setStatus}
              className="w-36 font-semibold"
              options={[
                { value: '', label: 'All Accounts' },
                { value: 'active', label: 'Active Only' },
                { value: 'blocked', label: 'Blocked Only' },
              ]}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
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
            onApplyCustomRange={handleApplyCustom}
            onClear={handleClearDate}
            customError={customError}
          />

          <div className="text-[11px] font-semibold text-slate-500">
            Showing <strong className="text-slate-900">{pagination.total}</strong> matching Owner(s)
            {dateRangeInfo?.label && dateRangeInfo.label !== 'All Time' ? (
              <span className="ml-1.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {dateRangeInfo.label} (IST)
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Onboarding Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
              <tr>
                <th className="px-5 py-3.5">Profile</th>
                <th className="px-4 py-3.5">Owner Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">Registration Date</th>
                <th className="px-4 py-3.5">Onboarding Date</th>
                <th className="px-4 py-3.5">Subscription</th>
                <th className="px-4 py-3.5">Trial Status</th>
                <th className="px-4 py-3.5 text-center">Employees</th>
                <th className="px-4 py-3.5 text-center">Instagram</th>
                <th className="px-4 py-3.5 text-center">Facebook</th>
                <th className="px-4 py-3.5">Account Status</th>
                <th className="px-5 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={13} className="py-16 text-center text-slate-400 font-bold">
                    <Spin />
                    <p className="mt-2 text-xs">Loading Onboarding Records...</p>
                  </td>
                </tr>
              ) : owners.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-16 text-center text-slate-400">
                    <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700 m-0">
                      {datePreset === 'tomorrow'
                        ? 'No scheduled onboarding records for tomorrow'
                        : 'No matching Owner onboarding records found'}
                    </p>
                    <p className="text-xs text-slate-400 m-0 mt-1">
                      Try adjusting the date filter, month/year, or search query
                    </p>
                  </td>
                </tr>
              ) : (
                owners.map((owner) => (
                  <tr key={owner.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <Avatar
                        size={36}
                        src={resolveAssetUrl(owner.ownerAvatar)}
                        className="bg-amber-100 text-amber-800 font-black"
                      >
                        {(owner.ownerName || owner.businessName || 'O').charAt(0).toUpperCase()}
                      </Avatar>
                    </td>
                    <td className="px-4 py-3.5">
                      <div
                        className="font-bold text-slate-900 hover:text-amber-700 cursor-pointer"
                        onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                      >
                        {owner.ownerName}
                      </div>
                      <div className="text-[11px] text-slate-500">{owner.businessName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-800">{owner.email}</td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600">{owner.phone || '—'}</td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-700 whitespace-nowrap">
                      {formatDateIST(owner.registrationDate, true)}
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-600 whitespace-nowrap">
                      {owner.onboardingDate ? formatDateIST(owner.onboardingDate) : formatDateIST(owner.registrationDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={owner.subscriptionStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                          owner.trialStatus === 'Active'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : owner.trialStatus === 'Expired'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {owner.trialStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-slate-800">{owner.totalEmployees}</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 font-bold text-[11px]">
                        <Instagram className="w-3 h-3" /> {owner.instagramAccountsCount}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[11px]">
                        <Facebook className="w-3 h-3" /> {owner.facebookPagesCount}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={owner.isActive ? 'active' : 'blocked'} />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>
            Page <strong className="text-slate-900">{pagination.page}</strong> of{' '}
            <strong className="text-slate-900">{pagination.totalPages}</strong> ({pagination.total} Owners)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchOnboarding(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchOnboarding(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
