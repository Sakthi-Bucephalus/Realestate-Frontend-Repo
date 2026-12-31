import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { useSuperAdminAuth } from '../../../context/SuperAdminAuthContext';
import { ProfileImageUploader } from '../../../components/common/ProfileImageUploader';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { formatDateIST } from '../../../utils/assetUrl';
import { playSuccessSound, playFailureSound } from '../../../utils/notificationSound';
import { Save, Volume2, Sliders, ShieldCheck } from 'lucide-react';
import { Input, message } from 'antd';

export const SuperAdminProfilePage = () => {
  const { admin, setAdmin } = useSuperAdminAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(admin?.fullName || '');
  const [phone, setPhone] = useState(admin?.phone || '');
  const [saving, setSaving] = useState(false);

  const persistAdminUpdate = (updatedAdmin) => {
    setAdmin(updatedAdmin);
    localStorage.setItem('levoralead_superadmin_user', JSON.stringify(updatedAdmin));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await superAdminApi.put('/auth/profile', { fullName, phone });
      if (res.data?.success && res.data.admin) {
        persistAdminUpdate({ ...admin, ...res.data.admin });
        playSuccessSound();
        message.success('Profile updated successfully!');
      }
    } catch (err) {
      playFailureSound();
      message.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadAvatar = async ({ imageBase64, mimeType }) => {
    try {
      const res = await superAdminApi.post('/auth/profile-image', { imageBase64, mimeType });
      if (res.data?.success && res.data.data) {
        persistAdminUpdate({ ...admin, avatar: res.data.data.avatar });
        playSuccessSound();
        message.success('Super Admin profile image updated!');
      }
    } catch (err) {
      playFailureSound();
      throw err;
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      const res = await superAdminApi.delete('/auth/profile-image');
      if (res.data?.success) {
        persistAdminUpdate({ ...admin, avatar: '' });
        message.success('Profile image removed');
      }
    } catch (err) {
      playFailureSound();
      throw err;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#182230] m-0">My Profile</h2>
          <p className="text-xs text-[#667085] mt-1 m-0">
            Manage your Super Admin profile photo, contact details, and quick settings
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => navigate('/superadmin/settings/notifications')}
            className="px-3 py-2 rounded-lg bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5" /> Sound Preferences
          </button>
          <button
            onClick={() => navigate('/superadmin/settings/subscription')}
            className="px-3 py-2 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Sliders className="w-3.5 h-3.5" /> System Settings
          </button>
        </div>
      </div>

      {/* Cloudinary Profile Image Section */}
      <div className="bg-white p-6 rounded-xl border border-[#E8E2D5] shadow-card space-y-5">
        <h3 className="text-sm font-extrabold text-[#182230] m-0">Profile Image</h3>
        <ProfileImageUploader
          currentAvatar={admin?.avatar}
          name={admin?.fullName || 'Super Admin'}
          subtitle={`${admin?.email || ''} • ${admin?.role === 'super_admin' ? 'Root Super Admin' : admin?.role || ''}`}
          onUpload={handleUploadAvatar}
          onRemove={handleRemoveAvatar}
        />

        <form onSubmit={handleSaveProfile} className="space-y-4 pt-2 border-t border-[#E8E2D5]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#182230] mb-1">Full Name</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-[#182230] mb-1">Phone Number</label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91..."
                className="h-10"
              />
            </div>
            <div>
              <label className="block font-bold text-[#182230] mb-1">Email Address</label>
              <Input value={admin?.email || ''} disabled className="h-10" />
            </div>
            <div>
              <label className="block font-bold text-[#182230] mb-1">Account Role &amp; Status</label>
              <div className="h-10 px-3 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5] flex items-center justify-between">
                <span className="font-bold uppercase text-[11px] text-[#0F172A] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B88A2E]" />
                  {admin?.role || 'super_admin'}
                </span>
                <StatusBadge status={admin?.accountStatus || 'active'} />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-[#B88A2E] hover:bg-[#8C671D] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      {/* Recent Sign-in Activity */}
      {Array.isArray(admin?.loginHistory) && admin.loginHistory.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E8E2D5] overflow-hidden shadow-card">
          <div className="px-5 py-3.5 bg-[#FCF8EF] border-b border-[#E8E2D5] text-xs font-extrabold uppercase tracking-wider text-[#8C671D]">
            Recent Super Admin Sign-In Activity
          </div>
          <div className="divide-y divide-[#F5EBD3]/60 text-xs">
            {admin.loginHistory.slice(0, 6).map((rec, i) => (
              <div key={i} className="px-5 py-3 flex items-center justify-between gap-4">
                <div>
                  <span className="font-bold text-[#182230]">{rec.status}</span>
                  <span className="text-[#667085] ml-2">{rec.reason || 'Session sign-in'}</span>
                </div>
                <span className="text-[11px] text-[#667085]">{formatDateIST(rec.timestamp, true)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
