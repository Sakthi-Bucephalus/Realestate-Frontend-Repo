import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { resolveAssetUrl, formatDateIST, formatCurrencyINR } from '../../utils/assetUrl';
import { GooglePayLogo, PhonePeLogo, PaytmLogo } from '../../components/common/BrandIcons';
import { playSuccessSound, playFailureSound } from '../../utils/notificationSound';
import {
  QrCode,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Upload,
  ShieldCheck,
  RefreshCw,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { Input, Select, Spin, Tag, Alert, message } from 'antd';

export const SubscriptionPage = () => {
  const { user, refreshUser, isMD } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [utr, setUtr] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [notes, setNotes] = useState('');
  const [proofPreview, setProofPreview] = useState('');
  const [proofMime, setProofMime] = useState('');
  const [proofName, setProofName] = useState('');

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/subscription/status');
      if (res.data.success && res.data.data) {
        const d = res.data.data;
        setOverview(d);
        if (!amount && d.planConfig?.price) {
          setAmount(String(d.planConfig.price));
        }
      }
    } catch {
      message.error('Failed to load subscription details');
    } finally {
      setLoading(false);
    }
  }, [amount]);

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleProofSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      message.error('Unsupported proof format. Use PNG, JPG, JPEG, or WEBP.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      message.error('Payment proof must be under 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProofPreview(reader.result);
      setProofMime(file.type);
      setProofName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!utr || utr.trim().length < 4) {
      message.error('Please enter a valid UTR / Transaction ID.');
      return;
    }

    try {
      setSubmitting(true);
      const formattedNotes =
        paymentMethod === 'UPI' && upiApp
          ? [upiApp ? `Paid via ${upiApp}` : '', notes].filter(Boolean).join(' — ')
          : notes;

      const res = await api.post('/subscription/payment-request', {
        transactionReference: utr.trim(),
        amount: amount || overview?.planConfig?.price,
        paymentMethod,
        notes: formattedNotes,
        paymentProofBase64: proofPreview,
        paymentProofMime: proofMime,
      });

      if (res.data.success) {
        playSuccessSound();
        message.success(res.data.message);
        setUtr('');
        setNotes('');
        setProofPreview('');
        setProofName('');
        await fetchOverview();
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Failed to submit payment request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="py-24 text-center bg-white rounded-xl border border-[#E8E2D5]">
        <Spin size="large" />
        <p className="mt-3 text-xs font-bold text-[#8C671D]">Loading Subscription Status...</p>
      </div>
    );
  }

  const plan = overview?.planConfig || {};
  const qrUrl = resolveAssetUrl(plan.qrCodePath);
  const canPay = isMD || user?.role === 'admin';
  const durationLabel = `${plan.durationValue || 30} ${plan.durationUnit === 'months' ? 'Month(s)' : 'Days'}`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
            <Sparkles className="w-3 h-3" /> LevoraLead Platform Subscription
          </div>
          <h2 className="text-xl font-extrabold text-[#262626] m-0">
            {overview?.isExpired
              ? 'Subscription Expired — Unlock Your Features'
              : 'Manage Your Subscription & Renewals'}
          </h2>
          <p className="text-xs text-[#737373] mt-1 m-0">
            One unified LevoraLead subscription unlocks Instagram Automation, Facebook Instant Forms, CRM, Properties, Site Visits, Bookings, and Team Access.
          </p>
        </div>

        <button
          onClick={fetchOverview}
          className="px-3.5 py-2 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5] text-xs font-bold text-[#262626] hover:border-[#B88A2E] flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Status
        </button>
      </div>

      {/* Expiry or Pending Verification Alert */}
      {overview?.isExpired && (
        <Alert
          type="error"
          showIcon
          icon={<AlertTriangle className="w-5 h-5" />}
          message={<span className="font-bold">Your LevoraLead subscription has expired</span>}
          description={
            <span>
              Expired on <strong>{overview.expiryDateIST || formatDateIST(overview.expiryDate)}</strong>. Complete the QR payment below and enter your UTR / Transaction ID to unlock full platform access for your team.
            </span>
          }
        />
      )}

      {overview?.latestPendingPayment && (
        <Alert
          type="warning"
          showIcon
          icon={<Clock className="w-5 h-5" />}
          message={
            <span className="font-bold">
              Payment Pending Verification ({overview.latestPendingPayment.paymentReference})
            </span>
          }
          description={
            <span>
              Submitted <strong>{formatCurrencyINR(overview.latestPendingPayment.amount)}</strong> (UTR:{' '}
              <code className="font-mono">{overview.latestPendingPayment.transactionReference}</code>) on{' '}
              {formatDateIST(overview.latestPendingPayment.paymentDate, true)}. Super Admin verification is required before access is unlocked or extended.
            </span>
          }
        />
      )}

      {overview?.latestRejectedPayment && !overview?.latestPendingPayment && overview?.isExpired && (
        <Alert
          type="error"
          showIcon
          message={`Previous Payment Rejected (${overview.latestRejectedPayment.paymentReference})`}
          description={`Reason: ${overview.latestRejectedPayment.rejectionReason || 'Verification failed'}. Please submit a valid UTR and payment proof.`}
        />
      )}

      {/* Current Subscription Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-4">
          <span className="text-[11px] font-bold text-[#737373] uppercase block">Current Status</span>
          <div className="mt-2 flex items-center gap-2">
            <Tag
              color={
                overview?.status === 'active'
                  ? 'success'
                  : overview?.status === 'trial'
                  ? 'gold'
                  : 'error'
              }
              className="text-xs font-extrabold uppercase m-0 px-2.5 py-0.5"
            >
              {overview?.status === 'trial' ? 'FREE TRIAL' : overview?.status || 'NONE'}
            </Tag>
          </div>
          <span className="text-[11px] text-[#737373] block mt-1.5">{overview?.planName || plan.planName}</span>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-4">
          <span className="text-[11px] font-bold text-[#737373] uppercase block">Expiry Date (IST)</span>
          <p className="text-base font-extrabold text-[#262626] mt-2 m-0">
            {overview?.expiryDateIST || formatDateIST(overview?.expiryDate)}
          </p>
          <span className="text-[11px] text-[#8C671D] font-bold block mt-1">
            {overview?.isExpired ? 'Expired' : `${overview?.remainingDays ?? 0} day(s) remaining`}
          </span>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-4">
          <span className="text-[11px] font-bold text-[#737373] uppercase block">Platform Plan Price</span>
          <p className="text-xl font-black text-[#262626] mt-2 m-0">
            {formatCurrencyINR(plan.price)}
          </p>
          <span className="text-[11px] text-[#737373] block mt-1">Duration: {durationLabel}</span>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-4">
          <span className="text-[11px] font-bold text-[#737373] uppercase block">Next Scheduled Period</span>
          {overview?.scheduledRenewal?.isScheduled ? (
            <>
              <p className="text-sm font-extrabold text-emerald-700 mt-2 m-0">
                {formatDateIST(overview.scheduledRenewal.startDate)} &rarr; {formatDateIST(overview.scheduledRenewal.endDate)}
              </p>
              <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
                Early renewal queued (days preserved)
              </span>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-[#262626] mt-2 m-0">No renewal queued</p>
              <span className="text-[11px] text-[#737373] block mt-1">
                Early renewals start after current expiry
              </span>
            </>
          )}
        </div>
      </div>

      {/* Payment QR & Submission Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Configured Payment QR */}
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#262626] m-0 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#B88A2E]" /> Step 1: Scan &amp; Pay via QR
            </h3>
            <span className="text-xs font-black text-[#8C671D] bg-[#FCF8EF] border border-[#DEC07A] px-2.5 py-1 rounded-lg">
              {formatCurrencyINR(plan.price)} / {durationLabel}
            </span>
          </div>

          <p className="text-xs text-[#525252] m-0 leading-relaxed">
            {plan.paymentInstructions ||
              'Scan the QR code below with any UPI app, complete the payment, and submit your UTR / Transaction ID for verification.'}
          </p>

          <div className="p-6 rounded-xl bg-[#F8F8F6] border border-[#E8E2D5] flex flex-col items-center justify-center min-h-[260px]">
            {qrUrl ? (
              <div className="text-center space-y-2">
                <img
                  src={qrUrl}
                  alt="LevoraLead Payment QR Code"
                  className="w-56 h-56 object-contain mx-auto rounded-xl bg-white p-2.5 border border-[#E8E2D5] shadow-sm"
                />
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5" /> Official LevoraLead Payment QR
                </span>
              </div>
            ) : (
              <div className="text-center text-[#737373] text-xs">
                <QrCode className="w-10 h-10 mx-auto mb-2 text-[#B88A2E]" />
                <p className="font-bold m-0">Payment QR Code Not Configured Yet</p>
                <p className="m-0 mt-1">Please contact Super Admin or submit Bank Transfer UTR details.</p>
              </div>
            )}
          </div>

          {/* Supported UPI Payment Apps */}
          <div className="pt-1">
            <span className="block text-[11px] font-bold text-[#737373] uppercase tracking-wider mb-2">
              Supported UPI Apps (Scan QR above &amp; enter UTR)
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'Google Pay', Logo: GooglePayLogo },
                { id: 'PhonePe', Logo: PhonePeLogo },
                { id: 'Paytm', Logo: PaytmLogo },
              ].map(({ id, Logo }) => {
                const selected = paymentMethod === 'UPI' && upiApp === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod('UPI');
                      setUpiApp(id);
                    }}
                    className={`h-12 px-2 rounded-xl border flex items-center justify-center bg-white transition-all ${
                      selected
                        ? 'border-[#B88A2E] ring-2 ring-[#B88A2E]/25 shadow-gold-sm'
                        : 'border-[#E8E2D5] hover:border-[#DEC07A]'
                    }`}
                    title={`Pay with ${id}`}
                  >
                    <Logo className="h-7 w-auto" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Submit UTR & Proof */}
        <form onSubmit={handleSubmitPayment} className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle space-y-4">
          <h3 className="text-base font-extrabold text-[#262626] m-0 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#B88A2E]" /> Step 2: Submit Payment Verification
          </h3>

          {!canPay ? (
            <Alert
              type="info"
              showIcon
              message="Owner Action Required"
              description="Only the Organization Owner / Managing Director can submit subscription renewal payments. Please contact your Managing Director."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-[#262626] mb-1">UTR / Transaction ID *</label>
                  <Input
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="e.g. 432198765432"
                    required
                    className="h-10"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#262626] mb-1">Amount Paid (INR) *</label>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder={String(plan.price || 4999)}
                    required
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#262626] mb-1.5">Select Payment Method</label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { key: 'Google Pay', method: 'UPI', app: 'Google Pay', Logo: GooglePayLogo },
                      { key: 'PhonePe', method: 'UPI', app: 'PhonePe', Logo: PhonePeLogo },
                      { key: 'Paytm', method: 'UPI', app: 'Paytm', Logo: PaytmLogo },
                    ].map(({ key, method, app, Logo }) => {
                      const active = paymentMethod === 'UPI' && upiApp === app;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(method);
                            setUpiApp(app);
                          }}
                          className={`h-11 px-2 rounded-lg border flex items-center justify-center bg-white transition-all ${
                            active
                              ? 'border-[#B88A2E] ring-2 ring-[#B88A2E]/25 bg-[#FCF8EF]'
                              : 'border-[#E8E2D5] hover:border-[#DEC07A]'
                          }`}
                        >
                          <Logo className="h-6 w-auto" />
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('Bank Transfer');
                        setUpiApp('');
                      }}
                      className={`h-11 px-2.5 rounded-lg border text-[11px] font-bold transition-all ${
                        paymentMethod === 'Bank Transfer'
                          ? 'border-[#B88A2E] ring-2 ring-[#B88A2E]/25 bg-[#FCF8EF] text-[#8C671D]'
                          : 'border-[#E8E2D5] bg-white text-[#525252] hover:border-[#DEC07A]'
                      }`}
                    >
                      Bank Transfer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('Other');
                        setUpiApp('');
                      }}
                      className={`h-11 px-2.5 rounded-lg border text-[11px] font-bold transition-all ${
                        paymentMethod === 'Other'
                          ? 'border-[#B88A2E] ring-2 ring-[#B88A2E]/25 bg-[#FCF8EF] text-[#8C671D]'
                          : 'border-[#E8E2D5] bg-white text-[#525252] hover:border-[#DEC07A]'
                      }`}
                    >
                      Other UPI
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#262626] mb-1">Payment Proof (Screenshot)</label>
                  <label className="h-10 px-3 rounded-lg border border-dashed border-[#DEC07A] bg-[#FCF8EF] text-[#8C671D] font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F5EBD3] transition-colors truncate">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span className="truncate">{proofName || 'Upload Proof (PNG/JPG)'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleProofSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {proofPreview && (
                <div className="p-2 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5] flex items-center gap-3">
                  <img src={proofPreview} alt="Proof preview" className="w-14 h-14 object-cover rounded border" />
                  <div className="text-xs">
                    <p className="font-bold text-[#262626] m-0">{proofName}</p>
                    <button
                      type="button"
                      onClick={() => { setProofPreview(''); setProofName(''); }}
                      className="text-rose-600 font-semibold text-[11px] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}

              <div className="text-xs">
                <label className="block font-bold text-[#262626] mb-1">Notes (Optional)</label>
                <Input.TextArea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional reference notes..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-[#B88A2E] hover:bg-[#8C671D] text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                {submitting
                  ? 'Submitting Payment...'
                  : overview?.isExpired
                  ? 'Submit Payment & Unlock Features'
                  : 'Submit Renewal Payment'}
              </button>
            </>
          )}
        </form>
      </div>

      {/* Payment History Table */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] overflow-hidden shadow-subtle">
        <div className="p-4 border-b border-[#E8E2D5] flex items-center gap-2">
          <Receipt className="w-4 h-4 text-[#B88A2E]" />
          <h3 className="text-sm font-extrabold text-[#262626] m-0">Subscription Payment History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#262626]">
            <thead className="bg-[#F8F8F6] text-[#737373] uppercase text-[10px] font-bold border-b border-[#E8E2D5]">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">UTR / Method</th>
                <th className="px-4 py-3">Submitted (IST)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EBD3]">
              {(overview?.paymentHistory || []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#737373]">
                    No payment submissions yet.
                  </td>
                </tr>
              ) : (
                (overview?.paymentHistory || []).map((p) => (
                  <tr key={p._id} className="hover:bg-[#FCF8EF]/50">
                    <td className="px-4 py-3 font-mono font-bold text-[#8C671D]">{p.paymentReference}</td>
                    <td className="px-4 py-3 font-semibold">{p.subscriptionPlan}</td>
                    <td className="px-4 py-3 font-mono">{p.transactionReference || '—'} ({p.paymentMethod})</td>
                    <td className="px-4 py-3">{formatDateIST(p.paymentDate, true)}</td>
                    <td className="px-4 py-3">
                      <Tag
                        color={p.status === 'confirmed' ? 'success' : p.status === 'pending' ? 'gold' : 'error'}
                        className="m-0 font-bold uppercase text-[10px]"
                      >
                        {p.status === 'pending' ? 'PENDING VERIFICATION' : p.status}
                      </Tag>
                      {p.rejectionReason && (
                        <div className="text-[10px] text-rose-600 mt-0.5">{p.rejectionReason}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold">{formatCurrencyINR(p.amount)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
