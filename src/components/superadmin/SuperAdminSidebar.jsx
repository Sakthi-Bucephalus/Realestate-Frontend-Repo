import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Tooltip } from 'antd';
import {
  LayoutDashboard,
  Building2,
  UserCheck,
  Receipt,
  ShieldCheck,
  CreditCard,
  Bell,
  BarChart3,
  Sliders,
  UserCog,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut as SignOutIcon,
  X,
} from 'lucide-react';
import levoraIcon from '../../assets/levoralead-icon.png';
import { MetaTechProviderBadge } from '../common/MetaTechProviderBadge';
import { useSuperAdminAuth } from '../../context/SuperAdminAuthContext';
import { useSuperAdminNotifications } from '../../context/SuperAdminNotificationContext';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { SidebarTooltip } from '../common/SidebarTooltip';

export const SuperAdminSidebar = ({
  collapsed,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
}) => {
  const { admin, logout } = useSuperAdminAuth();
  const { pendingPaymentsCount, unreadCount } = useSuperAdminNotifications();
  const location = useLocation();

  const isOwnersSubRoute =
    location.pathname.startsWith('/superadmin/owners') ||
    location.pathname.startsWith('/superadmin/paid-users') ||
    location.pathname.startsWith('/superadmin/trial-users') ||
    location.pathname.startsWith('/superadmin/onboarding');

  const isReportsSubRoute =
    location.pathname.startsWith('/superadmin/reports') ||
    location.pathname.startsWith('/superadmin/revenue');

  const isSettingsSubRoute =
    location.pathname.startsWith('/superadmin/settings') ||
    location.pathname.startsWith('/superadmin/features') ||
    location.pathname.startsWith('/superadmin/monitoring') ||
    location.pathname.startsWith('/superadmin/meta') ||
    location.pathname.startsWith('/superadmin/audit-logs') ||
    location.pathname.startsWith('/superadmin/tickets');

  const [ownersOpen, setOwnersOpen] = useState(isOwnersSubRoute);
  const [reportsOpen, setReportsOpen] = useState(isReportsSubRoute);
  const [settingsOpen, setSettingsOpen] = useState(isSettingsSubRoute);

  useEffect(() => {
    if (isOwnersSubRoute) setOwnersOpen(true);
  }, [isOwnersSubRoute]);

  useEffect(() => {
    if (isReportsSubRoute) setReportsOpen(true);
  }, [isReportsSubRoute]);

  useEffect(() => {
    if (isSettingsSubRoute) setSettingsOpen(true);
  }, [isSettingsSubRoute]);

  const handleNavClick = () => {
    if (setMobileOpen) setMobileOpen(false);
  };

  const navItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      path: '/superadmin/dashboard',
      icon: LayoutDashboard,
    },
    {
      key: 'owners',
      label: 'Owner Management',
      path: '/superadmin/owners',
      icon: Building2,
      children: [
        { label: 'All Owners', path: '/superadmin/owners' },
        { label: 'Paid Users', path: '/superadmin/paid-users' },
        { label: 'Free Trial Users', path: '/superadmin/trial-users' },
        { label: 'User Onboarding', path: '/superadmin/onboarding' },
      ],
    },
    {
      key: 'users',
      label: 'User & Role Management',
      path: '/superadmin/users',
      icon: UserCheck,
    },
    {
      key: 'payments',
      label: 'Payment Requests',
      path: '/superadmin/payments',
      icon: Receipt,
      pendingCount: pendingPaymentsCount,
    },
    {
      key: 'subscriptions',
      label: 'Subscription Management',
      path: '/superadmin/subscriptions',
      icon: ShieldCheck,
    },
    {
      key: 'transactions',
      label: 'Transactions',
      path: '/superadmin/transactions',
      icon: CreditCard,
    },
    {
      key: 'notifications',
      label: 'Notifications',
      path: '/superadmin/notifications',
      icon: Bell,
      unreadCount,
    },
    {
      key: 'reports',
      label: 'Reports & Analytics',
      path: '/superadmin/reports',
      icon: BarChart3,
      children: [
        { label: 'Reports & Exports', path: '/superadmin/reports' },
        { label: 'Revenue Analytics', path: '/superadmin/revenue' },
      ],
    },
    {
      key: 'settings',
      label: 'System Settings',
      path: '/superadmin/settings/subscription',
      icon: Sliders,
      children: [
        { label: 'Subscription & QR', path: '/superadmin/settings/subscription' },
        { label: 'Sound & Notifications', path: '/superadmin/settings/notifications' },
        { label: 'Feature Entitlements', path: '/superadmin/features' },
        { label: 'Instagram Monitoring', path: '/superadmin/monitoring/instagram' },
        { label: 'Facebook Monitoring', path: '/superadmin/monitoring/facebook' },
        { label: 'Automation Monitoring', path: '/superadmin/monitoring/automations' },
        { label: 'Integration Health', path: '/superadmin/monitoring/health' },
        { label: 'Activity Logs', path: '/superadmin/audit-logs' },
        { label: 'Support Tickets', path: '/superadmin/tickets' },
      ],
    },
    {
      key: 'profile',
      label: 'My Profile',
      path: '/superadmin/profile',
      icon: UserCog,
    },
  ];

  const getGroupOpenState = (key) => {
    if (key === 'owners') return [ownersOpen, setOwnersOpen, isOwnersSubRoute];
    if (key === 'reports') return [reportsOpen, setReportsOpen, isReportsSubRoute];
    if (key === 'settings') return [settingsOpen, setSettingsOpen, isSettingsSubRoute];
    return [false, () => {}, false];
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen?.(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container — Matches User-Side Sidebar Architecture */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen bg-white border-r border-[#E8E2D5] flex flex-col justify-between transition-all duration-300 ${
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'
        } ${collapsed ? 'md:w-20' : 'md:w-64'}`}
      >
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Brand Header */}
          <div
            className={`h-16 flex items-center justify-between border-b border-[#E8E2D5] bg-white ${
              collapsed && !mobileOpen ? 'px-2.5' : 'px-4'
            }`}
          >
            {(!collapsed || mobileOpen) && (
              <NavLink
                to="/superadmin/dashboard"
                onClick={handleNavClick}
                className="flex items-center space-x-2.5 overflow-hidden select-none"
                title="LevoraLead Super Admin"
              >
                <div className="w-9 h-9 rounded-xl bg-[#0F172A] border border-[#DEC07A]/40 p-1.5 flex items-center justify-center shadow-sm flex-shrink-0">
                  <img
                    src={levoraIcon}
                    alt="LevoraLead"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="leading-tight truncate">
                  <span className="font-extrabold tracking-tight text-[17px] block truncate">
                    <span className="text-[#1E293B]">Levora</span>
                    <span className="text-[#B88A2E]">Lead</span>
                  </span>
                  <span className="text-[9.5px] text-[#737373] tracking-[0.14em] uppercase block font-bold truncate">
                    Super Admin
                  </span>
                </div>
              </NavLink>
            )}

            {collapsed && !mobileOpen && (
              <NavLink
                to="/superadmin/dashboard"
                className="w-9 h-9 rounded-xl bg-[#0F172A] border border-[#DEC07A]/40 p-1.5 flex items-center justify-center shadow-sm flex-shrink-0 select-none"
                title="LevoraLead Super Admin"
              >
                <img
                  src={levoraIcon}
                  alt="LevoraLead"
                  className="w-full h-full object-contain"
                />
              </NavLink>
            )}

            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex p-1.5 rounded-md hover:bg-[#F5EBD3] text-[#8C671D] transition-colors"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>

            <button
              onClick={() => setMobileOpen?.(false)}
              className="md:hidden p-1.5 rounded-md hover:bg-[#F5EBD3] text-[#8C671D] transition-colors"
              title="Close Menu"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 overflow-y-auto flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const hasChildren = Array.isArray(item.children) && item.children.length > 0;
              const [groupOpen, setGroupOpen, groupActive] = getGroupOpenState(item.key);
              const isActive = hasChildren
                ? groupActive
                : location.pathname.startsWith(item.path);

              const showPendingIndicator = item.key === 'payments' && item.pendingCount > 0;
              const showUnreadBadge = item.key === 'notifications' && item.unreadCount > 0;

              if (hasChildren) {
                return (
                  <div key={item.key} className="space-y-1">
                    <SidebarTooltip
                      enabled={collapsed && !mobileOpen}
                      label={item.label}
                      subItems={item.children}
                      activePath={location.pathname}
                      onNavigate={handleNavClick}
                    >
                      <div
                        className={`flex items-center rounded-lg text-sm font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-[#FCF8EF] text-[#8C671D] border-r-4 border-[#B88A2E] shadow-gold-sm'
                            : 'text-[#737373] hover:text-[#262626] hover:bg-[#F8F8F6]'
                        } ${collapsed && !mobileOpen ? 'justify-center px-3 py-2.5' : 'justify-between px-3 py-2.5'}`}
                      >
                        <NavLink
                          to={item.path}
                          onClick={handleNavClick}
                          className={`flex items-center flex-1 min-w-0 ${collapsed && !mobileOpen ? 'justify-center' : 'space-x-3'}`}
                        >
                          <Icon
                            size={20}
                            className={`flex-shrink-0 ${isActive ? 'text-[#B88A2E]' : 'text-[#737373]'}`}
                          />
                          {(!collapsed || mobileOpen) && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </NavLink>

                        {(!collapsed || mobileOpen) && (
                          <button
                            type="button"
                            onClick={() => setGroupOpen((prev) => !prev)}
                            className="p-0.5 rounded hover:bg-[#F5EBD3] text-[#8C671D] transition-transform"
                            aria-label={`Toggle ${item.label} submenu`}
                          >
                            <ChevronDown
                              size={15}
                              className={`transition-transform duration-200 ${
                                groupOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </SidebarTooltip>

                    {(!collapsed || mobileOpen) && groupOpen && (
                      <div className="ml-4 pl-3 border-l border-[#E8E2D5] space-y-0.5 py-1">
                        {item.children.map((sub) => {
                          const subActive = location.pathname === sub.path;
                          return (
                            <NavLink
                              key={sub.path}
                              to={sub.path}
                              onClick={handleNavClick}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                                subActive
                                  ? 'bg-[#0F172A] text-[#DEC07A] shadow-sm'
                                  : 'text-[#667085] hover:text-[#182230] hover:bg-[#FCF8EF]'
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60 flex-shrink-0" />
                              <span className="truncate">{sub.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const linkEl = (
                <NavLink
                  key={item.key}
                  to={item.path}
                  onClick={handleNavClick}
                  className={`relative flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-[#FCF8EF] text-[#8C671D] border-r-4 border-[#B88A2E] shadow-gold-sm'
                      : 'text-[#737373] hover:text-[#262626] hover:bg-[#F8F8F6]'
                  } ${collapsed && !mobileOpen ? 'justify-center' : 'justify-between gap-2'}`}
                >
                  <div className={`flex items-center min-w-0 ${collapsed && !mobileOpen ? '' : 'space-x-3'}`}>
                    <div className="relative flex-shrink-0">
                      <Icon
                        size={20}
                        className={`${isActive ? 'text-[#B88A2E]' : 'text-[#737373]'}`}
                      />
                      {collapsed && !mobileOpen && showPendingIndicator && (
                        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-80" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600 ring-1 ring-white" />
                        </span>
                      )}
                    </div>
                    {(!collapsed || mobileOpen) && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </div>

                  {(!collapsed || mobileOpen) && showPendingIndicator && (
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-80" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600" />
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold leading-none">
                        {item.pendingCount}
                      </span>
                    </span>
                  )}

                  {(!collapsed || mobileOpen) && showUnreadBadge && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#B88A2E] text-white text-[10px] font-extrabold leading-none shrink-0">
                      {item.unreadCount > 99 ? '99+' : item.unreadCount}
                    </span>
                  )}
                </NavLink>
              );

              return (
                <SidebarTooltip
                  key={item.key}
                  enabled={collapsed && !mobileOpen}
                  label={item.label}
                  badge={
                    showPendingIndicator
                      ? `${item.pendingCount} pending`
                      : showUnreadBadge
                        ? item.unreadCount > 99
                          ? '99+'
                          : String(item.unreadCount)
                        : null
                  }
                >
                  {linkEl}
                </SidebarTooltip>
              );
            })}
          </nav>
        </div>

        <div className="flex-shrink-0">
          {/* Subtle Meta Tech Provider Branding */}
          <div className="px-3 py-2 border-t border-[#E8E2D5] bg-[#FCF8EF]/55">
            {!collapsed || mobileOpen ? (
              <div
                className="rounded-lg bg-white border border-[#E8E2D5] px-3 py-2 flex items-center justify-center shadow-xs"
                title="Official Meta Tech Provider"
              >
                <MetaTechProviderBadge heightClass="h-9" />
              </div>
            ) : (
              <Tooltip title="Meta Tech Provider" placement="right">
                <div className="rounded-lg bg-white border border-[#E8E2D5] p-1.5 flex items-center justify-center shadow-xs">
                  <MetaTechProviderBadge compact />
                </div>
              </Tooltip>
            )}
          </div>

          {/* Super Admin Info & Logout Footer — Matches User-Side Sidebar */}
          <div className="p-3 border-t border-[#E8E2D5] bg-[#F8F8F6]">
            {!collapsed || mobileOpen ? (
              <div className="flex items-center justify-between gap-2">
                <NavLink
                  to="/superadmin/profile"
                  onClick={handleNavClick}
                  className="flex items-center space-x-2.5 overflow-hidden min-w-0 hover:opacity-85 transition-opacity"
                >
                  <ProfileAvatar
                    src={admin?.avatar}
                    name={admin?.fullName || 'Super Admin'}
                    size="sm"
                  />
                  <div className="truncate text-xs">
                    <p className="font-bold text-[#262626] truncate m-0">
                      {admin?.fullName || 'Super Admin'}
                    </p>
                    <p className="text-[11px] text-[#B88A2E] font-semibold uppercase tracking-wider truncate m-0">
                      {admin?.role === 'super_admin' ? 'Super Admin' : admin?.role || 'Admin'}
                    </p>
                  </div>
                </NavLink>
                <button
                  onClick={logout}
                  className="p-1.5 rounded-md hover:bg-rose-50 text-gray-500 hover:text-rose-600 transition-colors flex-shrink-0"
                  title="Sign Out"
                >
                  <SignOutIcon size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={logout}
                className="w-full flex items-center justify-center p-2 rounded-md hover:bg-rose-50 text-gray-500 hover:text-rose-600 transition-colors"
                title="Sign Out"
              >
                <SignOutIcon size={18} />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
