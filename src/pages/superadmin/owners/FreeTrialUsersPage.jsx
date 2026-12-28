import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { InstagramAccountsTable } from '../../../components/superadmin/InstagramAccountsTable';
import {
  Search,
  Eye,
  Ban,
  CheckCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock,
  Instagram,
  Building2,
} from 'lucide-react';
import { Select, Spin, message, Tabs, Avatar } from 'antd';
import { formatDateIST, resolveAssetUrl } from '../../../utils/assetUrl';

export const FreeTrialUsersPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('owners');

  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [trialState, setTrialState] = useState('trial'); // 'trial' | 'expired'
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const [selectedOwner, setSelectedOwner] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [igAccounts, setIgAccounts] = useState([]);
  const [igLoading, setIgLoading] = useState(false);
  const [igSearch, setIgSearch] = useState('');
  const [igStatus, setIgStatus] = useState('');
  const [igPagination, setIgPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const fetchTrialOwners = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) return;
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          subscriptionStatus: trialState,
          dateField: 'trial_start',
          datePreset,
          search,
          status,
        });
        if (datePreset === 'monthly') {
          params.set('month', String(month));
          params.set('year', String(year));
        }
        if (datePreset === 'custom' && fromDate && toDate) {
          params.set('fromDate', fromDate);
          params.set('toDate', toDate);
        }
        const res = await superAdminApi.get(`/owners?${params.toString()}`);
        if (res.data.success) {
          setOwners(res.data.data || []);
          setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
        }
      } catch (err) {
        message.error(err.response?.data?.message || 'Failed to fetch Free Trial Users');
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, trialState, datePreset, month, year, fromDate, toDate, search, status]
  );

  const fetchTrialInstagramAccounts = useCallback(
    async (page = 1) => {
      try {
        setIgLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(igPagination.limit),
          subscriptionType: trialState === 'expired' ? 'expired' : 'trial',
          search: igSearch,
          connectionStatus: igStatus,
        });
        const res = await superAdminApi.get(`/monitoring/instagram-accounts?${params.toString()}`);
        if (res.data.success) {
          setIgAccounts(res.data.data || []);
          setIgPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
        }
      } catch {
        message.error('Failed to load Instagram accounts for Trial Users');
      } finally {
        setIgLoading(false);
      }
    },
    [igPagination.limit, trialState, igSearch, igStatus]
  );

  useEffect(() => {
    if (datePreset !== 'custom') fetchTrialOwners(1);
  }, [trialState, datePreset, month, year, status]);

  useEffect(() => {
    if (activeTab === 'instagram') fetchTrialInstagramAccounts(1);
  }, [activeTab, trialState, igStatus]);

  const handleStatusConfirm = async (reason) => {
    if (!selectedOwner || !modalAction) return;
    try {
      setActionLoading(true);
      const res = await superAdminApi.patch(`/owners/${selectedOwner.id}/status`, {
        action: modalAction,
        reason,
      });
      if (res.data.success) {
        message.success(res.data.message);
        setSelectedOwner(null);
        setModalAction(null);
        fetchTrialOwners(pagination.page);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update Owner status');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Free Trial Users Monitoring</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Track 30-day unlimited free trial Owners, remaining days, connected Instagram & Facebook accounts, and trial expiries
          </p>
        </div>

        <button
          onClick={() => (activeTab === 'owners' ? fetchTrialOwners(pagination.page) : fetchTrialInstagramAccounts(igPagination.page))}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-all self-start sm:self-auto"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading || igLoading ? 'animate-spin text-amber-600' : ''}`} />
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'owners',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5" /> Free Trial Owners ({pagination.total})
                </span>
              ),
              children: (
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          fetchTrialOwners(1);
                        }}
                        className="w-full md:w-96 relative"
                      >
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search Trial Owner, business, or email..."
                          className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#B88A2E]"
                        />
                      </form>

                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Select
                          value={trialState}
                          onChange={setTrialState}
                          className="w-44 font-semibold"
                          options={[
                            { value: 'trial', label: 'Active Free Trial' },
                            { value: 'expired', label: 'Expired (Unpaid)' },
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

                    <div className="pt-2 border-t border-slate-200/80">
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
                          fetchTrialOwners(1);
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

                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
                          <tr>
                            <th className="px-5 py-3.5">Owner & Business</th>
                            <th className="px-4 py-3.5">Contact</th>
                            <th className="px-4 py-3.5">Registration & Trial Dates (IST)</th>
                            <th className="px-4 py-3.5 text-center">Remaining</th>
                            <th className="px-4 py-3.5">Trial Status</th>
                            <th className="px-4 py-3.5 text-center">IG / FB / Automations</th>
                            <th className="px-4 py-3.5 text-center">Staff</th>
                            <th className="px-4 py-3.5">Account</th>
                            <th className="px-5 py-3.5 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {loading ? (
                            <tr>
                              <td colSpan={9} className="py-16 text-center"><Spin /></td>
                            </tr>
                          ) : owners.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="py-16 text-center text-slate-400">
                                <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                <p className="font-bold text-slate-700 m-0">No matching trial users found</p>
                              </td>
                            </tr>
                          ) : (
                            owners.map((owner) => (
                              <tr key={owner.id} className="hover:bg-amber-50/40 transition-colors">
                                <td className="px-5 py-3.5">
                                  <div className="flex items-center gap-3">
                                    <Avatar size={36} src={resolveAssetUrl(owner.ownerAvatar)} className="bg-amber-100 text-amber-800 font-black">
                                      {(owner.ownerName || 'O').charAt(0).toUpperCase()}
                                    </Avatar>
                                    <div>
                                      <div
                                        onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                                        className="font-bold text-slate-900 hover:text-amber-700 cursor-pointer"
                                      >
                                        {owner.ownerName}
                                      </div>
                                      <div className="text-[11px] text-slate-500">{owner.businessName}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="text-slate-800 font-medium">{owner.email}</div>
                                  <div className="text-[11px] text-slate-400 font-mono">{owner.phone || '—'}</div>
                                </td>
                                <td className="px-4 py-3.5 text-[11px]">
                                  <div className="text-slate-700 font-semibold">
                                    Reg: {formatDateIST(owner.registrationDate)}
                                  </div>
                                  <div className="text-slate-500">
                                    Trial: {formatDateIST(owner.trialStartDate)} &rarr; {formatDateIST(owner.trialEndDate)}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 text-center">
                                  <span
                                    className={`px-2 py-0.5 rounded-md font-bold text-xs ${
                                      owner.remainingDays <= 5
                                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                                    }`}
                                  >
                                    {owner.remainingDays}d
                                  </span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <StatusBadge status={owner.subscriptionStatus} />
                                </td>
                                <td className="px-4 py-3.5 text-center text-[11px] font-bold">
                                  <span className="text-pink-700">{owner.instagramAccountsCount} IG</span> •{' '}
                                  <span className="text-blue-700">{owner.facebookPagesCount} FB</span> •{' '}
                                  <span className="text-slate-600">{owner.instagramAutomationsCount} Auto</span>
                                </td>
                                <td className="px-4 py-3.5 text-center font-bold">{owner.totalEmployees}</td>
                                <td className="px-4 py-3.5">
                                  <StatusBadge status={owner.isActive ? 'active' : 'blocked'} />
                                </td>
                                <td className="px-5 py-3.5">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                                      title="View 360 Details"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    {owner.isActive ? (
                                      <button
                                        onClick={() => { setSelectedOwner(owner); setModalAction('block'); }}
                                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                                        title="Block Owner"
                                      >
                                        <Ban className="w-3.5 h-3.5" />
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => { setSelectedOwner(owner); setModalAction('unblock'); }}
                                        className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700"
                                        title="Unblock Owner"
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

                    <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span>
                        Page <strong className="text-slate-900">{pagination.page}</strong> of{' '}
                        <strong className="text-slate-900">{pagination.totalPages}</strong> ({pagination.total} Owners)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => fetchTrialOwners(pagination.page - 1)}
                          disabled={pagination.page <= 1 || loading}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => fetchTrialOwners(pagination.page + 1)}
                          disabled={pagination.page >= pagination.totalPages || loading}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'instagram',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Instagram className="w-3.5 h-3.5" /> Connected Instagram Accounts ({igPagination.total})
                </span>
              ),
              children: (
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        fetchTrialInstagramAccounts(1);
                      }}
                      className="w-full sm:w-96 relative"
                    >
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={igSearch}
                        onChange={(e) => setIgSearch(e.target.value)}
                        placeholder="Search by Owner or Instagram username..."
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 focus:outline-none focus:border-[#B88A2E]"
                      />
                    </form>
                    <Select
                      value={igStatus}
                      onChange={setIgStatus}
                      className="w-44 font-semibold"
                      options={[
                        { value: '', label: 'All Connection States' },
                        { value: 'CONNECTED', label: 'Connected' },
                        { value: 'DISCONNECTED', label: 'Disconnected' },
                        { value: 'ERROR', label: 'Error' },
                        { value: 'NEEDS_REAUTHORIZATION', label: 'Needs Reauth' },
                      ]}
                    />
                  </div>

                  <InstagramAccountsTable
                    accounts={igAccounts}
                    loading={igLoading}
                    pagination={igPagination}
                    onPageChange={fetchTrialInstagramAccounts}
                    onOwnerClick={(orgId) => navigate(`/superadmin/owners/${orgId}`)}
                    emptyTitle="No Instagram accounts connected by Free Trial Users"
                  />
                </div>
              ),
            },
          ]}
        />
      </div>

      {selectedOwner && modalAction && (
        <ConfirmModal
          open={!!selectedOwner}
          title={modalAction === 'block' ? `Block "${selectedOwner.businessName}"?` : `Unblock "${selectedOwner.businessName}"?`}
          content={
            modalAction === 'block'
              ? 'Blocking this Owner will restrict access for the Owner and all employees under them while preserving all CRM and Meta data.'
              : 'Unblocking this Owner will restore access for the Owner and eligible employees.'
          }
          confirmText={modalAction === 'block' ? 'Block Owner' : 'Unblock Owner'}
          isDanger={modalAction === 'block'}
          requireReason={true}
          loading={actionLoading}
          onConfirm={handleStatusConfirm}
          onCancel={() => { setSelectedOwner(null); setModalAction(null); }}
        />
      )}
    </div>
  );
};
