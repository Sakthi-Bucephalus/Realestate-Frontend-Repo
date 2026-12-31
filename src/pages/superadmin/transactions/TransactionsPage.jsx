import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { ProfileAvatar } from '../../../components/common/ProfileAvatar';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { formatDateIST, formatCurrencyINR, resolveAssetUrl } from '../../../utils/assetUrl';
import {
  Search,
  RefreshCw,
  FileSpreadsheet,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ExternalLink,
} from 'lucide-react';
import { Select, Modal, Spin, Empty, message } from 'antd';

export const TransactionsPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [sortBy, setSortBy] = useState('paymentDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [selectedTx, setSelectedTx] = useState(null);

  const buildParams = useCallback(
    (page = 1) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        search,
        status,
        paymentMethod,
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
    [pagination.limit, search, status, paymentMethod, datePreset, month, year, fromDate, toDate, sortBy, sortOrder]
  );

  const fetchTransactions = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) return;
      try {
        setLoading(true);
        const res = await superAdminApi.get(`/payments?${buildParams(page).toString()}`);
        if (res.data?.success) {
          setTransactions(res.data.data || []);
          setPagination(res.data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
        }
      } catch (err) {
        message.error(err.response?.data?.message || 'Failed to load transactions');
      } finally {
        setLoading(false);
      }
    },
    [buildParams, datePreset, fromDate, toDate]
  );

  useEffect(() => {
    if (datePreset !== 'custom') {
      fetchTransactions(1);
    }
  }, [status, paymentMethod, datePreset, month, year, sortBy, sortOrder]);

  const handleToggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleExportCsv = () => {
    const token = localStorage.getItem('levoralead_superadmin_token') || '';
    const params = buildParams(1);
    params.set('token', token);
    window.open(`${superAdminApi.defaults.baseURL}/reports/payments/export?${params.toString()}`, '_blank');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#182230] m-0">
            Transactions Ledger
          </h2>
          <p className="text-xs text-[#667085] mt-1 m-0">
            Complete audit-backed history of subscription transactions, UTR references, and approval provenance
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-lg bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] hover:bg-[#F5EBD3] text-xs font-bold flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => fetchTransactions(pagination.page)}
            className="p-2 rounded-lg bg-white border border-[#E8E2D5] text-[#667085] hover:text-[#182230]"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B88A2E]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-[#E8E2D5] shadow-card space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchTransactions(1);
            }}
            className="w-full md:w-96 relative"
          >
            <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Owner, business, UTR, or reference..."
              className="w-full bg-[#F8F8F6] border border-[#E8E2D5] rounded-lg py-2 pl-9 pr-16 text-xs text-[#182230] focus:outline-none focus:bg-white focus:border-[#B88A2E]"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-2.5 py-0.5 rounded bg-[#0F172A] text-[#DEC07A] text-[11px] font-bold"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Select
              value={status}
              onChange={setStatus}
              className="w-40 font-semibold"
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'confirmed', label: 'Approved' },
                { value: 'pending', label: 'Pending' },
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
                { value: 'UPI', label: 'UPI' },
                { value: 'Bank Transfer', label: 'Bank Transfer' },
                { value: 'Cash', label: 'Cash' },
                { value: 'Other', label: 'Other' },
              ]}
            />
          </div>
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
              fetchTransactions(1);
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

      {/* Transactions Table (Desktop/Tablet) + Mobile Cards */}
      <div className="bg-white border border-[#E8E2D5] rounded-xl overflow-hidden shadow-card">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-[#182230]">
            <thead className="bg-[#0F172A] text-[#DEC07A] uppercase text-[11px] font-bold tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Owner &amp; Business</th>
                <th className="px-3 py-3.5">Plan</th>
                <th
                  className="px-3 py-3.5 text-right cursor-pointer"
                  onClick={() => handleToggleSort('amount')}
                >
                  <span className="inline-flex items-center gap-1">
                    Amount <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="px-3 py-3.5">Method &amp; UTR</th>
                <th
                  className="px-3 py-3.5 cursor-pointer"
                  onClick={() => handleToggleSort('paymentDate')}
                >
                  <span className="inline-flex items-center gap-1">
                    Date (IST) <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-3 py-3.5">Approval Info</th>
                <th className="px-4 py-3.5 text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EBD3]/60">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center"><Spin /></td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No transactions found" />
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => {
                  const ownerName = tx.ownerId
                    ? `${tx.ownerId.firstName || ''} ${tx.ownerId.lastName || ''}`.trim()
                    : 'Owner';
                  return (
                    <tr key={tx._id} className="hover:bg-[#FCF8EF]/70 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <ProfileAvatar src={tx.ownerId?.avatar} name={ownerName} size="sm" />
                          <div>
                            <div className="font-bold text-[#182230]">{ownerName}</div>
                            <div className="text-[11px] text-[#667085]">{tx.organizationId?.name || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#182230]">{tx.subscriptionPlan}</td>
                      <td className="px-3 py-3 text-right font-extrabold text-[#182230]">
                        {formatCurrencyINR(tx.amount)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold">{tx.paymentMethod}</div>
                        <div className="text-[11px] font-mono text-[#667085]">
                          {tx.transactionReference || tx.paymentReference}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[11px] text-[#525252] whitespace-nowrap">
                        {formatDateIST(tx.paymentDate, true)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="px-3 py-3 text-[11px] text-[#525252]">
                        {tx.approvedBy?.fullName ? (
                          <div>
                            <span className="font-semibold text-emerald-700">By {tx.approvedBy.fullName}</span>
                            {tx.approvedAt && <span className="block text-[10px]">{formatDateIST(tx.approvedAt)}</span>}
                          </div>
                        ) : tx.rejectedBy?.fullName ? (
                          <div>
                            <span className="font-semibold text-rose-700">Rejected by {tx.rejectedBy.fullName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Pending Review</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setSelectedTx(tx)}
                          className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-[#FCF8EF]"
                          title="View Transaction Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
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
          ) : transactions.length === 0 ? (
            <div className="py-10 text-center"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No transactions found" /></div>
          ) : (
            transactions.map((tx) => {
              const ownerName = tx.ownerId
                ? `${tx.ownerId.firstName || ''} ${tx.ownerId.lastName || ''}`.trim()
                : 'Owner';
              return (
                <div key={tx._id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProfileAvatar src={tx.ownerId?.avatar} name={ownerName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#182230] m-0 truncate">{ownerName}</p>
                        <p className="text-[11px] text-[#667085] m-0 truncate">{tx.organizationId?.name || '—'}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-black text-[#182230] m-0">{formatCurrencyINR(tx.amount)}</p>
                      <StatusBadge status={tx.status} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-[#F8F8F6] p-2.5 rounded-lg border border-[#E8E2D5]">
                    <div><span className="text-[#667085]">Plan:</span> <strong>{tx.subscriptionPlan}</strong></div>
                    <div><span className="text-[#667085]">Method:</span> <strong>{tx.paymentMethod}</strong></div>
                    <div className="truncate font-mono"><span className="text-[#667085] font-sans">UTR:</span> {tx.transactionReference || tx.paymentReference}</div>
                    <div><span className="text-[#667085]">Date:</span> {formatDateIST(tx.paymentDate)}</div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      onClick={() => setSelectedTx(tx)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E8E2D5] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Details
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
            <strong className="text-[#182230]">{pagination.totalPages}</strong> ({pagination.total} transactions)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchTransactions(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchTransactions(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Transaction Details Modal */}
      <Modal
        open={!!selectedTx}
        onCancel={() => setSelectedTx(null)}
        footer={null}
        width={540}
        title={<span className="text-sm font-extrabold text-[#182230]">Transaction Details</span>}
      >
        {selectedTx && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="p-4 rounded-xl bg-[#FCF8EF] border border-[#DEC07A] text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C671D] m-0">
                {selectedTx.paymentReference}
              </p>
              <p className="text-2xl font-black text-[#182230] mt-1 mb-2">
                {formatCurrencyINR(selectedTx.amount)}
              </p>
              <StatusBadge status={selectedTx.status} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-[#667085]">Business / Owner</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTx(null);
                    navigate(`/superadmin/owners/${selectedTx.organizationId?._id || selectedTx.organizationId}`);
                  }}
                  className="font-bold text-[#8C671D] hover:underline inline-flex items-center gap-1"
                >
                  {selectedTx.organizationId?.name || 'Owner'} <ExternalLink className="w-3 h-3" />
                </button>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-[#667085]">Plan</span>
                <span className="font-bold text-[#182230]">{selectedTx.subscriptionPlan}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-[#667085]">Payment Method &amp; UTR</span>
                <span className="font-mono font-semibold text-[#182230]">
                  {selectedTx.paymentMethod} • {selectedTx.transactionReference || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-[#667085]">Transaction Date (IST)</span>
                <span>{formatDateIST(selectedTx.paymentDate, true)}</span>
              </div>
              {selectedTx.approvedBy?.fullName && (
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-[#667085]">Approved By</span>
                  <span className="font-bold text-emerald-700">
                    {selectedTx.approvedBy.fullName} ({formatDateIST(selectedTx.approvedAt, true)})
                  </span>
                </div>
              )}
              {selectedTx.rejectionReason && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                  <strong>Rejection Reason:</strong> {selectedTx.rejectionReason}
                </div>
              )}
            </div>

            {(selectedTx.paymentProofUrl || selectedTx.receiptUrl) && (
              <div>
                <p className="font-bold text-[#182230] mb-2">Payment Proof:</p>
                <img
                  src={resolveAssetUrl(selectedTx.paymentProofUrl || selectedTx.receiptUrl)}
                  alt="Payment Screenshot"
                  className="max-h-64 w-full object-contain rounded-xl border border-[#E8E2D5] bg-[#F8F8F6] p-2"
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
