import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { resolveAssetUrl, formatDateIST } from '../../../utils/assetUrl';
import {
  Save,
  Upload,
  QrCode,
  ShieldCheck,
  Bell,
  Clock,
  RefreshCw,
  CheckCircle2,
  Plus,
  Trash2,
} from 'lucide-react';
import { Input, Select, Switch, Spin, message, InputNumber } from 'antd';

export const SubscriptionSettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);

  const [form, setForm] = useState({
    planName: 'LevoraLead Pro',
    planDescription: '',
    price: 4999,
    currency: 'INR',
    durationUnit: 'days',
    durationValue: 30,
    freeTrialDays: 30,
    freeTrialPlanName: '30_DAY_FREE_TRIAL',
    paymentInstructions: '',
    qrCodePath: '',
    qrCodeMeta: null,
    globalSubscriptionEnforcement: true,
    autoActivateOnApproval: true,
    allowEarlyRenewal: true,
    earlyRenewalPreserveDays: true,
    reminders: {
      enabled: true,
      schedule: [
        { daysBefore: 5, enabled: true, message: '' },
        { daysBefore: 3, enabled: true, message: '' },
        { daysBefore: 1, enabled: true, message: '' },
      ],
    },
  });

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.get('/settings');
      if (res.data.success && res.data.data) {
        setForm((prev) => ({ ...prev, ...res.data.data }));
      }
    } catch {
      message.error('Failed to load subscription settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await superAdminApi.put('/settings/subscription', {
        planName: form.planName,
        planDescription: form.planDescription,
        price: form.price,
        currency: form.currency,
        durationUnit: form.durationUnit,
        durationValue: form.durationValue,
        freeTrialDays: form.freeTrialDays,
        freeTrialPlanName: form.freeTrialPlanName,
        paymentInstructions: form.paymentInstructions,
        globalSubscriptionEnforcement: form.globalSubscriptionEnforcement,
        autoActivateOnApproval: form.autoActivateOnApproval,
        allowEarlyRenewal: form.allowEarlyRenewal,
        earlyRenewalPreserveDays: form.earlyRenewalPreserveDays,
        reminders: form.reminders,
      });
      if (res.data.success) {
        setForm((prev) => ({ ...prev, ...res.data.data }));
        message.success(res.data.message || 'Subscription settings saved!');
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleQrFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      message.error('Unsupported file format. Please upload PNG, JPG, JPEG, or WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error('QR code image must be under 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setQrUploading(true);
        const res = await superAdminApi.post('/settings/qr', {
          qrBase64: reader.result,
          mimeType: file.type,
        });
        if (res.data.success) {
          setForm((prev) => ({
            ...prev,
            qrCodePath: res.data.data.qrCodePath,
            qrCodeMeta: res.data.data.qrCodeMeta,
          }));
          message.success('Payment QR code uploaded and activated!');
        }
      } catch (err) {
        message.error(err.response?.data?.message || 'QR code upload failed');
      } finally {
        setQrUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const updateReminderItem = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        schedule: prev.reminders.schedule.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
      },
    }));
  };

  const addReminderRule = () => {
    setForm((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        schedule: [
          ...(prev.reminders.schedule || []),
          {
            daysBefore: 7,
            enabled: true,
            message: 'Your LevoraLead subscription expires in {days} days. Renew now to continue enjoying unlimited access.',
          },
        ],
      },
    }));
  };

  const removeReminderRule = (idx) => {
    setForm((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        schedule: prev.reminders.schedule.filter((_, i) => i !== idx),
      },
    }));
  };

  if (loading) {
    return (
      <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Dynamic Subscription & QR Settings</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Configure single-platform pricing, 30-day free trial duration, local UPI QR code, expiry reminders, and enforcement rules
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchSettings}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns: Plan, Trial, Rules & Reminders */}
        <div className="lg:col-span-2 space-y-6">
          {/* Plan & Trial Pricing */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 m-0 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600" /> Single Platform Plan & Free Trial
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subscription Plan Name</label>
                <Input
                  value={form.planName}
                  onChange={(e) => setForm((p) => ({ ...p, planName: e.target.value }))}
                  placeholder="LevoraLead Pro"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subscription Price ({form.currency})</label>
                <InputNumber
                  min={0}
                  value={form.price}
                  onChange={(val) => setForm((p) => ({ ...p, price: val ?? 0 }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subscription Duration Value</label>
                <InputNumber
                  min={1}
                  value={form.durationValue}
                  onChange={(val) => setForm((p) => ({ ...p, durationValue: val || 1 }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Duration Unit</label>
                <Select
                  value={form.durationUnit}
                  onChange={(val) => setForm((p) => ({ ...p, durationUnit: val }))}
                  className="w-full"
                  options={[
                    { value: 'days', label: 'Days (e.g. 30 Days)' },
                    { value: 'months', label: 'Months (e.g. 1 Month)' },
                  ]}
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Free Trial Duration (Days)</label>
                <InputNumber
                  min={1}
                  max={365}
                  value={form.freeTrialDays}
                  onChange={(val) => setForm((p) => ({ ...p, freeTrialDays: val || 30 }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Free Trial Label</label>
                <Input
                  value={form.freeTrialPlanName}
                  onChange={(e) => setForm((p) => ({ ...p, freeTrialPlanName: e.target.value }))}
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1">Plan Description</label>
              <Input.TextArea
                rows={2}
                value={form.planDescription}
                onChange={(e) => setForm((p) => ({ ...p, planDescription: e.target.value }))}
              />
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1">Customer Payment Instructions</label>
              <Input.TextArea
                rows={3}
                value={form.paymentInstructions}
                onChange={(e) => setForm((p) => ({ ...p, paymentInstructions: e.target.value }))}
              />
            </div>
          </div>

          {/* Enforcement & Renewal Behavior */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 m-0 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" /> Activation, Renewal & Global Enforcement
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">Global Subscription Enforcement</div>
                  <div className="text-[11px] text-slate-500">Restrict CRM modules when trial/subscription expires</div>
                </div>
                <Switch
                  checked={form.globalSubscriptionEnforcement}
                  onChange={(v) => setForm((p) => ({ ...p, globalSubscriptionEnforcement: v }))}
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">Auto-Activate on Approval</div>
                  <div className="text-[11px] text-slate-500">Unlock workspace immediately when payment is approved</div>
                </div>
                <Switch
                  checked={form.autoActivateOnApproval}
                  onChange={(v) => setForm((p) => ({ ...p, autoActivateOnApproval: v }))}
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">Allow Early Renewal</div>
                  <div className="text-[11px] text-slate-500">Permit Owners to renew before expiry</div>
                </div>
                <Switch
                  checked={form.allowEarlyRenewal}
                  onChange={(v) => setForm((p) => ({ ...p, allowEarlyRenewal: v }))}
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">Preserve Remaining Days</div>
                  <div className="text-[11px] text-slate-500">Queue early renewal after active expiry date</div>
                </div>
                <Switch
                  checked={form.earlyRenewalPreserveDays}
                  onChange={(v) => setForm((p) => ({ ...p, earlyRenewalPreserveDays: v }))}
                />
              </div>
            </div>
          </div>

          {/* Expiry & Renewal Reminders */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-black text-slate-900 m-0">Expiry & Renewal Reminder Schedule</h3>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  checked={form.reminders?.enabled}
                  onChange={(v) => setForm((p) => ({ ...p, reminders: { ...p.reminders, enabled: v } }))}
                />
                <button
                  type="button"
                  onClick={addReminderRule}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Interval
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {(form.reminders?.schedule || []).map((rule, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-700">Days Before Expiry:</span>
                      <InputNumber
                        min={0}
                        max={90}
                        value={rule.daysBefore}
                        onChange={(val) => updateReminderItem(idx, { daysBefore: val ?? 1 })}
                        className="w-20"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        size="small"
                        checked={rule.enabled}
                        onChange={(v) => updateReminderItem(idx, { enabled: v })}
                      />
                      <button
                        type="button"
                        onClick={() => removeReminderRule(idx)}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                        title="Remove interval"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <Input
                    value={rule.message}
                    onChange={(e) => updateReminderItem(idx, { message: e.target.value })}
                    placeholder="Use {days} placeholder for dynamic remaining days"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Local Payment QR Management */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 m-0 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-amber-600" /> Payment QR Code (Local Storage)
            </h3>
            <p className="text-[11px] text-slate-500 m-0">
              Stored locally in <code className="bg-slate-100 px-1 rounded">uploads/subscription/qr/</code> and served dynamically on customer payment &amp; expiry screens.
            </p>

            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-col items-center justify-center min-h-[240px]">
              {form.qrCodePath ? (
                <div className="text-center space-y-2">
                  <img
                    src={resolveAssetUrl(form.qrCodePath)}
                    alt="Active LevoraLead Payment QR"
                    className="w-48 h-48 object-contain mx-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xs"
                  />
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> Active QR Live
                  </div>
                  {form.qrCodeMeta?.uploadedAt && (
                    <p className="text-[10px] text-slate-400 m-0">
                      Updated: {formatDateIST(form.qrCodeMeta.uploadedAt, true)}
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center text-slate-400">
                  <QrCode className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600 m-0">No QR code uploaded yet</p>
                  <p className="text-[11px] m-0 mt-1">Upload PNG, JPG, JPEG, or WEBP (Max 5MB)</p>
                </div>
              )}
            </div>

            <label className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>{qrUploading ? 'Uploading QR...' : form.qrCodePath ? 'Replace QR Code' : 'Upload QR Code'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleQrFileChange}
                disabled={qrUploading}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
};
