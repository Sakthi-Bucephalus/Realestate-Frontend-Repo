import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, NavLink } from 'react-router-dom';
import { SuperAdminSidebar } from './SuperAdminSidebar';
import { SuperAdminNavbar } from './SuperAdminNavbar';
import { SuperAdminNotificationProvider } from '../../context/SuperAdminNotificationContext';
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  TrendingUp,
  Menu,
} from 'lucide-react';

export const SuperAdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile drawer automatically when route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const mobileTabs = [
    { label: 'Dashboard', path: '/superadmin/dashboard', icon: LayoutDashboard },
    { label: 'Owners', path: '/superadmin/owners', icon: Building2 },
    { label: 'Plans', path: '/superadmin/subscriptions', icon: CreditCard },
    { label: 'Revenue', path: '/superadmin/revenue', icon: TrendingUp },
  ];

  return (
    <SuperAdminNotificationProvider>
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 selection:bg-amber-100 flex flex-col">
      {/* Sidebar (Desktop Permanent + Mobile Slide-over Drawer) */}
      <SuperAdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Top Navbar */}
      <SuperAdminNavbar
        collapsed={collapsed}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Workspace Area: Pure Native App Responsive Alignment */}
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
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.06)] flex items-center justify-around h-16 px-1">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname.startsWith(tab.path);
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
                isActive ? 'text-amber-800' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-br from-[#FFF4DF] to-[#FDEBC8] text-[#8C671D] border border-[#F3D590] shadow-xs'
                    : ''
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`text-[10px] mt-0.5 tracking-tight ${
                  isActive ? 'font-black text-amber-900' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </NavLink>
          );
        })}

        {/* More / All Actions Drawer Trigger */}
        <button
          onClick={() => setMobileOpen(true)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
            mobileOpen ? 'text-amber-800' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <div
            className={`p-1.5 rounded-xl transition-all ${
              mobileOpen
                ? 'bg-[#FDEBC8] text-[#8C671D] border border-[#F3D590]'
                : ''
            }`}
          >
            <Menu className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] mt-0.5 tracking-tight ${
              mobileOpen ? 'font-black text-amber-900' : 'font-medium'
            }`}
          >
            Menu
          </span>
        </button>
      </nav>
    </div>
    </SuperAdminNotificationProvider>
  );
};
