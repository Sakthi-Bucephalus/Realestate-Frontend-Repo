import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { ProfileAvatar } from '../../../components/common/ProfileAvatar';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { InstagramAccountsTable } from '../../../components/superadmin/InstagramAccountsTable';
import { formatDateIST, formatCurrencyINR } from '../../../utils/assetUrl';
import { playSuccessSound, playFailureSound } from '../../../utils/notificationSound';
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
  Instagram,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';
import { Tabs, Spin, message, Modal, Input, Switch, Select, Empty } from 'antd';

const InfoRow = ({ label, children, last }) => (
  <div className={`flex justify-between gap-4 py-2 ${last ? '' : 'border-b border-slate-100'}`}>
    <span className="text-slate-500 font-medium">{label}</span>
    <span className="text-slate-800 text-right">{children}</span>
  </div>
);

const TableHead = ({ children }) => (
  <thead className="bg-[#0F172A] text-[#DEC07A] text-[11px] font-bold uppercase tracking-wider">
    <tr>{children}</tr>
  </thead>
);

export const OwnerDetail360 = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');

  // Employee Table Filters, Sorting & Pagination
  const [empSearch, setEmpSearch] = useState('');
  const [empRoleFilter, setEmpRoleFilter] = useState('');
  const [empStatusFilter, setEmpStatusFilter] = useState('');
  const [empDatePreset, setEmpDatePreset] = useState('all_time');
  const [empMonth, setEmpMonth] = useState(new Date().getMonth() + 1);
  const [empYear, setEmpYear] = useState(new Date().getFullYear());
  const [empFromDate, setEmpFromDate] = useState('');
  const [empToDate, setEmpToDate] = useState('');
  const [empCustomError, setEmpCustomError] = useState('');
  const [empSortBy, setEmpSortBy] = useState('createdAt');
  const [empSortOrder, setEmpSortOrder] = useState('desc');
  const [empPage, setEmpPage] = useState(1);
  const [empLimit] = useState(10);
  const [empList, setEmpList] = useState([]);
  const [empPagination, setEmpPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [empLoading, setEmpLoading] = useState(false);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [empDetailModal, setEmpDetailModal] = useState(null);

  // Trial Extension
  const [extendTrialModal, setExtendTrialModal] = useState(false);
  const [extendDays, setExtendDays] = useState(30);
  const [extendReason, setExtendReason] = useState('');
  const [extendLoading, setExtendLoading] = useState(false);

  // Owner block/unblock
  const [blockModal, setBlockModal] = useState(false);
  const [blockAction, setBlockAction] = useState('block');
  const [blockLoading, setBlockLoading] = useState(false);

  // Individual Employee block/unblock
  const [empTarget, setEmpTarget] = useState(null);
  const [empAction, setEmpAction] = useState(null);
  const [empActionLoading, setEmpActionLoading] = useState(false);

  useEffect(() => {
    const urlTab = searchParams.get('tab');
    if (urlTab && urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, [searchParams]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setSearchParams({ tab: nextTab });
  };

  const fetchOwner360 = async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.get(`/owners/${id}`);
      if (res.data?.success) {
        setData(res.data.data);
        setAvailableRoles(res.data.data?.availableRoles || []);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to fetch Owner details');
    } finally {
      setLoading(false);
    }
  };

  const fetchOwnerEmployees = async (page = 1) => {
    if (empDatePreset === 'custom' && (!empFromDate || !empToDate)) return;
    try {
      setEmpLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(empLimit),
        search: empSearch,
        role: empRoleFilter,
        accountStatus: empStatusFilter,
        datePreset: empDatePreset,
        sortBy: empSortBy,
        sortOrder: empSortOrder,
      });
      if (empDatePreset === 'monthly') {
        params.set('month', String(empMonth));
        params.set('year', String(empYear));
      }
      if (empDatePreset === 'custom' && empFromDate && empToDate) {
        params.set('fromDate', empFromDate);
        params.set('toDate', empToDate);
      }
      const res = await superAdminApi.get(`/owners/${id}/employees?${params.toString()}`);
      if (res.data?.success) {
        setEmpList(res.data.data || []);
        setEmpPagination(res.data.pagination || { page: 1, limit: empLimit, total: 0, totalPages: 1 });
        if (res.data.availableRoles?.length) {
          setAvailableRoles(res.data.availableRoles);
        }
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to load Owner employees');
    } finally {
      setEmpLoading(false);
    }
  };

  useEffect(() => {
    fetchOwner360();
  }, [id]);

  useEffect(() => {
    if (empDatePreset !== 'custom') {
      fetchOwnerEmployees(1);
    }
  }, [id, empRoleFilter, empStatusFilter, empDatePreset, empMonth, empYear, empSortBy, empSortOrder]);

  const roleLabelMap = useMemo(() => {
    const map = {};
    availableRoles.forEach((r) => {
      map[r.value] = r.label;
    });
    return map;
  }, [availableRoles]);

  const handleToggleFacebook = async (enabled) => {
    try {
      const res = await superAdminApi.patch(`/entitlements/owner/${id}/facebook-toggle`, {
        enabled,
        reason: enabled ? 'Facebook module enabled from 360 console' : 'Facebook module disabled from 360 console',
      });
      if (res.data.success) {
        playSuccessSound();
        message.success(res.data.message);
        fetchOwner360();
      }
    } catch (err) {
      playFailureSound();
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
        playSuccessSound();
        message.success(res.data.message);
        setExtendTrialModal(false);
        fetchOwner360();
      }
    } catch (err) {
      playFailureSound();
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
        playSuccessSound();
        message.success(res.data.message);
        setBlockModal(false);
        fetchOwner360();
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setBlockLoading(false);
    }
  };

  const handleEmployeeBlockConfirm = async (reason) => {
    if (!empTarget || !empAction) return;
    try {
      setEmpActionLoading(true);
      const res = await superAdminApi.patch(`/owners/${id}/employees/${empTarget._id}/status`, {
        action: empAction,
        reason,
      });
      if (res.data.success) {
        playSuccessSound();
        message.success(res.data.message);
        setEmpTarget(null);
        setEmpAction(null);
        fetchOwner360();
        fetchOwnerEmployees(empPage);
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Employee status update failed');
    } finally {
      setEmpActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Spin size="large" />
        <p className="mt-3 text-xs text-slate-500 font-semibold">Loading Owner details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-24 bg-white rounded-2xl border border-[#E8E2D5] shadow-card p-8">
        <p className="text-base font-bold text-[#182230]">Owner record not found</p>
        <button
          onClick={() => navigate('/superadmin/owners')}
          className="mt-3 px-4 py-2 rounded-xl bg-[#B88A2E] hover:bg-[#8C671D] text-white text-xs font-bold shadow-sm transition-colors"
        >
          Return to Owner Management
        </button>
      </div>
    );
  }

  const {
    organization,
    owner,
    subscription,
    entitlements,
    stats,
    instagramAccounts = [],
    metaIntegration,
    payments,
    auditLogs,
  } = data;

  const ownerRoles = ['owner', 'managing_director', 'md'];
  const ownerFullName = `${owner.firstName} ${owner.lastName}`.trim();
  let trialStatusLabel = 'Not Applicable';
  if (subscription) {
    if (subscription.status === 'trial' && !subscription.isExpired) trialStatusLabel = 'Active Trial';
    else if (subscription.status === 'expired' && !subscription.subscriptionStartDate) trialStatusLabel = 'Trial Expired';
    else if (subscription.subscriptionStartDate) trialStatusLabel = 'Converted to Paid';
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/superadmin/owners')}
        className="inline-flex items-center gap-1.5 text-xs text-[#667085] hover:text-[#8C671D] transition-colors font-semibold"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Owner Management
      </button>

      {/* Owner Header Card */}
      <div className="bg-white border border-[#E8E2D5] rounded-xl p-6 shadow-card relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <ProfileAvatar
              src={owner.avatar}
              name={ownerFullName || organization.name}
              size="xl"
              rounded="rounded-2xl"
            />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-extrabold text-[#182230] m-0">{organization.name}</h2>
                <StatusBadge status={organization.isActive ? 'active' : 'blocked'} />
                <StatusBadge status={subscription?.status || 'none'} />
              </div>
              <p className="text-xs text-[#525252] mt-1.5 m-0 font-medium">
                Owner: <strong className="text-[#182230]">{ownerFullName}</strong> • {owner.email} • {owner.phone || 'No phone'}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[#525252] mt-2 font-medium flex-wrap">
                <span className="bg-[#F8F8F6] border border-[#E8E2D5] px-2 py-0.5 rounded-md">
                  Registered: {formatDateIST(organization.createdAt)}
                </span>
                <span className="bg-[#FCF8EF] text-[#8C671D] border border-[#DEC07A] px-2 py-0.5 rounded-md font-bold">
                  Plan: {subscription?.planName || 'No Active Plan'}
                </span>
                <span className="bg-[#F8F8F6] border border-[#E8E2D5] px-2 py-0.5 rounded-md">
                  Trial: {trialStatusLabel}
                </span>
                {subscription?.expiryDateIST && (
                  <span className="bg-[#F8F8F6] border border-[#E8E2D5] text-[#182230] px-2 py-0.5 rounded-md font-bold">
                    Expiry: {subscription.expiryDateIST} ({subscription.remainingDays}d left)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {subscription && (
              <button
                onClick={() => setExtendTrialModal(true)}
                className="px-3.5 py-2 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-[#FCF8EF] text-xs font-bold flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-[#B88A2E]" /> Extend Trial
              </button>
            )}

            <button
              onClick={() => navigate(`/superadmin/payments?action=record&ownerId=${id}`)}
              className="px-3.5 py-2 rounded-lg bg-[#B88A2E] hover:bg-[#8C671D] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <DollarSign className="w-3.5 h-3.5" /> Record Payment
            </button>

            {organization.isActive ? (
              <button
                onClick={() => {
                  setBlockAction('block');
                  setBlockModal(true);
                }}
                className="px-3.5 py-2 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-bold flex items-center gap-1.5"
              >
                <Ban className="w-3.5 h-3.5" /> Block Owner
              </button>
            ) : (
              <button
                onClick={() => {
                  setBlockAction('unblock');
                  setBlockModal(true);
                }}
                className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Unblock Owner
              </button>
            )}
          </div>
        </div>

        {/* Business Activity Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-6 pt-5 border-t border-[#E8E2D5]">
          <div className="bg-[#F8F8F6] p-3 rounded-xl border border-[#E8E2D5]">
            <span className="text-[11px] text-[#667085] font-semibold">Total Employees</span>
            <p className="text-xl font-black text-[#182230] m-0 mt-0.5">{stats.totalEmployees}</p>
          </div>
          <div className="bg-[#F8F8F6] p-3 rounded-xl border border-[#E8E2D5]">
            <span className="text-[11px] text-[#667085] font-semibold">Leads</span>
            <p className="text-xl font-black text-[#182230] m-0 mt-0.5">{stats.totalLeads}</p>
          </div>
          <div className="bg-[#F8F8F6] p-3 rounded-xl border border-[#E8E2D5]">
            <span className="text-[11px] text-[#667085] font-semibold">Properties</span>
            <p className="text-xl font-black text-[#182230] m-0 mt-0.5">{stats.totalProperties ?? 0}</p>
          </div>
          <div className="bg-[#F8F8F6] p-3 rounded-xl border border-[#E8E2D5]">
            <span className="text-[11px] text-[#667085] font-semibold">Site Visits</span>
            <p className="text-xl font-black text-[#182230] m-0 mt-0.5">{stats.totalSiteVisits ?? 0}</p>
          </div>
          <div className="bg-[#F8F8F6] p-3 rounded-xl border border-[#E8E2D5]">
            <span className="text-[11px] text-[#667085] font-semibold">Bookings</span>
            <p className="text-xl font-black text-[#182230] m-0 mt-0.5">{stats.totalBookings ?? 0}</p>
          </div>
          <div className="bg-[#F8F8F6] p-3 rounded-xl border border-[#E8E2D5]">
            <span className="text-[11px] text-[#667085] font-semibold">IG / FB</span>
            <p className="text-sm font-black text-[#182230] m-0 mt-1">
              {stats.totalInstagramAccounts ?? 0} IG • {stats.totalFacebookPages ?? 0} FB
            </p>
          </div>
          <div className="bg-[#FCF8EF] p-3 rounded-xl border border-[#DEC07A]">
            <span className="text-[11px] text-[#8C671D] font-semibold">Total Paid</span>
            <p className="text-lg font-black text-[#182230] m-0 mt-0.5">
              {formatCurrencyINR(stats.totalPaidAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-[#E8E2D5] rounded-xl p-5 shadow-card">
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={[
            {
              key: 'overview',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Building2 className="w-3.5 h-3.5" /> Overview &amp; Subscription
                </span>
              ),
              children: (
                <div className="space-y-6 pt-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] border-t-4 border-t-[#B88A2E]">
                      <h4 className="text-sm font-extrabold text-[#182230] m-0 mb-2">Business &amp; Subscription</h4>
                      <div className="text-xs">
                        <InfoRow label="Business Name"><span className="font-bold text-[#182230]">{organization.name}</span></InfoRow>
                        <InfoRow label="Official Email"><span className="font-semibold">{organization.email}</span></InfoRow>
                        <InfoRow label="Phone">{organization.phone || 'N/A'}</InfoRow>
                        <InfoRow label="Subscription Plan">{subscription?.planName || 'None'}</InfoRow>
                        <InfoRow label="Subscription Status"><StatusBadge status={subscription?.status || 'none'} /></InfoRow>
                        <InfoRow label="Trial Status">{trialStatusLabel}</InfoRow>
                        <InfoRow label="Subscription Start">{formatDateIST(subscription?.subscriptionStartDate || subscription?.trialStartDate)}</InfoRow>
                        <InfoRow label="Subscription Expiry" last>{formatDateIST(subscription?.expiryDate)}</InfoRow>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] border-t-4 border-t-[#0F172A]">
                      <h4 className="text-sm font-extrabold text-[#182230] m-0 mb-2">Owner Profile</h4>
                      <div className="text-xs">
                        <InfoRow label="Owner Name"><span className="font-bold text-[#182230]">{ownerFullName}</span></InfoRow>
                        <InfoRow label="Email"><span className="font-semibold">{owner.email}</span></InfoRow>
                        <InfoRow label="Phone">{owner.phone || 'N/A'}</InfoRow>
                        <InfoRow label="Role"><span className="font-bold bg-[#FCF8EF] text-[#8C671D] px-2 py-0.5 rounded">{roleLabelMap[owner.role] || owner.role}</span></InfoRow>
                        <InfoRow label="Account Status"><StatusBadge status={owner.accountStatus} /></InfoRow>
                        <InfoRow label="Registration Date">{formatDateIST(owner.createdAt, true)}</InfoRow>
                        <InfoRow label="Last Login" last>{owner.lastLoginAt ? formatDateIST(owner.lastLoginAt, true) : 'Never'}</InfoRow>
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
                  <Users className="w-3.5 h-3.5" /> Employees ({stats.totalEmployees})
                </span>
              ),
              children: (
                <div className="pt-3 space-y-4">
                  {/* Employee Filters */}
                  <div className="p-4 rounded-xl bg-[#F8F8F6] border border-[#E8E2D5] space-y-3">
                    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setEmpPage(1);
                          fetchOwnerEmployees(1);
                        }}
                        className="w-full md:w-80 relative"
                      >
                        <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={empSearch}
                          onChange={(e) => setEmpSearch(e.target.value)}
                          placeholder="Search employee by name or email..."
                          className="w-full bg-white border border-[#E8E2D5] rounded-lg py-2 pl-9 pr-16 text-xs text-[#182230] focus:outline-none focus:border-[#B88A2E]"
                        />
                        <button
                          type="submit"
                          className="absolute right-1.5 top-1.5 px-2 py-0.5 rounded bg-[#0F172A] text-[#DEC07A] text-[10px] font-bold"
                        >
                          Find
                        </button>
                      </form>

                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Select
                          value={empRoleFilter}
                          onChange={(val) => {
                            setEmpRoleFilter(val);
                            setEmpPage(1);
                          }}
                          className="w-48 font-semibold"
                          options={[
                            { value: '', label: 'All Roles' },
                            ...availableRoles,
                          ]}
                        />
                        <Select
                          value={empStatusFilter}
                          onChange={(val) => {
                            setEmpStatusFilter(val);
                            setEmpPage(1);
                          }}
                          className="w-40 font-semibold"
                          options={[
                            { value: '', label: 'All Statuses' },
                            { value: 'active', label: 'Active' },
                            { value: 'suspended', label: 'Suspended' },
                            { value: 'deactivated', label: 'Deactivated' },
                            { value: 'blocked', label: 'Individually Blocked' },
                          ]}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E8E2D5]">
                      <DateFilterBar
                        datePreset={empDatePreset}
                        onPresetChange={setEmpDatePreset}
                        month={empMonth}
                        year={empYear}
                        onMonthYearChange={(m, y) => {
                          setEmpMonth(m);
                          setEmpYear(y);
                        }}
                        fromDate={empFromDate}
                        toDate={empToDate}
                        onCustomRangeChange={(f, t) => {
                          setEmpFromDate(f);
                          setEmpToDate(t);
                          setEmpCustomError('');
                        }}
                        onApplyCustomRange={() => {
                          if (!empFromDate || !empToDate) return setEmpCustomError('Select both dates.');
                          if (empFromDate > empToDate) return setEmpCustomError('From Date cannot exceed To Date.');
                          setEmpCustomError('');
                          fetchOwnerEmployees(1);
                        }}
                        onClear={() => {
                          setEmpDatePreset('all_time');
                          setEmpFromDate('');
                          setEmpToDate('');
                          setEmpCustomError('');
                        }}
                        customError={empCustomError}
                      />
                    </div>
                  </div>

                  {/* Employees Table */}
                  <div className="overflow-x-auto rounded-xl border border-[#E8E2D5]">
                    <table className="w-full text-left text-xs text-[#182230]">
                      <TableHead>
                        <th className="px-4 py-3">Photo</th>
                        <th
                          className="px-3 py-3 cursor-pointer"
                          onClick={() => {
                            setEmpSortBy('firstName');
                            setEmpSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'));
                          }}
                        >
                          <span className="inline-flex items-center gap-1">
                            Employee Name <ArrowUpDown className="w-3 h-3" />
                          </span>
                        </th>
                        <th className="px-3 py-3">Email</th>
                        <th className="px-3 py-3">Phone</th>
                        <th className="px-3 py-3">Role</th>
                        <th className="px-3 py-3">Account Status</th>
                        <th
                          className="px-3 py-3 cursor-pointer"
                          onClick={() => {
                            setEmpSortBy('createdAt');
                            setEmpSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'));
                          }}
                        >
                          <span className="inline-flex items-center gap-1">
                            Registration Date <ArrowUpDown className="w-3 h-3" />
                          </span>
                        </th>
                        <th className="px-3 py-3">Last Updated</th>
                        <th className="px-4 py-3 text-center">Actions</th>
                      </TableHead>
                      <tbody className="divide-y divide-[#F5EBD3]/60 bg-white">
                        {empLoading ? (
                          <tr>
                            <td colSpan={9} className="py-12 text-center"><Spin /></td>
                          </tr>
                        ) : empList.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-12 text-center">
                              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No matching employees in this organization" />
                            </td>
                          </tr>
                        ) : (
                          empList.map((emp) => {
                            const isOwnerRow = ownerRoles.includes(emp.role);
                            const isEmpBlocked = emp.individualBlock?.isBlocked || !emp.isActive;
                            const empName = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
                            return (
                              <tr key={emp._id} className="hover:bg-[#FCF8EF]/60 transition-colors">
                                <td className="px-4 py-3">
                                  <ProfileAvatar src={emp.avatar} name={empName || emp.email} size="sm" />
                                </td>
                                <td className="px-3 py-3 font-bold text-[#182230]">
                                  {empName}
                                  {emp.employeeId && (
                                    <span className="block text-[10px] font-mono text-[#8C671D]">{emp.employeeId}</span>
                                  )}
                                </td>
                                <td className="px-3 py-3 text-[#525252]">{emp.email}</td>
                                <td className="px-3 py-3 font-mono text-[11px] text-[#525252]">{emp.phone || '—'}</td>
                                <td className="px-3 py-3">
                                  <span className="px-2 py-0.5 rounded bg-[#FCF8EF] border border-[#DEC07A]/70 text-[#8C671D] text-[11px] font-bold">
                                    {roleLabelMap[emp.role] || emp.role.replace(/_/g, ' ')}
                                  </span>
                                </td>
                                <td className="px-3 py-3">
                                  <StatusBadge status={emp.individualBlock?.isBlocked ? 'blocked' : emp.accountStatus} />
                                </td>
                                <td className="px-3 py-3 text-[11px] text-[#525252] whitespace-nowrap">
                                  {formatDateIST(emp.createdAt)}
                                </td>
                                <td className="px-3 py-3 text-[11px] text-[#525252] whitespace-nowrap">
                                  {formatDateIST(emp.updatedAt || emp.createdAt)}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      onClick={() => setEmpDetailModal(emp)}
                                      className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-[#FCF8EF]"
                                      title="View Employee Details"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    {!isOwnerRow &&
                                      (isEmpBlocked ? (
                                        <button
                                          onClick={() => {
                                            setEmpTarget(emp);
                                            setEmpAction('unblock');
                                          }}
                                          className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold inline-flex items-center gap-1"
                                        >
                                          <CheckCircle className="w-3 h-3" /> Unblock
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => {
                                            setEmpTarget(emp);
                                            setEmpAction('block');
                                          }}
                                          className="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-[11px] font-bold inline-flex items-center gap-1"
                                        >
                                          <Ban className="w-3 h-3" /> Block
                                        </button>
                                      ))}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Employee Pagination */}
                  <div className="flex items-center justify-between text-xs text-[#667085] pt-1">
                    <span>
                      Page <strong>{empPagination.page}</strong> of <strong>{empPagination.totalPages}</strong> ({empPagination.total} user(s))
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const prev = empPagination.page - 1;
                          setEmpPage(prev);
                          fetchOwnerEmployees(prev);
                        }}
                        disabled={empPagination.page <= 1 || empLoading}
                        className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          const next = empPagination.page + 1;
                          setEmpPage(next);
                          fetchOwnerEmployees(next);
                        }}
                        disabled={empPagination.page >= empPagination.totalPages || empLoading}
                        className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'instagram',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Instagram className="w-3.5 h-3.5" /> Instagram Accounts ({instagramAccounts.length})
                </span>
              ),
              children: (
                <div className="pt-3">
                  <InstagramAccountsTable
                    accounts={instagramAccounts}
                    emptyTitle="No Instagram accounts connected by this Owner"
                  />
                </div>
              ),
            },
            {
              key: 'meta',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Share2 className="w-3.5 h-3.5" /> Facebook &amp; Instant Forms
                </span>
              ),
              children: (
                <div className="pt-3">
                  {metaIntegration ? (
                    <div className="bg-[#F8F8F6] p-5 rounded-xl border border-[#E8E2D5] space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-[#182230] m-0">
                            Connected Account: {metaIntegration.facebookUserName || 'Active Profile'}
                          </h4>
                          <p className="text-xs text-[#667085] mt-0.5 m-0">
                            Imported {metaIntegration.totalLeadsImported} Total Leads • Last Sync: {formatDateIST(metaIntegration.lastSyncAt, true)}
                          </p>
                        </div>
                        <StatusBadge status={metaIntegration.status} />
                      </div>
                      <div className="border-t border-[#E8E2D5] pt-3">
                        <h5 className="text-xs font-bold text-[#182230] mb-2">Connected Pages &amp; Forms</h5>
                        <div className="space-y-2">
                          {(metaIntegration.pages || []).map((page) => (
                            <div key={page.pageId} className="p-3 rounded-lg bg-white border border-[#E8E2D5]">
                              <div className="flex justify-between text-xs font-semibold text-[#182230]">
                                <span>{page.pageName} (ID: {page.pageId})</span>
                                <span className={page.isSubscribedToWebhook ? 'text-emerald-600' : 'text-slate-400'}>
                                  {page.isSubscribedToWebhook ? 'Webhook Subscribed' : 'Not Subscribed'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-[#F8F8F6] rounded-xl border border-[#E8E2D5]">
                      <Share2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700 m-0">No Facebook Account Connected</p>
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'payments',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Receipt className="w-3.5 h-3.5" /> Payment History ({payments.length})
                </span>
              ),
              children: (
                <div className="pt-3">
                  <div className="overflow-x-auto rounded-xl border border-[#E8E2D5]">
                    <table className="w-full text-left text-xs text-[#182230]">
                      <TableHead>
                        <th className="px-4 py-3">Reference</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Method &amp; UTR</th>
                        <th className="px-4 py-3">Date (IST)</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                      </TableHead>
                      <tbody className="divide-y divide-[#F5EBD3]/60 bg-white">
                        {payments.length === 0 ? (
                          <tr><td colSpan={6} className="py-8 text-center text-slate-400">No payment entries recorded</td></tr>
                        ) : (
                          payments.map((p) => (
                            <tr key={p._id} className="hover:bg-[#FCF8EF]/60 transition-colors">
                              <td className="px-4 py-3 font-mono font-bold text-[#182230]">{p.paymentReference}</td>
                              <td className="px-4 py-3 capitalize">{p.category.replace('_', ' ')}</td>
                              <td className="px-4 py-3">{p.paymentMethod} {p.transactionReference ? `(${p.transactionReference})` : ''}</td>
                              <td className="px-4 py-3">{formatDateIST(p.paymentDate, true)}</td>
                              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                              <td className="px-4 py-3 text-right font-black text-[#182230]">{formatCurrencyINR(p.amount)}</td>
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
              key: 'features',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <ToggleLeft className="w-3.5 h-3.5" /> Module Access
                </span>
              ),
              children: (
                <div className="pt-3">
                  <div className="bg-[#F8F8F6] p-5 rounded-xl border border-[#E8E2D5] flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#182230] m-0">Facebook Lead Integration Module</h4>
                      <p className="text-xs text-[#667085] mt-1 m-0">
                        Enables Meta Lead Ads synchronization, Facebook page connections, and leadform ingest.
                      </p>
                    </div>
                    <Switch checked={entitlements?.facebookModuleEnabled} onChange={handleToggleFacebook} />
                  </div>
                </div>
              ),
            },
            {
              key: 'audit',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <History className="w-3.5 h-3.5" /> Audit History ({auditLogs.length})
                </span>
              ),
              children: (
                <div className="pt-3 space-y-2">
                  {auditLogs.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">No administrative actions logged yet</div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log._id} className="p-3.5 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5] border-l-4 border-l-[#B88A2E] flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[#182230]">{log.action}</span>
                          <span className="text-[#525252] ml-2">by {log.superAdminName}</span>
                          {log.details?.reason && <p className="text-[11px] text-[#667085] m-0 mt-0.5">Reason: {log.details.reason}</p>}
                        </div>
                        <span className="text-[#737373] text-[11px]">{formatDateIST(log.timestamp, true)}</span>
                      </div>
                    ))
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Employee Detail Modal */}
      <Modal
        open={!!empDetailModal}
        onCancel={() => setEmpDetailModal(null)}
        footer={null}
        title={<span className="text-sm font-extrabold text-[#182230]">Employee Details</span>}
      >
        {empDetailModal && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FCF8EF] border border-[#DEC07A]/60">
              <ProfileAvatar
                src={empDetailModal.avatar}
                name={`${empDetailModal.firstName} ${empDetailModal.lastName}`}
                size="lg"
              />
              <div>
                <p className="text-sm font-extrabold text-[#182230] m-0">
                  {empDetailModal.firstName} {empDetailModal.lastName}
                </p>
                <p className="text-xs text-[#8C671D] font-bold m-0">
                  {roleLabelMap[empDetailModal.role] || empDetailModal.role}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <InfoRow label="Email">{empDetailModal.email}</InfoRow>
              <InfoRow label="Phone">{empDetailModal.phone || '—'}</InfoRow>
              <InfoRow label="Department">{empDetailModal.department || '—'}</InfoRow>
              <InfoRow label="Designation">{empDetailModal.designation || '—'}</InfoRow>
              <InfoRow label="Zone / Team">{[empDetailModal.zone, empDetailModal.team].filter(Boolean).join(' • ') || '—'}</InfoRow>
              <InfoRow label="Account Status">
                <StatusBadge status={empDetailModal.individualBlock?.isBlocked ? 'blocked' : empDetailModal.accountStatus} />
              </InfoRow>
              <InfoRow label="Registered (IST)">{formatDateIST(empDetailModal.createdAt, true)}</InfoRow>
              <InfoRow label="Last Updated (IST)" last>{formatDateIST(empDetailModal.updatedAt || empDetailModal.createdAt, true)}</InfoRow>
            </div>
          </div>
        )}
      </Modal>

      {/* Extend Trial Modal */}
      <Modal
        open={extendTrialModal}
        onCancel={() => setExtendTrialModal(false)}
        onOk={handleExtendTrialSubmit}
        confirmLoading={extendLoading}
        title={<span className="text-[#182230] font-bold">Extend Free Trial</span>}
        okText="Extend Trial"
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Days</label>
            <Input type="number" value={extendDays} onChange={(e) => setExtendDays(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Extension Reason</label>
            <Input.TextArea rows={2} value={extendReason} onChange={(e) => setExtendReason(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* Block / Unblock Owner Modal */}
      <ConfirmModal
        open={blockModal}
        title={blockAction === 'block' ? `Block "${organization.name}"?` : `Unblock "${organization.name}"?`}
        content={
          blockAction === 'block'
            ? 'Blocking this Owner will restrict access for the Owner and all employees under them while preserving all CRM and Meta records.'
            : 'Unblocking this Owner will restore access for the Owner and non-blocked employees.'
        }
        confirmText={blockAction === 'block' ? 'Block Owner' : 'Unblock Owner'}
        isDanger={blockAction === 'block'}
        requireReason={true}
        loading={blockLoading}
        onConfirm={handleStatusToggleConfirm}
        onCancel={() => setBlockModal(false)}
      />

      {/* Block / Unblock Individual Employee Modal */}
      {empTarget && empAction && (
        <ConfirmModal
          open={!!empTarget}
          title={
            empAction === 'block'
              ? `Block Employee "${empTarget.firstName} ${empTarget.lastName}"?`
              : `Unblock Employee "${empTarget.firstName} ${empTarget.lastName}"?`
          }
          content={
            empAction === 'block'
              ? 'Blocking this employee restricts only this employee without affecting other employees or the Owner.'
              : 'Unblocking restores this employee’s individual access (subject to Owner account status).'
          }
          confirmText={empAction === 'block' ? 'Block Employee' : 'Unblock Employee'}
          isDanger={empAction === 'block'}
          requireReason={true}
          loading={empActionLoading}
          onConfirm={handleEmployeeBlockConfirm}
          onCancel={() => {
            setEmpTarget(null);
            setEmpAction(null);
          }}
        />
      )}
    </div>
  );
};
