import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import {
  CreditCard,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Ban,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { Select, Modal, Input, message, Spin } from 'antd';

export const SubscriptionsList = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modals
  const [extendModal, setExtendModal] = useState(false);
  const [activateModal, setActivateModal] = useState(false);
  const [selectedSub, setSelectedSub] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [extendDays, setExtendDays] = useState(30);
  const [extendReason, setExtendReason] = useState('');
  const [activatePlan, setActivatePlan] = useState('STARTER');
  const [activateDuration, setActivateDuration] = useState(1);
  const [activatePrice, setActivatePrice] = useState(4999);
  const [activateReason, setActivateReason] = useState('');

  const fetchSubscriptions = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        search,
        status,
      });

      const res = await superAdminApi.get(`/subscriptions?${params.toString()}`);
      if (res.data.success) {
        setSubscriptions(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to fetch subscriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions(1);
  }, [status]);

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
        message.success(res.data.message);
        setExtendModal(false);
        fetchSubscriptions(pagination.page);
      }
    } catch (err) {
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
        message.success(res.data.message);
        setActivateModal(false);
        fetchSubscriptions(pagination.page);
      }
    } catch (err) {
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
        message.success('Trial has been expired.');
        fetchSubscriptions(pagination.page);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to expire trial');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 m-0">Subscription & Trial Management</h2>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Track 60-day tenant trials, extend access, expire evaluation tiers, and activate production subscriptions
          </p>
        </div>

        <button
          onClick={() => fetchSubscriptions(pagination.page)}
          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-sm"
          title="Refresh subscriptions"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={(e) => { e.preventDefault(); fetchSubscriptions(1); }} className="w-full md:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business name or email..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
          />
        </form>

        <Select
          value={status}
          onChange={(val) => setStatus(val)}
          placeholder="Filter by Status"
          className="w-48"
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'trial', label: 'Active Trial (60-Day)' },
            { value: 'active', label: 'Paid Active' },
            { value: 'expired', label: 'Expired' },
            { value: 'suspended', label: 'Suspended' },
          ]}
        />
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-5 py-3.5">Business / Tenant</th>
                <th className="px-4 py-3.5">Plan Tier</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Start Date</th>
                <th className="px-4 py-3.5">End Date</th>
                <th className="px-4 py-3.5 text-center">Remaining</th>
                <th className="px-5 py-3.5 text-center">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400"><Spin /></td>
                </tr>
              ) : subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400 font-medium">No subscription records found</td>
                </tr>
              ) : (
                subscriptions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-50/90 transition-colors group">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900 group-hover:text-amber-800 transition-colors">{sub.organizationId?.name || 'Unknown Business'}</div>
                      <div className="text-[11px] text-amber-800 font-semibold">{sub.ownerId?.email}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase bg-purple-50 text-purple-800 border border-purple-200">
                        {sub.planName}
                      </span>
                    </td>
                    <td className="px-4 py-4"><StatusBadge status={sub.status} /></td>
                    <td className="px-4 py-4 text-slate-600 font-medium">{new Date(sub.trialStartDate || sub.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4 text-slate-600 font-medium">
                      {sub.status === 'trial'
                        ? (sub.trialEndDate ? new Date(sub.trialEndDate).toLocaleDateString() : 'N/A')
                        : (sub.subscriptionEndDate ? new Date(sub.subscriptionEndDate).toLocaleDateString() : 'N/A')}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${sub.remainingDays <= 5 ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse' : 'bg-slate-100 text-slate-800 border border-slate-200'}`}>
                          {sub.remainingDays} days
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => { setSelectedSub(sub); setExtendModal(true); }}
                          className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100 text-xs font-bold shadow-xs transition-all"
                        >
                          Extend
                        </button>
                        <button
                          onClick={() => { setSelectedSub(sub); setActivateModal(true); }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold shadow-xs transition-all"
                        >
                          Activate
                        </button>
                        {sub.status === 'trial' && (
                          <button
                            onClick={() => handleExpireTrial(sub)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold shadow-xs transition-all"
                          >
                            Expire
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

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchSubscriptions(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchSubscriptions(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm"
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
        title={<span className="text-slate-900 font-bold">Extend Trial</span>}
        okText="Extend Trial"
        styles={{ content: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A' } }}
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Days</label>
            <Input type="number" value={extendDays} onChange={(e) => setExtendDays(e.target.value)} className="!bg-slate-50 !border-slate-300 !text-slate-900" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
            <Input.TextArea rows={2} value={extendReason} onChange={(e) => setExtendReason(e.target.value)} placeholder="Administrative reason for trial extension" className="!bg-slate-50 !border-slate-300 !text-slate-900" />
          </div>
        </div>
      </Modal>

      {/* Activate Modal */}
      <Modal
        open={activateModal}
        onCancel={() => setActivateModal(false)}
        onOk={handleActivateSubmit}
        confirmLoading={actionLoading}
        title={<span className="text-slate-900 font-bold">Activate Subscription Plan</span>}
        okText="Activate Subscription"
        styles={{ content: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A' } }}
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Plan</label>
            <Select
              value={activatePlan}
              onChange={(val) => setActivatePlan(val)}
              className="w-full"
              options={[
                { value: 'STARTER', label: 'STARTER (₹4,999/mo)' },
                { value: 'PROFESSIONAL', label: 'PROFESSIONAL (₹9,999/mo)' },
                { value: 'ENTERPRISE', label: 'ENTERPRISE (₹19,999/mo)' },
                { value: 'CUSTOM', label: 'CUSTOM PLAN' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Months)</label>
              <Input type="number" min={1} value={activateDuration} onChange={(e) => setActivateDuration(e.target.value)} className="!bg-slate-50 !border-slate-300 !text-slate-900" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Price (INR)</label>
              <Input type="number" value={activatePrice} onChange={(e) => setActivatePrice(e.target.value)} className="!bg-slate-50 !border-slate-300 !text-slate-900" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason / Notes</label>
            <Input.TextArea rows={2} value={activateReason} onChange={(e) => setActivateReason(e.target.value)} placeholder="Activation notes" className="!bg-slate-50 !border-slate-300 !text-slate-900" />
          </div>
        </div>
      </Modal>
    </div>
  );
};
