import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { ProfileAvatar } from '../../../components/common/ProfileAvatar';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { formatDateIST } from '../../../utils/assetUrl';
import { playSuccessSound, playFailureSound } from '../../../utils/notificationSound';
import {
  Search,
  Eye,
  Users,
  ShieldCheck,
  Receipt,
  Ban,
  CheckCircle,
  FileSpreadsheet,
  Building2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';
import { Select, Skeleton, Alert, Empty, message } from 'antd';

export const OwnersList = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [subscriptionStatus, setSubscriptionStatus] = useState(searchParams.get('subscriptionStatus') || '');
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const [selectedOwner, setSelectedOwner] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const buildQueryParams = useCallback(
    (page = 1) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        search,
        status,
        subscriptionStatus,
        datePreset,
        sortBy,
        sortOrder,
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
    [limit, search, status, subscriptionStatus, datePreset, month, year, fromDate, toDate, sortBy, sortOrder]
  );

  const fetchOwners = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) return;
      try {
        setLoading(true);
        setErrorMsg('');
        const params = buildQueryParams(page);
        const res = await superAdminApi.get(`/owners?${params.toString()}`);
        if (res.data?.success) {
          setOwners(res.data.data || []);
          setPagination(res.data.pagination || { page: 1, limit, total: 0, totalPages: 1 });
        }
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Failed to fetch Owner accounts.');
      } finally {
        setLoading(false);
      }
    },
    [buildQueryParams, datePreset, fromDate, toDate, limit]
  );

  useEffect(() => {
    if (datePreset !== 'custom') {
      fetchOwners(1);
    }
  }, [status, subscriptionStatus, datePreset, month, year, sortBy, sortOrder, limit]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOwners(1);
  };

  const handleToggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleStatusToggleConfirm = async (reason) => {
    if (!selectedOwner || !modalAction) return;
    try {
      setActionLoading(true);
      const res = await superAdminApi.patch(`/owners/${selectedOwner.id}/status`, {
        action: modalAction,
        reason,
      });

      if (res.data?.success) {
        playSuccessSound();
        message.success(res.data.message);
        setSelectedOwner(null);
        setModalAction(null);
        fetchOwners(pagination.page);
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Failed to update owner status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCsv = () => {
    const token = localStorage.getItem('levoralead_superadmin_token') || '';
    const params = buildQueryParams(1);
    params.set('token', token);
    window.open(`${superAdminApi.defaults.baseURL}/reports/owners/export?${params.toString()}`, '_blank');
  };

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#182230] m-0">
            Owner Management
          </h2>
          <p className="text-xs text-[#667085] mt-1 m-0">
            Complete visibility across registered Owners, organizations, employee counts, subscription states, and account access
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-lg bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] hover:bg-[#F5EBD3] text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export CSV
          </button>

          <button
            onClick={() => fetchOwners(pagination.page)}
            className="p-2 rounded-lg bg-white border border-[#E8E2D5] text-[#667085] hover:text-[#182230] transition-colors"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B88A2E]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-[#E8E2D5] shadow-card space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="w-full lg:w-96 relative">
            <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Owner name, email, phone, or business..."
              className="w-full bg-[#F8F8F6] border border-[#E8E2D5] rounded-lg py-2 pl-9 pr-20 text-xs text-[#182230] placeholder:text-[#737373] focus:outline-none focus:bg-white focus:border-[#B88A2E]"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-2.5 py-1 rounded bg-[#0F172A] text-[#DEC07A] text-[11px] font-bold"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Select
              value={subscriptionStatus}
              onChange={setSubscriptionStatus}
              className="w-40 font-semibold"
              options={[
                { value: '', label: 'All Subscriptions' },
                { value: 'active', label: 'Paid Active' },
                { value: 'trial', label: 'Free Trial' },
                { value: 'expired', label: 'Expired' },
                { value: 'payment_pending', label: 'Payment Pending' },
                { value: 'suspended', label: 'Suspended' },
              ]}
            />
            <Select
              value={status}
              onChange={setStatus}
              className="w-36 font-semibold"
              options={[
                { value: '', label: 'All Account Status' },
                { value: 'active', label: 'Active Only' },
                { value: 'suspended', label: 'Blocked / Suspended' },
              ]}
            />
            <Select
              value={limit}
              onChange={setLimit}
              className="w-28 font-semibold"
              options={[
                { value: 10, label: '10 / page' },
                { value: 20, label: '20 / page' },
                { value: 50, label: '50 / page' },
              ]}
            />
          </div>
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
              if (!fromDate || !toDate) return setCustomError('Select both From and To dates.');
              if (fromDate > toDate) return setCustomError('From Date cannot be later than To Date.');
              setCustomError('');
              fetchOwners(1);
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

      {errorMsg && (
        <Alert
          type="error"
          showIcon
          message="Could not load Owners"
          description={errorMsg}
          action={
            <button onClick={() => fetchOwners(pagination.page)} className="px-3 py-1 rounded bg-rose-600 text-white text-xs font-bold">
              Retry
            </button>
          }
        />
      )}

      {/* Owner DataTable (Desktop/Tablet) + Mobile Card Layout */}
      <div className="bg-white border border-[#E8E2D5] rounded-xl overflow-hidden shadow-card">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-[#182230]">
            <thead className="bg-[#0F172A] text-[#DEC07A] text-[11px] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 w-14">Photo</th>
                <th className="px-3 py-3">Owner Name</th>
                <th
                  className="px-3 py-3 cursor-pointer select-none"
                  onClick={() => handleToggleSort('name')}
                >
                  <span className="inline-flex items-center gap-1">
                    Business / Organization <ArrowUpDown className="w-3 h-3 opacity-75" />
                  </span>
                </th>
                <th
                  className="px-3 py-3 cursor-pointer select-none"
                  onClick={() => handleToggleSort('email')}
                >
                  <span className="inline-flex items-center gap-1">
                    Email Address <ArrowUpDown className="w-3 h-3 opacity-75" />
                  </span>
                </th>
                <th className="px-3 py-3">Phone</th>
                <th className="px-3 py-3 text-center">Employees</th>
                <th className="px-3 py-3">Subscription</th>
                <th
                  className="px-3 py-3 cursor-pointer select-none"
                  onClick={() => handleToggleSort('createdAt')}
                >
                  <span className="inline-flex items-center gap-1">
                    Registered <ArrowUpDown className="w-3 h-3 opacity-75" />
                  </span>
                </th>
                <th className="px-3 py-3">Account Status</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EBD3]/60">
              {loading ? (
                <tr>
                  <td colSpan={10} className="p-6">
                    <Skeleton active paragraph={{ rows: 4 }} />
                  </td>
                </tr>
              ) : owners.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center">
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={
                        <span className="text-xs text-[#667085]">
                          No Owners match the current search or filter criteria.
                        </span>
                      }
                    />
                  </td>
                </tr>
              ) : (
                owners.map((owner) => (
                  <tr key={owner.id} className="hover:bg-[#FCF8EF]/70 transition-colors">
                    <td className="px-4 py-3">
                      <ProfileAvatar
                        src={owner.ownerAvatar}
                        name={owner.ownerName || owner.businessName}
                        size="md"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                        className="font-bold text-[#182230] hover:text-[#8C671D] text-left bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {owner.ownerName}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-[#182230] max-w-[180px] truncate" title={owner.businessName}>
                        {owner.businessName}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-[#525252] max-w-[180px] block truncate" title={owner.email}>
                        {owner.email}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#525252] whitespace-nowrap">
                      {owner.phone || '—'}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => navigate(`/superadmin/owners/${owner.id}?tab=employees`)}
                        className="px-2 py-0.5 rounded-full bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] font-extrabold text-[11px] hover:bg-[#F5EBD3]"
                        title="View Owner Employees"
                      >
                        {owner.totalEmployees ?? 0}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={owner.subscriptionStatus} />
                      <div className="text-[10px] text-[#667085] mt-0.5 font-semibold truncate max-w-[130px]">
                        {owner.planName} ({owner.remainingDays ?? 0}d)
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-[#525252] whitespace-nowrap">
                      {formatDateIST(owner.registrationDate)}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={owner.isActive ? 'active' : 'suspended'} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                          className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-[#FCF8EF] hover:border-[#DEC07A]"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => navigate(`/superadmin/owners/${owner.id}?tab=employees`)}
                          className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-blue-50 hover:text-blue-700"
                          title="View Employees"
                        >
                          <Users className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => navigate(`/superadmin/owners/${owner.id}?tab=overview`)}
                          className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-amber-50 hover:text-amber-700"
                          title="View Subscription"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => navigate(`/superadmin/owners/${owner.id}?tab=payments`)}
                          className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-emerald-50 hover:text-emerald-700"
                          title="View Payment History"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                        </button>
                        {owner.isActive ? (
                          <button
                            onClick={() => {
                              setSelectedOwner(owner);
                              setModalAction('block');
                            }}
                            className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                            title="Block / Suspend Account"
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedOwner(owner);
                              setModalAction('unblock');
                            }}
                            className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                            title="Reactivate Account"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Compact Cards */}
        <div className="md:hidden divide-y divide-[#E8E2D5]">
          {loading ? (
            <div className="p-4"><Skeleton active paragraph={{ rows: 3 }} /></div>
          ) : owners.length === 0 ? (
            <div className="py-10 text-center">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No matching Owners found" />
            </div>
          ) : (
            owners.map((owner) => (
              <div key={owner.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProfileAvatar src={owner.ownerAvatar} name={owner.ownerName || owner.businessName} size="md" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                        className="text-xs font-extrabold text-[#182230] hover:text-[#8C671D] bg-transparent border-0 p-0 text-left truncate block max-w-full"
                      >
                        {owner.ownerName}
                      </button>
                      <p className="text-[11px] text-[#667085] m-0 truncate">{owner.businessName}</p>
                    </div>
                  </div>
                  <StatusBadge status={owner.isActive ? 'active' : 'suspended'} />
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-[#F8F8F6] p-2.5 rounded-lg border border-[#E8E2D5]">
                  <div className="truncate"><span className="text-[#667085]">Email:</span> {owner.email}</div>
                  <div><span className="text-[#667085]">Phone:</span> {owner.phone || '—'}</div>
                  <div><span className="text-[#667085]">Employees:</span> <strong>{owner.totalEmployees ?? 0}</strong></div>
                  <div><span className="text-[#667085]">Joined:</span> {formatDateIST(owner.registrationDate)}</div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <StatusBadge status={owner.subscriptionStatus} />
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                      className="px-2.5 py-1 rounded-lg bg-[#0F172A] text-[#DEC07A] text-[11px] font-bold"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => navigate(`/superadmin/owners/${owner.id}?tab=employees`)}
                      className="px-2.5 py-1 rounded-lg bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] text-[11px] font-bold"
                    >
                      Employees
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        <div className="p-4 bg-[#F8F8F6] border-t border-[#E8E2D5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085] font-medium">
          <span>
            Page <strong className="text-[#182230]">{pagination.page}</strong> of{' '}
            <strong className="text-[#182230]">{pagination.totalPages}</strong> ({pagination.total} Owners)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchOwners(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40 hover:bg-[#FCF8EF]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchOwners(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40 hover:bg-[#FCF8EF]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {selectedOwner && modalAction && (
        <ConfirmModal
          open={!!selectedOwner}
          title={
            modalAction === 'block'
              ? `Suspend "${selectedOwner.businessName}"?`
              : `Reactivate "${selectedOwner.businessName}"?`
          }
          content={
            modalAction === 'block'
              ? 'Suspending this business will restrict access for the Owner and all associated employees while preserving CRM and Meta records.'
              : 'Reactivating this business will restore login access for the Owner and eligible employees.'
          }
          confirmText={modalAction === 'block' ? 'Suspend Account' : 'Reactivate Account'}
          isDanger={modalAction === 'block'}
          requireReason={true}
          loading={actionLoading}
          onConfirm={handleStatusToggleConfirm}
          onCancel={() => {
            setSelectedOwner(null);
            setModalAction(null);
          }}
        />
      )}
    </div>
  );
};
