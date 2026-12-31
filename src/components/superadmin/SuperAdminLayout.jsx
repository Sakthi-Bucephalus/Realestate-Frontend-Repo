import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, NavLink } from 'react-router-dom';
import { SuperAdminSidebar } from './SuperAdminSidebar';
import { SuperAdminNavbar } from './SuperAdminNavbar';
import {
  SuperAdminNotificationProvider,
  useSuperAdminNotifications,
} from '../../context/SuperAdminNotificationContext';
import {
  LayoutDashboard,
  Building2,
  Receipt,
  ShieldCheck,
  Menu,
} from 'lucide-react';

const SuperAdminShell = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { pendingPaymentsCount } = useSuperAdminNotifications();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const mobileTabs = [
    { label: 'Dashboard', path: '/superadmin/dashboard', icon: LayoutDashboard },
    { label: 'Owners', path: '/superadmin/owners', icon: Building2 },
    {
      label: 'Payments',
      path: '/superadmin/payments',
      icon: Receipt,
      badge: pendingPaymentsCount > 0 ? pendingPaymentsCount : 0,
    },
    { label: 'Plans', path: '/superadmin/subscriptions', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#182230] selection:bg-amber-100 flex flex-col">
      <SuperAdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <SuperAdminNavbar
        collapsed={collapsed}
        setMobileOpen={setMobileOpen}
      />

      <main
        className={`flex-1 transition-all duration-300 pt-16 md:pt-20 px-3 sm:px-6 pb-24 md:pb-12 ${
          collapsed ? 'md:ml-20 ml-0' : 'md:ml-64 ml-0'
        }`}
      >
        <div className="max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>

      {/* Mobile App Bottom Navigation Dock (md:hidden) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E2D5] shadow-[0_-4px_25px_rgba(0,0,0,0.06)] flex items-center justify-around h-16 px-1">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname.startsWith(tab.path);
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={`relative flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
                isActive ? 'text-[#8C671D]' : 'text-[#667085] hover:text-[#182230]'
              }`}
            >
              <div
                className={`relative p-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-[#FCF8EF] text-[#8C671D] border border-[#DEC07A] shadow-xs'
                    : ''
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.badge > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-80" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600 ring-1 ring-white" />
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-0.5 tracking-tight ${
                  isActive ? 'font-extrabold text-[#8C671D]' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </NavLink>
          );
        })}

        <button
          onClick={() => setMobileOpen(true)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
            mobileOpen ? 'text-[#8C671D]' : 'text-[#667085] hover:text-[#182230]'
          }`}
        >
          <div
            className={`p-1.5 rounded-xl transition-all ${
              mobileOpen ? 'bg-[#FCF8EF] text-[#8C671D] border border-[#DEC07A]' : ''
            }`}
          >
            <Menu className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] mt-0.5 tracking-tight ${
              mobileOpen ? 'font-extrabold text-[#8C671D]' : 'font-medium'
            }`}
          >
            Menu
          </span>
        </button>
      </nav>
    </div>
  );
};

export const SuperAdminLayout = () => (
  <SuperAdminNotificationProvider>
    <SuperAdminShell />
  </SuperAdminNotificationProvider>
);
