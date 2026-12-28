import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { formatDateIST, formatCurrencyINR, resolveAssetUrl } from '../../../utils/assetUrl';
import {
  Search,
  PlusCircle,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Eye,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';
import { Select, Modal, Input, message, Spin, Checkbox, Avatar } from 'antd';

export const ManualPaymentsList = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialAction = searchParams.get('action');
  const initialOwnerId = searchParams.get('ownerId') || '';

  const [payments, setPayments] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, confirmed: 0, rejected: 0 });
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Record Payment Modal
  const [recordModal, setRecordModal] = useState(initialAction === 'record');
  const [recordLoading, setRecordLoading] = useState(false);

  const [formOrgId, setFormOrgId] = useState(initialOwnerId);
  const [formCategory, setFormCategory] = useState('main_subscription');
  const [formAmount, setFormAmount] = useState('');
  const [formMethod, setFormMethod] = useState('UPI');
  const [formTxRef, setFormTxRef] = useState('');
  const [formPlan, setFormPlan] = useState('LevoraLead Pro');
  const [formDuration, setFormDuration] = useState(1);
  const [formStatus, setFormStatus] = useState('confirmed');
  const [formNotes, setFormNotes] = useState('');
  const [formActivateSub, setFormActivateSub] = useState(true);

  // Receipt / Details modal
  const [receiptModal, setReceiptModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Approve / Reject modal
  const [actionPayment, setActionPayment] = useState(null);
  const [actionType, setActionType] = useState(null); // 'approve' | 'reject'
  const [actionLoading, setActionLoading] = useState(false);

  const buildQueryParams = useCallback(
    (page = 1) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        search,
        status,
        paymentMethod,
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
    },
    [pagination.limit, search, status, paymentMethod, datePreset, month, year, fromDate, toDate]
  );

  const fetchPayments = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) return;
      try {
        setLoading(true);
        const params = buildQueryParams(page);
        const res = await superAdminApi.get(`/payments?${params.toString()}`);
        if (res.data.success) {
          setPayments(res.data.data || []);
          setCounts(res.data.counts || { pending: 0, confirmed: 0, rejected: 0 });
          setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
        }
      } catch (err) {
        message.error(err.response?.data?.message || 'Failed to fetch payments');
      } finally {
        setLoading(false);
      }
    },
    [buildQueryParams, datePreset, fromDate, toDate]
  );

  const fetchOwnersAndDefaults = async () => {
    try {
      const [ownersRes, settingsRes] = await Promise.all([
        superAdminApi.get('/owners?limit=100'),
        superAdminApi.get('/settings'),
      ]);
      if (ownersRes.data.success) setOwners(ownersRes.data.data || []);
      if (settingsRes.data.success && settingsRes.data.data) {
        const s = settingsRes.data.data;
        setFormPlan(s.planName || 'LevoraLead Pro');
        if (!formAmount && s.price) setFormAmount(String(s.price));
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (datePreset !== 'custom') fetchPayments(1);
  }, [status, paymentMethod, datePreset, month, year]);

  useEffect(() => {
    fetchOwnersAndDefaults();
  }, []);

  const handleRecordPaymentSubmit = async () => {
    if (!formOrgId || !formAmount) {
      message.error('Please select an Organization and enter payment amount.');
      return;
    }

    try {
      setRecordLoading(true);
      const payload = {
        organizationId: formOrgId,
        category: formCategory,
        amount: formAmount,
        paymentMethod: formMethod,
        transactionReference: formTxRef,
        subscriptionPlan: formPlan,
        durationMonths: formDuration,
        status: formStatus,
        notes: formNotes,
        activateSubscriptionNow: formActivateSub,
      };

      const res = await superAdminApi.post('/payments', payload);
      if (res.data.success) {
        message.success(res.data.message);
        setRecordModal(false);
        setFormTxRef('');
        setFormNotes('');
        fetchPayments(1);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setRecordLoading(false);
    }
  };

  const handleApproveOrRejectConfirm = async (reason) => {
    if (!actionPayment || !actionType) return;
    try {
      setActionLoading(true);
      if (actionType === 'approve') {
        const res = await superAdminApi.post(`/payments/${actionPayment._id}/approve`, {
          notes: reason || 'Verified and approved by Super Admin',
        });
        if (res.data.success) {
          message.success(res.data.message);
        }
      } else {
        const res = await superAdminApi.post(`/payments/${actionPayment._id}/reject`, {
          reason,
        });
        if (res.data.success) {
          message.success(res.data.message);
        }
      }
      setActionPayment(null);
      setActionType(null);
      setReceiptModal(false);
      fetchPayments(pagination.page);
    } catch (err) {
      message.error(err.response?.data?.message || `Failed to ${actionType} payment`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefund = async (paymentId) => {
    try {
      const res = await superAdminApi.patch(`/payments/${paymentId}/status`, {
        status: 'refunded',
        refundReason: 'Refunded by Super Admin',
      });
      if (res.data.success) {
        message.success(res.data.message);
        fetchPayments(pagination.page);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to refund payment');
    }
  };

  const handleExportCsv = () => {
    const token = localStorage.getItem('levoralead_superadmin_token');
    const params = buildQueryParams(1);
    params.set('token', token || '');
    window.open(`${superAdminApi.defaults.baseURL}/reports/payments/export?${params.toString()}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Payment Requests &amp; Verification</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Review customer QR / UTR payment submissions, verify proofs, approve renewals, or record manual payments
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export CSV
          </button>

          <button
            onClick={() => setRecordModal(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20"
          >
            <PlusCircle className="w-4 h-4" /> Record Manual Payment
          </button>
        </div>
      </div>

      {/* Quick Counts */}
      <div className="grid grid-cols-3 gap-3">
        <div
          onClick={() => setStatus(status === 'pending' ? '' : 'pending')}
          className={`bg-white border rounded-2xl p-4 shadow-sm cursor-pointer transition-all ${
            status === 'pending' ? 'border-amber-400 ring-1 ring-amber-400' : 'border-slate-200 hover:border-amber-300'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-500 block">Pending Verification</span>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{counts.pending}</span>
        </div>
        <div
          onClick={() => setStatus(status === 'confirmed' ? '' : 'confirmed')}
          className={`bg-white border rounded-2xl p-4 shadow-sm cursor-pointer transition-all ${
            status === 'confirmed' ? 'border-emerald-400 ring-1 ring-emerald-400' : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-500 block">Approved / Confirmed</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{counts.confirmed}</span>
        </div>
        <div
          onClick={() => setStatus(status === 'rejected' ? '' : 'rejected')}
          className={`bg-white border rounded-2xl p-4 shadow-sm cursor-pointer transition-all ${
            status === 'rejected' ? 'border-rose-400 ring-1 ring-rose-400' : 'border-slate-200 hover:border-rose-300'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-500 block">Rejected / Failed</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{counts.rejected}</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchPayments(1);
            }}
            className="w-full md:w-96 relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Payment Ref, UTR, Owner, or Business..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E]"
            />
          </form>

          <div className="flex items-center gap-3 flex-wrap w-full md:w-auto">
            <Select
              value={status}
              onChange={setStatus}
              className="w-40 font-semibold"
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'pending', label: 'Pending Verification' },
                { value: 'confirmed', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
                { value: 'refunded', label: 'Refunded' },
              ]}
            />
            <Select
              value={paymentMethod}
              onChange={setPaymentMethod}
              className="w-36 font-semibold"
              options={[
                { value: '', label: 'All Methods' },
                { value: 'UPI', label: 'UPI / QR' },
                { value: 'Bank Transfer', label: 'Bank Transfer' },
                { value: 'Cash', label: 'Cash' },
                { value: 'Other', label: 'Other' },
              ]}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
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
              fetchPayments(1);
            }}
            onClear={() => { setDatePreset('all_time'); setFromDate(''); setToDate(''); setCustomError(''); }}
            customError={customError}
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
              <tr>
                <th className="px-5 py-3.5">Owner &amp; Business</th>
                <th className="px-4 py-3.5">Payment Ref &amp; UTR</th>
                <th className="px-4 py-3.5">Plan &amp; Type</th>
                <th className="px-4 py-3.5">Submitted Date (IST)</th>
                <th className="px-4 py-3.5 text-center">Proof</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="py-16 text-center"><Spin /></td></tr>
              ) : payments.length === 0 ? (
                <tr><td colSpan={8} className="py-16 text-center text-slate-400 font-medium">No payment records found</td></tr>
              ) : (
                payments.map((p) => {
                  const ownerName = p.ownerId ? `${p.ownerId.firstName} ${p.ownerId.lastName}`.trim() : 'Owner';
                  const proofUrl = resolveAssetUrl(p.paymentProofUrl || p.receiptUrl);
                  return (
                    <tr key={p._id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar size={34} src={resolveAssetUrl(p.ownerId?.avatar)} className="bg-amber-100 text-amber-800 font-black">
                            {ownerName.charAt(0).toUpperCase()}
                          </Avatar>
                          <div>
                            <div
                              onClick={() => navigate(`/superadmin/owners/${p.organizationId?._id || p.organizationId}`)}
                              className="font-bold text-slate-900 hover:text-amber-700 cursor-pointer"
                            >
                              {ownerName}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {p.organizationId?.name} • {p.ownerId?.email || p.organizationId?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-bold text-amber-900 text-[11px]">{p.paymentReference}</div>
                        <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                          UTR: {p.transactionReference || 'N/A'} ({p.paymentMethod})
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-800">{p.subscriptionPlan}</div>
                        <div className="text-[10px] text-slate-500 capitalize">
                          {p.category?.replace('_', ' ')} •{' '}
                          {p.durationDays > 0 ? `${p.durationDays} days` : `${p.durationMonths || 1} month(s)`}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[11px] text-slate-600 whitespace-nowrap">
                        {formatDateIST(p.paymentDate, true)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {proofUrl ? (
                          <button
                            onClick={() => { setSelectedReceipt(p); setReceiptModal(true); }}
                            className="px-2 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold inline-flex items-center gap-1"
                          >
                            <ImageIcon className="w-3 h-3" /> Proof
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5"><StatusBadge status={p.status} /></td>
                      <td className="px-4 py-3.5 text-right font-black text-emerald-700 text-sm">
                        {formatCurrencyINR(p.amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => { setSelectedReceipt(p); setReceiptModal(true); }}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {p.status === 'pending' && (
                            <>
                              <button
                                onClick={() => { setActionPayment(p); setActionType('approve'); }}
                                className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold inline-flex items-center gap-1"
                                title="Approve Payment"
                              >
                                <CheckCircle className="w-3.5 h-3.5" /> Approve
                              </button>
                              <button
                                onClick={() => { setActionPayment(p); setActionType('reject'); }}
                                className="px-2 py-1 rounded-lg bg-rose-50 border border-rose-300 text-rose-700 hover:bg-rose-100 text-[11px] font-bold inline-flex items-center gap-1"
                                title="Reject Payment"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                            </>
                          )}

                          {p.status === 'confirmed' && (
                            <button
                              onClick={() => handleRefund(p._id)}
                              className="p-1.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-700 hover:bg-purple-100"
                              title="Mark Refunded"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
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

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)</span>
          <div className="flex items-center gap-2">
            <button onClick={() => fetchPayments(pagination.page - 1)} disabled={pagination.page <= 1 || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => fetchPayments(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        open={recordModal}
        onCancel={() => setRecordModal(false)}
        onOk={handleRecordPaymentSubmit}
        confirmLoading={recordLoading}
        title={<span className="text-slate-900 font-bold">Record Manual Subscription Payment</span>}
        okText="Record Payment"
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Tenant Business *</label>
            <Select
              value={formOrgId || undefined}
              onChange={setFormOrgId}
              placeholder="Choose Tenant"
              className="w-full"
              showSearch
              filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
              options={owners.map((o) => ({ value: o.id, label: `${o.businessName} (${o.ownerName})` }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Category</label>
              <Select
                value={formCategory}
                onChange={setFormCategory}
                className="w-full"
                options={[
                  { value: 'main_subscription', label: 'Main Subscription' },
                  { value: 'subscription_renewal', label: 'Renewal' },
                  { value: 'other_service', label: 'Other Service' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (INR) *</label>
              <Input type="number" value={formAmount} onChange={(e) => setFormAmount(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
              <Select
                value={formMethod}
                onChange={setFormMethod}
                className="w-full"
                options={[
                  { value: 'UPI', label: 'UPI' },
                  { value: 'Bank Transfer', label: 'Bank Transfer' },
                  { value: 'Cash', label: 'Cash' },
                  { value: 'Other', label: 'Other' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Transaction Ref / UTR</label>
              <Input value={formTxRef} onChange={(e) => setFormTxRef(e.target.value)} placeholder="UTR or Bank Ref" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Name</label>
              <Input value={formPlan} onChange={(e) => setFormPlan(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Months)</label>
              <Input type="number" min={1} value={formDuration} onChange={(e) => setFormDuration(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Status</label>
            <Select
              value={formStatus}
              onChange={setFormStatus}
              className="w-full"
              options={[
                { value: 'confirmed', label: 'Approved / Confirmed' },
                { value: 'pending', label: 'Pending Verification' },
              ]}
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <Checkbox checked={formActivateSub} onChange={(e) => setFormActivateSub(e.target.checked)} />
            <span className="text-xs text-slate-700">Activate or extend subscription on confirmation (preserving remaining days)</span>
          </label>
        </div>
      </Modal>

      {/* Payment Details / Receipt / Proof Modal */}
      <Modal
        open={receiptModal}
        onCancel={() => setReceiptModal(false)}
        footer={null}
        width={560}
        title={<span className="text-slate-900 font-bold">Payment Request Details</span>}
      >
        {selectedReceipt && (
          <div className="space-y-4 pt-3 text-xs text-slate-700">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-[11px] text-slate-500 uppercase tracking-widest m-0 font-bold">Payment Reference</p>
              <h3 className="text-xl font-mono font-extrabold text-amber-800 mt-1 m-0">{selectedReceipt.paymentReference}</h3>
              <p className="text-2xl font-bold text-emerald-600 mt-2 m-0">{formatCurrencyINR(selectedReceipt.amount)}</p>
              <div className="mt-2"><StatusBadge status={selectedReceipt.status} /></div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-500">Business / Owner:</span>
                <button
                  type="button"
                  onClick={() => {
                    setReceiptModal(false);
                    navigate(`/superadmin/owners/${selectedReceipt.organizationId?._id || selectedReceipt.organizationId}`);
                  }}
                  className="font-semibold text-amber-800 hover:underline inline-flex items-center gap-1"
                >
                  {selectedReceipt.organizationId?.name} <ExternalLink className="w-3 h-3" />
                </button>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-500">Method &amp; UTR:</span>
                <span className="font-mono text-slate-800">{selectedReceipt.paymentMethod} • {selectedReceipt.transactionReference || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span className="text-slate-500">Submitted (IST):</span>
                <span>{formatDateIST(selectedReceipt.paymentDate, true)}</span>
              </div>
              {selectedReceipt.appliedStartDate && (
                <div className="flex justify-between py-1.5 border-b border-slate-200">
                  <span className="text-slate-500">Granted Period:</span>
                  <span className="font-bold text-emerald-700">
                    {formatDateIST(selectedReceipt.appliedStartDate)} &rarr; {formatDateIST(selectedReceipt.appliedEndDate)}
                  </span>
                </div>
              )}
              {selectedReceipt.rejectionReason && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                  <strong>Rejection Reason:</strong> {selectedReceipt.rejectionReason}
                </div>
              )}
            </div>

            {(selectedReceipt.paymentProofUrl || selectedReceipt.receiptUrl) && (
              <div>
                <p className="font-bold text-slate-900 mb-2">Uploaded Payment Proof:</p>
                <img
                  src={resolveAssetUrl(selectedReceipt.paymentProofUrl || selectedReceipt.receiptUrl)}
                  alt="Payment Proof"
                  className="max-h-72 w-full object-contain rounded-xl border border-slate-200 bg-slate-50 p-2"
                />
              </div>
            )}

            {selectedReceipt.status === 'pending' && (
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => { setActionPayment(selectedReceipt); setActionType('reject'); }}
                  className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 font-bold"
                >
                  Reject
                </button>
                <button
                  onClick={() => { setActionPayment(selectedReceipt); setActionType('approve'); }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                >
                  Approve &amp; Unlock Subscription
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Approve / Reject Confirm Modal */}
      {actionPayment && actionType && (
        <ConfirmModal
          open={!!actionPayment}
          title={
            actionType === 'approve'
              ? `Approve Payment ${actionPayment.paymentReference}?`
              : `Reject Payment ${actionPayment.paymentReference}?`
          }
          content={
            actionType === 'approve'
              ? `Verify UTR "${actionPayment.transactionReference || 'N/A'}" for ${formatCurrencyINR(actionPayment.amount)}. Approving will immediately activate an expired subscription or schedule the next period after an active subscription's expiry date.`
              : 'Rejecting will notify the Owner and keep their subscription locked. Please provide a clear rejection reason.'
          }
          confirmText={actionType === 'approve' ? 'Approve & Activate' : 'Reject Payment'}
          isDanger={actionType === 'reject'}
          requireReason={actionType === 'reject'}
          reasonPlaceholder="Enter rejection reason (e.g. UTR mismatch, payment not received)..."
          loading={actionLoading}
          onConfirm={handleApproveOrRejectConfirm}
          onCancel={() => { setActionPayment(null); setActionType(null); }}
        />
      )}
    </div>
  );
};
