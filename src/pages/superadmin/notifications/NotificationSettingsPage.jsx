import React, { useState } from 'react';
import { useSuperAdminNotifications } from '../../../context/SuperAdminNotificationContext';
import { Volume2, VolumeX, Play, Save, Bell, CheckCircle2, AlertCircle } from 'lucide-react';
import { Switch, Slider, message } from 'antd';

export const NotificationSettingsPage = () => {
  const { soundPrefs, audioUnlocked, unlockAudio, previewSound, updatePreferences } = useSuperAdminNotifications();
  const [draft, setDraft] = useState(soundPrefs);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      await updatePreferences(draft);
      message.success('Notification sound settings saved!');
    } catch {
      message.error('Failed to save notification settings');
    } finally {
      setSaving(false);
    }
  };

  const handleUnlockAndPreview = async (soundType) => {
    const ok = await unlockAudio();
    if (!ok) {
      message.warning('Browser audio permission could not be unlocked. Please click anywhere on the page and retry.');
      return;
    }
    await previewSound(soundType, draft.volume);
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Notification &amp; Sound Settings</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Configure real-time Super Admin alert chimes, volume levels, and category preferences
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>

      {/* Browser Autoplay Status Banner */}
      <div
        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
          audioUnlocked
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {audioUnlocked ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          )}
          <div>
            <strong className="block">
              {audioUnlocked ? 'Browser Audio Playback Permitted' : 'Browser Audio Activation Required'}
            </strong>
            <span>
              {audioUnlocked
                ? 'Notification chimes will play automatically for incoming real-time events.'
                : 'Browsers require a user click before playing sound. Click "Enable & Test Sound" to authorize audio playback.'}
            </span>
          </div>
        </div>
        {!audioUnlocked && (
          <button
            type="button"
            onClick={() => handleUnlockAndPreview('payment')}
            className="px-3.5 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs shrink-0"
          >
            Enable &amp; Test Sound
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              {draft.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-amber-600" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
              <div>
                <h3 className="text-sm font-black text-slate-900 m-0">Master Notification Sound</h3>
                <p className="text-[11px] text-slate-500 m-0">Global toggle for all real-time chimes</p>
              </div>
            </div>
            <Switch
              checked={draft.soundEnabled}
              onChange={(v) => setDraft((p) => ({ ...p, soundEnabled: v }))}
            />
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">Payment Request Notifications</div>
                <div className="text-[11px] text-slate-500">Distinct chime when an Owner submits a QR payment</div>
              </div>
              <Switch
                checked={draft.paymentNotification}
                onChange={(v) => setDraft((p) => ({ ...p, paymentNotification: v }))}
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">Owner Registration Notifications</div>
                <div className="text-[11px] text-slate-500">Soft chime on new Owner onboarding</div>
              </div>
              <Switch
                checked={draft.registrationNotification}
                onChange={(v) => setDraft((p) => ({ ...p, registrationNotification: v }))}
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">Subscription Expiry &amp; Renewal</div>
                <div className="text-[11px] text-slate-500">Alerts when trials or paid plans expire</div>
              </div>
              <Switch
                checked={draft.subscriptionNotification}
                onChange={(v) => setDraft((p) => ({ ...p, subscriptionNotification: v }))}
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">System &amp; Integration Alerts</div>
                <div className="text-[11px] text-slate-500">Blocking events and critical system alerts</div>
              </div>
              <Switch
                checked={draft.systemAlertNotification}
                onChange={(v) => setDraft((p) => ({ ...p, systemAlertNotification: v }))}
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-black text-slate-900 m-0 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600" /> Volume &amp; Sound Preview
            </h3>
            <p className="text-[11px] text-slate-500 m-0 mt-1">
              Adjust notification chime volume and preview each event sound
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
              <span>Playback Volume</span>
              <span>{Math.round((draft.volume || 0) * 100)}%</span>
            </div>
            <Slider
              min={0}
              max={100}
              value={Math.round((draft.volume ?? 0.7) * 100)}
              onChange={(val) => setDraft((p) => ({ ...p, volume: val / 100 }))}
            />
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">New Payment Request Chime</div>
                <div className="text-[11px] text-slate-500">Crisp three-note gold chime</div>
              </div>
              <button
                type="button"
                onClick={() => handleUnlockAndPreview('payment')}
                className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100 font-bold inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" /> Preview
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">New Owner Registration Chime</div>
                <div className="text-[11px] text-slate-500">Soft ascending two-note chime</div>
              </div>
              <button
                type="button"
                onClick={() => handleUnlockAndPreview('registration')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 font-bold inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" /> Preview
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">System &amp; Expiry Alert Chime</div>
                <div className="text-[11px] text-slate-500">Subtle two-note alert tone</div>
              </div>
              <button
                type="button"
                onClick={() => handleUnlockAndPreview('alert')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 font-bold inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" /> Preview
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
