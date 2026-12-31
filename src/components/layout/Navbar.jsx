import React, { useEffect, useRef, useState } from 'react';
import { Dropdown, Badge, Modal, message } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Bell, Menu, Shield, LogOut, CheckCircle, AlertTriangle, CreditCard, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import levoraIcon from '../../assets/levoralead-icon.png';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { ProfileImageUploader } from '../common/ProfileImageUploader';
import { MetaTechProviderBadge } from '../common/MetaTechProviderBadge';
import { playSuccessSound, playFailureSound } from '../../utils/notificationSound';

const formatRoleLabel = (role) => {
  const map = {
    managing_director: 'Managing Director (MD)',
    director: 'Director',
    business_manager: 'Business Manager',
    zonal_manager: 'Zonal Manager',
    sales_manager: 'Sales Manager',
    mediator: 'Mediator',
    referrals: 'Referrals',
    owner: 'Managing Director',
    admin: 'Administrator',
    hr: 'HR Manager',
    employee: 'Sales Executive',
  };
  return map[role] || (role ? role.replace(/_/g, ' ').toUpperCase() : 'USER');
};

export const Navbar = ({ setMobileOpen }) => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const handleAvatarUpload = async ({ imageBase64, mimeType }) => {
    try {
      const res = await api.post('/auth/profile-image', { imageBase64, mimeType });
      if (res.data?.success) {
        await refreshUser();
        playSuccessSound();
        message.success('Profile image updated!');
      }
    } catch (err) {
      playFailureSound();
      throw err;
    }
  };

  const handleAvatarRemove = async () => {
    try {
      const res = await api.delete('/auth/profile-image');
      if (res.data?.success) {
        await refreshUser();
        message.success('Profile image removed');
      }
    } catch (err) {
      playFailureSound();
      throw err;
    }
  };

  // Fetch subscription overview for dynamic expiry reminder banner
  const { data: subOverview } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      const res = await api.get('/subscription/status');
      return res.data.data;
    },
    refetchInterval: 60000,
  });

  const activeReminder = subOverview?.activeReminder;
  const isSubExpired = subOverview?.globalSubscriptionEnforcement && subOverview?.isExpired;

  // Fetch unread notifications
  const { data: notifData, refetch } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: async () => {
      const res = await api.get('/notifications?limit=5');
      return res.data;
    },
    refetchInterval: 30000,
  });

  const unreadCount = notifData?.unreadCount || 0;
  const notifications = notifData?.data || [];

  // Play supplied notification audio only when genuinely new unread alerts arrive after initial baseline
  const knownNotifIdsRef = useRef(null);
  useEffect(() => {
    if (!notifData) return;
    const currentIds = new Set(notifications.map((n) => n?._id).filter(Boolean));
    if (knownNotifIdsRef.current === null) {
      knownNotifIdsRef.current = currentIds;
      return;
    }

    const newUnread = notifications.filter(
      (n) => n?._id && !n.isRead && !knownNotifIdsRef.current.has(n._id)
    );
    currentIds.forEach((id) => knownNotifIdsRef.current.add(id));

    if (newUnread.length > 0) {
      const latest = newUnread[0];
      const textSignal = `${latest?.type || ''} ${latest?.title || ''} ${latest?.message || ''}`.toLowerCase();
      const isFailureAlert =
        textSignal.includes('reject') ||
        textSignal.includes('fail') ||
        textSignal.includes('expire') ||
        textSignal.includes('alert') ||
        textSignal.includes('warning');

      if (isFailureAlert) {
        playFailureSound({ eventId: `user-notif-${latest._id}` });
      } else {
        playSuccessSound({ eventId: `user-notif-${latest._id}` });
      }
    }
  }, [notifData, notifications]);

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/mark-all-read');
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const notificationMenu = (
    <div className="w-72 sm:w-80 bg-white rounded-lg shadow-gold-lg border border-[#E8E2D5] overflow-hidden">
      <div className="px-3.5 py-2.5 bg-[#FCF8EF] border-b border-[#E8E2D5] flex items-center justify-between">
        <span className="font-bold text-xs uppercase tracking-wider text-[#8C671D]">
          Notifications ({unreadCount})
        </span>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-[11px] text-[#B88A2E] hover:underline font-semibold flex items-center gap-1"
          >
            <CheckCircle size={12} /> Mark all read
          </button>
        )}
      </div>

      <div className="max-h-64 sm:max-h-72 overflow-y-auto divide-y divide-gray-100">
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-xs text-gray-500">
            No notifications right now
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => {
                if (n.linkUrl) navigate(n.linkUrl);
              }}
              className={`p-3 text-xs hover:bg-[#FCF8EF] cursor-pointer transition-colors ${
                !n.isRead ? 'bg-[#FCF8EF]/50 font-medium' : ''
              }`}
            >
              <p className="font-bold text-[#262626] m-0 mb-0.5 truncate">{n.title}</p>
              <p className="text-[#737373] m-0 line-clamp-2 text-[11px]">{n.message}</p>
            </div>
          ))
        )}
      </div>

      <div className="p-2 border-t border-[#E8E2D5] bg-[#F8F8F6] text-center">
        <button
          onClick={() => navigate('/notifications')}
          className="text-xs font-semibold text-[#8C671D] hover:underline"
        >
          View all notifications &rarr;
        </button>
      </div>
    </div>
  );

  const profileMenuItems = [
    {
      key: 'org',
      label: (
        <div className="px-2 py-1">
          <p className="font-bold text-xs text-[#262626] m-0 truncate max-w-[200px]">
            {user?.organizationName || 'EstateFlow'}
          </p>
          <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#FCF8EF] text-[#8C671D] border border-[#DEC07A]">
            {formatRoleLabel(user?.role)}
          </span>
        </div>
      ),
    },
    { type: 'divider' },
    {
      key: 'my-profile',
      label: (
        <span className="flex items-center gap-2 text-xs font-medium">
          <UserCircle size={14} className="text-[#B88A2E]" /> My Profile &amp; Photo
        </span>
      ),
      onClick: () => setProfileModalOpen(true),
    },
    {
      key: 'subscription',
      label: (
        <span className="flex items-center gap-2 text-xs font-medium">
          <CreditCard size={14} className="text-[#B88A2E]" /> Subscription &amp; Billing
        </span>
      ),
      onClick: () => navigate('/subscription'),
    },
    {
      key: 'settings',
      label: (
        <span className="flex items-center gap-2 text-xs font-medium">
          <Shield size={14} className="text-[#B88A2E]" /> Organization Settings
        </span>
      ),
      onClick: () => navigate('/settings'),
    },
    {
      key: 'logout',
      danger: true,
      label: (
        <span className="flex items-center gap-2 text-xs font-medium text-rose-600">
          <LogOut size={14} /> Sign Out
        </span>
      ),
      onClick: logout,
    },
  ];

  return (
    <>
      {isSubExpired && (
        <div className="bg-rose-600 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertTriangle size={15} />
            Your LevoraLead subscription has expired. Renew now to unlock unlimited platform access.
          </span>
          <button
            onClick={() => navigate('/subscription')}
            className="px-3 py-1 rounded-md bg-white text-rose-700 font-extrabold text-[11px] hover:bg-rose-50"
          >
            Renew Subscription
          </button>
        </div>
      )}

      {!isSubExpired && activeReminder && (
        <div className="bg-[#FCF8EF] border-b border-[#DEC07A] text-[#8C671D] px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertTriangle size={15} className="text-[#B88A2E]" />
            {activeReminder.message}
          </span>
          <button
            onClick={() => navigate('/subscription')}
            className="px-3 py-1 rounded-md bg-[#B88A2E] text-white font-extrabold text-[11px] hover:bg-[#8C671D]"
          >
            Renew Subscription
          </button>
        </div>
      )}

      <header className="h-16 bg-white border-b border-[#E8E2D5] flex items-center justify-between px-3 sm:px-6 sticky top-0 z-20 shadow-subtle">
      {/* Left: Mobile Drawer Trigger + Brand Logo/Name */}
      <div className="flex items-center space-x-2.5 sm:space-x-3 overflow-hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden p-2 rounded-lg text-[#8C671D] hover:bg-[#FCF8EF] transition-colors"
          title="Open Menu"
        >
          <Menu size={22} />
        </button>

        <div className="flex items-center space-x-2 overflow-hidden">
          <div className="md:hidden w-8 h-8 rounded-lg bg-[#0F172A] border border-[#DEC07A]/40 p-1 flex items-center justify-center flex-shrink-0">
            <img
              src={levoraIcon}
              alt="LevoraLead"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="truncate">
            <h2 className="text-xs sm:text-sm font-bold text-[#262626] m-0 truncate">
              {user?.organizationName || 'LevoraLead'}
            </h2>
            <span className="hidden sm:block text-[11px] text-[#737373] truncate">
              {user?.department} • {user?.designation}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Meta Tech Provider, Notifications & Profile */}
      <div className="flex items-center space-x-2 sm:space-x-3.5 flex-shrink-0">
        {/* Official Meta Tech Provider Badge */}
        <div
          className="hidden md:flex items-center px-3 py-1 rounded-lg bg-white border border-[#E8E2D5] shadow-xs shrink-0"
          title="Official Meta Tech Provider"
        >
          <MetaTechProviderBadge heightClass="h-7" />
        </div>

        {/* Notifications Dropdown */}
        <Dropdown
          dropdownRender={() => notificationMenu}
          trigger={['click']}
          placement="bottomRight"
        >
          <button className="relative p-2 rounded-full hover:bg-[#FCF8EF] text-[#737373] hover:text-[#8C671D] transition-colors">
            <Badge count={unreadCount} overflowCount={9} color="#B88A2E">
              <Bell size={18} className="sm:w-5 sm:h-5" />
            </Badge>
          </button>
        </Dropdown>

        {/* User Profile Pill */}
        <Dropdown menu={{ items: profileMenuItems }} trigger={['click']} placement="bottomRight">
          <button className="flex items-center space-x-2 p-1 rounded-lg hover:bg-[#FCF8EF] border border-transparent hover:border-[#E8E2D5] transition-all">
            <ProfileAvatar
              src={user?.avatar}
              name={user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`}
              size="sm"
            />
            <span className="hidden md:block text-xs font-bold text-[#262626] max-w-[120px] truncate">
              {user?.firstName}
            </span>
          </button>
        </Dropdown>
      </div>
    </header>

    <Modal
      open={profileModalOpen}
      onCancel={() => setProfileModalOpen(false)}
      footer={null}
      title={<span className="text-sm font-extrabold text-[#182230]">My Profile &amp; Profile Photo</span>}
    >
      <div className="space-y-4 pt-2">
        <ProfileImageUploader
          currentAvatar={user?.avatar}
          name={user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()}
          subtitle={`${formatRoleLabel(user?.role)} • ${user?.email || ''}`}
          onUpload={handleAvatarUpload}
          onRemove={handleAvatarRemove}
        />
        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F8F8F6] border border-[#E8E2D5] text-xs">
          <div>
            <span className="text-[#737373] block text-[11px]">Organization</span>
            <span className="font-bold text-[#182230]">{user?.organizationName || 'LevoraLead'}</span>
          </div>
          <div>
            <span className="text-[#737373] block text-[11px]">Phone</span>
            <span className="font-bold text-[#182230]">{user?.phone || 'Not set'}</span>
          </div>
        </div>
      </div>
    </Modal>
    </>
  );
};
