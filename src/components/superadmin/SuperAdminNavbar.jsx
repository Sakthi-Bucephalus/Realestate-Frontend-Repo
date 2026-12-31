import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSuperAdminAuth } from '../../context/SuperAdminAuthContext';
import { useSuperAdminNotifications } from '../../context/SuperAdminNotificationContext';
import { formatDateIST } from '../../utils/assetUrl';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { MetaTechProviderBadge } from '../common/MetaTechProviderBadge';
import { Dropdown, Badge } from 'antd';
import {
  LogOut,
  ExternalLink,
  RefreshCw,
  Menu,
  Bell,
  Volume2,
  VolumeX,
  CheckCheck,
  UserCog,
} from 'lucide-react';

export const SuperAdminNavbar = ({ collapsed, setMobileOpen }) => {
  const { admin, logout } = useSuperAdminAuth();
  const {
    notifications,
    unreadCount,
    soundPrefs,
    audioUnlocked,
    unlockAudio,
    markAsRead,
    markAllAsRead,
  } = useSuperAdminNotifications();

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/superadmin/login');
  };

  const getPageTitle = (pathname) => {
    if (pathname.includes('/dashboard')) return 'Platform Dashboard';
    if (pathname.includes('/paid-users')) return 'Paid Users';
    if (pathname.includes('/trial-users')) return 'Free Trial Users';
    if (pathname.includes('/onboarding')) return 'User Onboarding';
    if (pathname.includes('/owners')) return 'Owner Management';
    if (pathname.includes('/users')) return 'User & Role Management';
    if (pathname.includes('/subscriptions')) return 'Subscription Management';
    if (pathname.includes('/payments')) return 'Payment Requests';
    if (pathname.includes('/transactions')) return 'Transactions';
    if (pathname.includes('/profile')) return 'My Profile';
    if (pathname.includes('/settings/subscription')) return 'Subscription Settings';
    if (pathname.includes('/settings/notifications')) return 'Notification Settings';
    if (pathname.includes('/monitoring/instagram')) return 'Instagram Accounts';
    if (pathname.includes('/monitoring/facebook')) return 'Facebook Accounts & Forms';
    if (pathname.includes('/monitoring/automations')) return 'Automation Monitoring';
    if (pathname.includes('/monitoring/health')) return 'Integration Health';
    if (pathname.includes('/notifications')) return 'Notifications';
    if (pathname.includes('/features')) return 'Feature Entitlements';
    if (pathname.includes('/meta')) return 'Facebook Lead Ads';
    if (pathname.includes('/revenue')) return 'Revenue Analytics';
    if (pathname.includes('/reports')) return 'Reports & Analytics';
    if (pathname.includes('/audit-logs')) return 'Activity Logs';
    if (pathname.includes('/tickets')) return 'Support Tickets';
    return 'Super Admin Console';
  };

  const notificationDropdown = (
    <div className="w-80 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
          Notifications ({unreadCount})
        </span>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-[11px] font-bold text-amber-700 hover:underline flex items-center gap-1"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
        {notifications.length === 0 ? (
          <div className="p-5 text-center text-xs text-slate-400">No notifications yet</div>
        ) : (
          notifications.slice(0, 8).map((n) => (
            <div
              key={n._id}
              onClick={async () => {
                if (!n.isRead) await markAsRead(n._id);
                if (n.linkUrl) navigate(n.linkUrl);
              }}
              className={`p-3 text-xs cursor-pointer hover:bg-amber-50/40 transition-colors ${
                !n.isRead ? 'bg-amber-50/30 font-semibold' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 truncate">{n.title}</span>
                {!n.isRead && <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />}
              </div>
              <p className="text-[11px] text-slate-600 m-0 mt-0.5 line-clamp-2">{n.message}</p>
              <span className="text-[10px] text-slate-400 block mt-1">{formatDateIST(n.createdAt, true)}</span>
            </div>
          ))
        )}
      </div>

      <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
        <button
          onClick={() => navigate('/superadmin/notifications')}
          className="font-bold text-amber-800 hover:underline"
        >
          Open Notification Center &rarr;
        </button>
        <button
          onClick={() => navigate('/superadmin/settings/notifications')}
          className="text-[11px] font-semibold text-slate-500 hover:text-slate-900"
        >
          Sound Settings
        </button>
      </div>
    </div>
  );

  const userMenuItems = [
    {
      key: 'profile-info',
      disabled: true,
      label: (
        <div className="px-2 py-1.5 border-b border-slate-100">
          <p className="text-xs font-bold text-slate-900 m-0">{admin?.fullName || 'Super Administrator'}</p>
          <p className="text-[11px] text-slate-500 m-0">{admin?.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-xs">
            ROOT SUPER ADMIN
          </span>
        </div>
      ),
    },
    {
      key: 'my-profile',
      icon: <UserCog className="w-3.5 h-3.5 text-[#B88A2E]" />,
      label: <span className="text-xs font-semibold text-slate-800">My Profile &amp; Photo</span>,
      onClick: () => navigate('/superadmin/profile'),
    },
    {
      key: 'owner-app',
      icon: <ExternalLink className="w-3.5 h-3.5 text-slate-600" />,
      label: <span className="text-xs font-semibold text-slate-800">Open Owner CRM</span>,
      onClick: () => window.open('/dashboard', '_blank'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      danger: true,
      icon: <LogOut className="w-3.5 h-3.5" />,
      label: <span className="text-xs font-bold">Sign Out</span>,
      onClick: handleLogout,
    },
  ];

  return (
    <header
      className={`fixed top-0 right-0 z-30 h-14 md:h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-all duration-300 flex items-center justify-between px-3 md:px-6 shadow-xs ${
        collapsed ? 'md:left-20 left-0' : 'md:left-64 left-0'
      }`}
    >
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden p-2 -ml-1 text-slate-700 hover:text-amber-800 hover:bg-slate-100 rounded-xl transition-colors active:scale-90 shrink-0"
          title="Open Menu"
        >
          <Menu className="w-5 h-5 text-slate-800" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-wide m-0 truncate">
              {getPageTitle(location.pathname)}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE SAAS
            </span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-500 m-0 font-medium truncate hidden xs:block">
            LevoraLead Full Control by MR. Sakthivel Rajendran
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Official Meta Tech Provider Badge */}
        <div
          className="hidden lg:flex items-center px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs shrink-0"
          title="Official Meta Tech Provider"
        >
          <MetaTechProviderBadge heightClass="h-7" />
        </div>

        {/* Audio Activation Indicator */}
        {soundPrefs.soundEnabled && !audioUnlocked ? (
          <button
            type="button"
            onClick={unlockAudio}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-bold hover:bg-amber-100"
            title="Click to permit notification sound playback"
          >
            <VolumeX className="w-3 h-3" /> Enable Sound
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/superadmin/settings/notifications')}
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold hover:bg-slate-200"
            title="Notification Sound Settings"
          >
            {soundPrefs.soundEnabled ? <Volume2 className="w-3 h-3 text-emerald-600" /> : <VolumeX className="w-3 h-3" />}
          </button>
        )}

        {/* Notification Bell */}
        <Dropdown dropdownRender={() => notificationDropdown} trigger={['click']} placement="bottomRight">
          <button
            className="p-1.5 sm:p-2 rounded-xl text-slate-600 hover:text-amber-700 hover:bg-slate-100 transition-colors"
            title="Notifications"
          >
            <Badge count={unreadCount} size="small" overflowCount={99} color="#B88A2E">
              <Bell className="w-4 h-4 text-slate-700" />
            </Badge>
          </button>
        </Dropdown>

        <button
          onClick={() => window.location.reload()}
          className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Refresh Data"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <div className="h-5 w-px bg-slate-200" />

        <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
          <div className="flex items-center gap-2 p-1 sm:p-1.5 rounded-xl hover:bg-[#FCF8EF] cursor-pointer transition-colors border border-transparent hover:border-[#E8E2D5]">
            <ProfileAvatar
              src={admin?.avatar}
              name={admin?.fullName || 'Super Admin'}
              size="sm"
            />
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-[#182230] leading-tight">
                {admin?.fullName || 'Super Admin'}
              </span>
              <span className="text-[10px] font-semibold text-[#8C671D] leading-tight">
                {admin?.role === 'super_admin' ? 'Root Authority' : admin?.role || 'Admin'}
              </span>
            </div>
          </div>
        </Dropdown>
      </div>
    </header>
  );
};
