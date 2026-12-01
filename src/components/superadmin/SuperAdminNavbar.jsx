import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSuperAdminAuth } from '../../context/SuperAdminAuthContext';
import { Dropdown } from 'antd';
import { LogOut, ExternalLink, RefreshCw, Menu } from 'lucide-react';

export const SuperAdminNavbar = ({ collapsed, setMobileOpen }) => {
  const { admin, logout } = useSuperAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/superadmin/login');
  };

  const getPageTitle = (pathname) => {
    if (pathname.includes('/dashboard')) return 'Platform Dashboard';
    if (pathname.includes('/owners')) return 'Business & Owners';
    if (pathname.includes('/subscriptions')) return 'Subscriptions & Trials';
    if (pathname.includes('/payments')) return 'Manual Payments';
    if (pathname.includes('/features')) return 'Feature Entitlements';
    if (pathname.includes('/meta')) return 'Facebook Lead Ads';
    if (pathname.includes('/revenue')) return 'Revenue Analytics';
    if (pathname.includes('/reports')) return 'Reports & Export';
    if (pathname.includes('/audit-logs')) return 'Activity Logs';
    if (pathname.includes('/tickets')) return 'Support Tickets';
    return 'Super Admin Console';
  };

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
      {/* Title, Hamburger & Breadcrumb */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile Hamburger Drawer Trigger */}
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
            LevoraLead Real Estate Operating System
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          onClick={() => window.location.reload()}
          className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Refresh Data"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <div className="h-5 w-px bg-slate-200" />

        {/* Profile Dropdown */}
        <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
          <div className="flex items-center gap-2 p-1 sm:p-1.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-200">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-[#D6B46A] to-[#B88A2E] text-white font-black text-xs flex items-center justify-center shadow-md shadow-amber-500/20">
              {admin?.fullName ? admin.fullName.charAt(0).toUpperCase() : 'S'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 leading-tight">
                {admin?.fullName || 'Super Admin'}
              </span>
              <span className="text-[10px] font-semibold text-amber-700 leading-tight">
                {admin?.role || 'Root Authority'}
              </span>
            </div>
          </div>
        </Dropdown>
      </div>
    </header>
  );
};
