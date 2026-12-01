import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import {
  Receipt,
  Search,
  Filter,
  PlusCircle,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  RotateCcw,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  DollarSign,
} from 'lucide-react';
import { Select, Modal, Input, message, Spin, Checkbox } from 'antd';

export const ManualPaymentsList = () => {
  const [searchParams] = useSearchParams();
  const initialAction = searchParams.get('action');
  const initialOwnerId = searchParams.get('ownerId') || '';

  const [payments, setPayments] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Record Payment Modal
  const [recordModal, setRecordModal] = useState(initialAction === 'record');
  const [recordLoading, setRecordLoading] = useState(false);

  // Form fields
  const [formOrgId, setFormOrgId] = useState(initialOwnerId);
  const [formCategory, setFormCategory] = useState('main_subscription');
  const [formAmount, setFormAmount] = useState('');
  const [formMethod, setFormMethod] = useState('UPI');
  const [formTxRef, setFormTxRef] = useState('');
  const [formPlan, setFormPlan] = useState('STARTER');
  const [formDuration, setFormDuration] = useState(1);
  const [formStatus, setFormStatus] = useState('confirmed');
  const [formNotes, setFormNotes] = useState('');
  const [formActivateSub, setFormActivateSub] = useState(true);

  // Receipt modal
  const [receiptModal, setReceiptModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fetchPayments = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        search,
        status,
        paymentMethod,
      });

      const res = await superAdminApi.get(`/payments?${params.toString()}`);
      if (res.data.success) {
        setPayments(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const fetchOwnersList = async () => {
    try {
      const res = await superAdminApi.get('/owners?limit=100');
      if (res.data.success) {
        setOwners(res.data.data);
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    fetchPayments(1);
    fetchOwnersList();
  }, [status, paymentMethod]);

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
        setFormAmount('');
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

  const handleStatusChange = async (paymentId, newStatus) => {
    try {
      const res = await superAdminApi.patch(`/payments/${paymentId}/status`, { status: newStatus });
      if (res.data.success) {
        message.success(res.data.message);
        fetchPayments(pagination.page);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update payment status');
    }
  };

  const handleExportCsv = () => {
    const token = localStorage.getItem('levoralead_superadmin_token');
    const exportUrl = `${superAdminApi.defaults.baseURL}/reports/payments/export?token=${token}`;
    window.open(exportUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 m-0">Manual Payment & Billing Ledger</h2>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Record manual SaaS subscription charges, UPI / Bank / Cash transactions, and generate receipts
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-amber-700 hover:border-amber-300 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export CSV
          </button>

          <button
            onClick={() => setRecordModal(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20 transition-all hover:from-[#C5A257] hover:to-[#9F7624]"
          >
            <PlusCircle className="w-4 h-4" /> Record New Payment
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={(e) => { e.preventDefault(); fetchPayments(1); }} className="w-full md:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Payment Ref, Tx Ref, or Business..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
          />
        </form>

        <div className="flex items-center gap-3">
          <Select
            value={status}
            onChange={(val) => setStatus(val)}
            placeholder="Status"
            className="w-36"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'pending', label: 'Pending' },
              { value: 'refunded', label: 'Refunded' },
              { value: 'failed', label: 'Failed' },
            ]}
          />

          <Select
            value={paymentMethod}
            onChange={(val) => setPaymentMethod(val)}
            placeholder="Method"
            className="w-36"
            options={[
              { value: '', label: 'All Methods' },
              { value: 'UPI', label: 'UPI' },
              { value: 'Bank Transfer', label: 'Bank Transfer' },
              { value: 'Cash', label: 'Cash' },
              { value: 'Other', label: 'Other' },
            ]}
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-5 py-3.5">Payment Reference</th>
                <th className="px-4 py-3.5">Business & Owner</th>
                <th className="px-4 py-3.5">Category & Plan</th>
                <th className="px-4 py-3.5">Method & Ref</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="py-16 text-center text-slate-400"><Spin /></td></tr>
              ) : payments.length === 0 ? (
                <tr><td colSpan={8} className="py-16 text-center text-slate-400 font-medium">No payment records found</td></tr>
              ) : (
                payments.map((p) => {
                  const methodColors = {
                    UPI: 'bg-purple-50 text-purple-700 border-purple-200',
                    'Bank Transfer': 'bg-blue-50 text-blue-700 border-blue-200',
                    Cash: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                  };
                  const mBadge = methodColors[p.paymentMethod] || 'bg-slate-50 text-slate-700 border-slate-200';

                  return (
                    <tr key={p._id} className="hover:bg-slate-50/90 transition-colors group">
                      <td className="px-5 py-4">
                        <span className="font-mono font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/80 shadow-xs">
                          {p.paymentReference}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-bold text-slate-900 group-hover:text-amber-800 transition-colors">{p.organizationId?.name}</div>
                        <div className="text-[11px] text-slate-500 font-medium">{p.ownerId?.email}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="capitalize font-bold text-slate-800">{p.category?.replace('_', ' ')}</div>
                        <div className="text-[10px] text-indigo-700 uppercase font-black tracking-wider bg-indigo-50/80 px-2 py-0.5 rounded inline-block mt-0.5 border border-indigo-200/60">
                          {p.subscriptionPlan} • {p.durationMonths}mo
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${mBadge}`}>
                          {p.paymentMethod}
                        </span>
                        <div className="text-[10px] font-mono text-slate-400 mt-1">{p.transactionReference || 'No Ref'}</div>
                      </td>
                      <td className="px-4 py-4 text-slate-600 font-medium">{new Date(p.paymentDate).toLocaleDateString()}</td>
                      <td className="px-4 py-4"><StatusBadge status={p.status} /></td>
                      <td className="px-4 py-4 text-right font-black text-emerald-600 text-base">₹{p.amount?.toLocaleString('en-IN')}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => { setSelectedReceipt(p); setReceiptModal(true); }}
                            className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 shadow-xs transition-all"
                            title="View Receipt"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {p.status === 'pending' && (
                            <button
                              onClick={() => handleStatusChange(p._id, 'confirmed')}
                              className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100 shadow-xs transition-all"
                              title="Confirm Payment"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {p.status === 'confirmed' && (
                            <button
                              onClick={() => handleStatusChange(p._id, 'refunded')}
                              className="p-1.5 rounded-lg bg-purple-50 border border-purple-300 text-purple-700 hover:bg-purple-100 shadow-xs transition-all"
                              title="Refund Payment"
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

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)</span>
          <div className="flex items-center gap-2">
            <button onClick={() => fetchPayments(pagination.page - 1)} disabled={pagination.page <= 1 || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => fetchPayments(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm">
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
        styles={{ content: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A' } }}
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Tenant Business <span className="text-amber-600">*</span></label>
            <Select
              value={formOrgId || undefined}
              onChange={(val) => setFormOrgId(val)}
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
                onChange={(val) => setFormCategory(val)}
                className="w-full"
                options={[
                  { value: 'main_subscription', label: 'Main Subscription' },
                  { value: 'subscription_renewal', label: 'Renewal' },
                  { value: 'other_service', label: 'Other Service Charge' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (INR) <span className="text-amber-600">*</span></label>
              <Input type="number" value={formAmount} onChange={(e) => setFormAmount(e.target.value)} placeholder="e.g. 9999" className="!bg-slate-50 !border-slate-300 !text-slate-900" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
              <Select
                value={formMethod}
                onChange={(val) => setFormMethod(val)}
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
              <Input value={formTxRef} onChange={(e) => setFormTxRef(e.target.value)} placeholder="UTR or Bank Ref" className="!bg-slate-50 !border-slate-300 !text-slate-900" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subscription Plan</label>
              <Select
                value={formPlan}
                onChange={(val) => setFormPlan(val)}
                className="w-full"
                options={[
                  { value: 'STARTER', label: 'STARTER' },
                  { value: 'PROFESSIONAL', label: 'PROFESSIONAL' },
                  { value: 'ENTERPRISE', label: 'ENTERPRISE' },
                  { value: 'CUSTOM', label: 'CUSTOM' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Months)</label>
              <Input type="number" min={1} value={formDuration} onChange={(e) => setFormDuration(e.target.value)} className="!bg-slate-50 !border-slate-300 !text-slate-900" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Status</label>
            <Select
              value={formStatus}
              onChange={(val) => setFormStatus(val)}
              className="w-full"
              options={[
                { value: 'confirmed', label: 'Confirmed (Immediate Revenue)' },
                { value: 'pending', label: 'Pending Verification' },
              ]}
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <Checkbox checked={formActivateSub} onChange={(e) => setFormActivateSub(e.target.checked)} />
            <span className="text-xs text-slate-700">Auto-activate or extend subscription for this duration upon confirmation</span>
          </label>
        </div>
      </Modal>

      {/* Receipt Modal */}
      <Modal
        open={receiptModal}
        onCancel={() => setReceiptModal(false)}
        footer={null}
        title={<span className="text-slate-900 font-bold">Payment Receipt Preview</span>}
        styles={{ content: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A' } }}
      >
        {selectedReceipt && (
          <div className="space-y-4 pt-3 text-xs text-slate-700">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-[11px] text-slate-500 uppercase tracking-widest m-0 font-bold">Payment Receipt</p>
              <h3 className="text-xl font-mono font-extrabold text-amber-800 mt-1 m-0">{selectedReceipt.paymentReference}</h3>
              <p className="text-2xl font-bold text-emerald-600 mt-2 m-0">₹{selectedReceipt.amount?.toLocaleString('en-IN')}</p>
              <div className="mt-2"><StatusBadge status={selectedReceipt.status} /></div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between py-1.5 border-b border-slate-200"><span className="text-slate-500">Business:</span><span className="font-semibold text-slate-900">{selectedReceipt.organizationId?.name}</span></div>
              <div className="flex justify-between py-1.5 border-b border-slate-200"><span className="text-slate-500">Method:</span><span className="font-medium text-slate-800">{selectedReceipt.paymentMethod}</span></div>
              <div className="flex justify-between py-1.5 border-b border-slate-200"><span className="text-slate-500">Transaction Ref:</span><span className="font-mono text-slate-800">{selectedReceipt.transactionReference || 'N/A'}</span></div>
              <div className="flex justify-between py-1.5 border-b border-slate-200"><span className="text-slate-500">Date:</span><span>{new Date(selectedReceipt.paymentDate).toLocaleDateString()}</span></div>
              <div className="flex justify-between py-1.5"><span className="text-slate-500">Recorded By:</span><span className="font-medium text-slate-800">{selectedReceipt.recordedBy?.fullName || 'Super Admin'}</span></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
