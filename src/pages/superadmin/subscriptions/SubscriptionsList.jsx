import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { ProfileAvatar } from '../../../components/common/ProfileAvatar';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { formatDateIST, formatCurrencyINR } from '../../../utils/assetUrl';
import { playSuccessSound, playFailureSound } from '../../../utils/notificationSound';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { Select, Modal, Input, message, Spin, Empty } from 'antd';

export const SubscriptionsList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modals
  const [extendModal, setExtendModal] = useState(false);
  const [activateModal, setActivateModal] = useState(false);
  const [selectedSub, setSelectedSub] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [extendDays, setExtendDays] = useState(30);
  const [extendReason, setExtendReason] = useState('');
  const [activatePlan, setActivatePlan] = useState('LevoraLead Pro');
  const [activateDuration, setActivateDuration] = useState(1);
  const [activatePrice, setActivatePrice] = useState(4999);
  const [activateReason, setActivateReason] = useState('');

  const fetchSubscriptions = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) return;
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          search,
          status,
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

        const res = await superAdminApi.get(`/subscriptions?${params.toString()}`);
        if (res.data?.success) {
          setSubscriptions(res.data.data || []);
          setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
        }
      } catch (err) {
        message.error(err.response?.data?.message || 'Failed to fetch subscriptions');
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, search, status, datePreset, month, year, fromDate, toDate]
  );

  useEffect(() => {
    if (datePreset !== 'custom') {
      fetchSubscriptions(1);
    }
  }, [status, datePreset, month, year]);

  const handleExtendTrialSubmit = async () => {
    if (!selectedSub) return;
    try {
      setActionLoading(true);
      const res = await superAdminApi.post('/subscriptions/extend-trial', {
        subscriptionId: selectedSub._id,
        additionalDays: extendDays,
        reason: extendReason,
      });
      if (res.data.success) {
        playSuccessSound();
        message.success(res.data.message);
        setExtendModal(false);
        fetchSubscriptions(pagination.page);
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Failed to extend trial');
    } finally {
      setActionLoading(false);
    }
  };

  const handleActivateSubmit = async () => {
    if (!selectedSub) return;
    try {
      setActionLoading(true);
      const res = await superAdminApi.post('/subscriptions/activate', {
        subscriptionId: selectedSub._id,
        planName: activatePlan,
        durationMonths: activateDuration,
        price: activatePrice,
        reason: activateReason,
      });
      if (res.data.success) {
        playSuccessSound();
        message.success(res.data.message);
        setActivateModal(false);
        fetchSubscriptions(pagination.page);
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Failed to activate subscription');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExpireTrial = async (sub) => {
    try {
      const res = await superAdminApi.post('/subscriptions/expire-trial', {
        subscriptionId: sub._id,
        reason: 'Trial manually expired by Super Admin',
      });
      if (res.data.success) {
        playSuccessSound();
        message.success('Trial has been expired.');
        fetchSubscriptions(pagination.page);
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Failed to expire trial');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#182230] m-0">
            Subscription Management
          </h2>
          <p className="text-xs text-[#667085] mt-1 m-0">
            Track active plans, free trials, expiries, renewals, and subscription lifecycle across all Owners
          </p>
        </div>

        <button
          onClick={() => fetchSubscriptions(pagination.page)}
          className="p-2.5 rounded-lg bg-white border border-[#E8E2D5] text-[#667085] hover:text-[#182230] transition-colors self-start sm:self-auto"
          title="Refresh subscriptions"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B88A2E]' : ''}`} />
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-[#E8E2D5] shadow-card space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchSubscriptions(1);
            }}
            className="w-full md:w-96 relative"
          >
            <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search business name, email, or plan..."
              className="w-full bg-[#F8F8F6] border border-[#E8E2D5] rounded-lg py-2 pl-9 pr-16 text-xs text-[#182230] focus:outline-none focus:bg-white focus:border-[#B88A2E]"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-2.5 py-0.5 rounded bg-[#0F172A] text-[#DEC07A] text-[11px] font-bold"
            >
              Search
            </button>
          </form>

          <Select
            value={status}
            onChange={setStatus}
            placeholder="Filter by Status"
            className="w-48 font-semibold"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'trial', label: 'Trial' },
              { value: 'expired', label: 'Expired' },
              { value: 'payment_pending', label: 'Pending' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />
        </div>

        <div className="pt-2 border-t border-[#E8E2D5]/70">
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
              fetchSubscriptions(1);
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

      {/* Table (Desktop/Tablet) + Mobile Cards */}
      <div className="bg-white border border-[#E8E2D5] rounded-xl overflow-hidden shadow-card">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-[#182230]">
            <thead className="bg-[#0F172A] text-[#DEC07A] uppercase text-[11px] font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Owner &amp; Business</th>
                <th className="px-3 py-3.5">Subscription Plan</th>
                <th className="px-3 py-3.5 text-right">Amount</th>
                <th className="px-3 py-3.5">Start Date</th>
                <th className="px-3 py-3.5">Expiry Date</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-3 py-3.5">Trial</th>
                <th className="px-3 py-3.5">Renewal</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EBD3]/60">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center"><Spin /></td>
                </tr>
              ) : subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center">
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No subscription records found" />
                  </td>
                </tr>
              ) : (
                subscriptions.map((sub) => {
                  const ownerName = sub.ownerId
                    ? `${sub.ownerId.firstName || ''} ${sub.ownerId.lastName || ''}`.trim()
                    : 'Owner';
                  const startDt = sub.subscriptionStartDate || sub.trialStartDate || sub.createdAt;
                  const endDt = sub.expiryDate || sub.subscriptionEndDate || sub.trialEndDate;
                  return (
                    <tr key={sub._id} className="hover:bg-[#FCF8EF]/70 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <ProfileAvatar src={sub.ownerId?.avatar} name={ownerName} size="sm" />
                          <div>
                            <button
                              type="button"
                              onClick={() => navigate(`/superadmin/owners/${sub.organizationId?._id || sub.organizationId}`)}
                              className="font-bold text-[#182230] hover:text-[#8C671D] bg-transparent border-0 p-0 text-left cursor-pointer"
                            >
                              {ownerName}
                            </button>
                            <div className="text-[11px] text-[#667085]">{sub.organizationId?.name || 'Unknown Business'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 font-bold text-[#8C671D]">{sub.planName}</td>
                      <td className="px-3 py-3.5 text-right font-extrabold text-[#182230]">
                        {formatCurrencyINR(sub.price)}
                      </td>
                      <td className="px-3 py-3.5 text-[11px] text-[#525252] whitespace-nowrap">
                        {formatDateIST(startDt)}
                      </td>
                      <td className="px-3 py-3.5 text-[11px] whitespace-nowrap">
                        <div className="font-semibold text-[#182230]">{formatDateIST(endDt)}</div>
                        <span className="text-[10px] text-[#667085]">{sub.remainingDays}d remaining</span>
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusBadge status={sub.effectiveStatus || sub.status} />
                      </td>
                      <td className="px-3 py-3.5 text-[11px] font-semibold text-[#525252]">
                        {sub.trialStatus || '—'}
                      </td>
                      <td className="px-3 py-3.5 text-[11px]">
                        {sub.renewalStatus === 'Scheduled' ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                            Queued
                          </span>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedSub(sub);
                              setExtendModal(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] hover:bg-[#F5EBD3] text-[11px] font-bold"
                          >
                            Extend
                          </button>
                          <button
                            onClick={() => {
                              setSelectedSub(sub);
                              setActivatePlan(sub.planName || 'LevoraLead Pro');
                              setActivatePrice(sub.price || 4999);
                              setActivateModal(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold"
                          >
                            Activate
                          </button>
                          {sub.status === 'trial' && (
                            <button
                              onClick={() => handleExpireTrial(sub)}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-300 text-rose-700 hover:bg-rose-100 text-[11px] font-bold"
                            >
                              Expire
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Compact Cards */}
        <div className="md:hidden divide-y divide-[#E8E2D5]">
          {loading ? (
            <div className="py-10 text-center"><Spin /></div>
          ) : subscriptions.length === 0 ? (
            <div className="py-10 text-center"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No subscription records found" /></div>
          ) : (
            subscriptions.map((sub) => {
              const ownerName = sub.ownerId
                ? `${sub.ownerId.firstName || ''} ${sub.ownerId.lastName || ''}`.trim()
                : 'Owner';
              const endDt = sub.expiryDate || sub.subscriptionEndDate || sub.trialEndDate;
              return (
                <div key={sub._id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProfileAvatar src={sub.ownerId?.avatar} name={ownerName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#182230] m-0 truncate">{ownerName}</p>
                        <p className="text-[11px] text-[#667085] m-0 truncate">{sub.organizationId?.name}</p>
                      </div>
                    </div>
                    <StatusBadge status={sub.effectiveStatus || sub.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-[#F8F8F6] p-2.5 rounded-lg border border-[#E8E2D5]">
                    <div><span className="text-[#667085]">Plan:</span> <strong>{sub.planName}</strong></div>
                    <div><span className="text-[#667085]">Amount:</span> <strong>{formatCurrencyINR(sub.price)}</strong></div>
                    <div><span className="text-[#667085]">Expiry:</span> {formatDateIST(endDt)}</div>
                    <div><span className="text-[#667085]">Remaining:</span> <strong>{sub.remainingDays}d</strong></div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => { setSelectedSub(sub); setExtendModal(true); }}
                      className="px-2.5 py-1 rounded-lg bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] text-[11px] font-bold"
                    >
                      Extend
                    </button>
                    <button
                      onClick={() => {
                        setSelectedSub(sub);
                        setActivatePlan(sub.planName || 'LevoraLead Pro');
                        setActivatePrice(sub.price || 4999);
                        setActivateModal(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-bold"
                    >
                      Activate
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 bg-[#F8F8F6] border-t border-[#E8E2D5] flex items-center justify-between text-xs text-[#667085] font-medium">
          <span>
            Page <strong className="text-[#182230]">{pagination.page}</strong> of{' '}
            <strong className="text-[#182230]">{pagination.totalPages}</strong> ({pagination.total} records)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchSubscriptions(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchSubscriptions(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Extend Modal */}
      <Modal
        open={extendModal}
        onCancel={() => setExtendModal(false)}
        onOk={handleExtendTrialSubmit}
        confirmLoading={actionLoading}
        title={<span className="text-[#182230] font-bold">Extend Trial</span>}
        okText="Extend Trial"
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Days</label>
            <Input type="number" value={extendDays} onChange={(e) => setExtendDays(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
            <Input.TextArea rows={2} value={extendReason} onChange={(e) => setExtendReason(e.target.value)} placeholder="Administrative reason for trial extension" />
          </div>
        </div>
      </Modal>

      {/* Activate Modal */}
      <Modal
        open={activateModal}
        onCancel={() => setActivateModal(false)}
        onOk={handleActivateSubmit}
        confirmLoading={actionLoading}
        title={<span className="text-[#182230] font-bold">Activate Subscription Plan</span>}
        okText="Activate Subscription"
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Name</label>
            <Input value={activatePlan} onChange={(e) => setActivatePlan(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Months)</label>
              <Input type="number" min={1} value={activateDuration} onChange={(e) => setActivateDuration(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (INR)</label>
              <Input type="number" value={activatePrice} onChange={(e) => setActivatePrice(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason / Notes</label>
            <Input.TextArea rows={2} value={activateReason} onChange={(e) => setActivateReason(e.target.value)} placeholder="Activation notes" />
          </div>
        </div>
      </Modal>
    </div>
  );
};
