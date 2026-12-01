import React from 'react';
import { NavLink } from 'react-router-dom';
import { Tooltip } from 'antd';
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Receipt,
  Eye,
  Share2,
  TrendingUp,
  FileSpreadsheet,
  History,
  LifeBuoy,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import logoImg from '../../assets/levoralead-logo.png';

export const SuperAdminSidebar = ({
  collapsed,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
}) => {
  const menuItems = [
    { label: 'Dashboard', path: '/superadmin/dashboard', icon: LayoutDashboard },
    { label: 'Owners & Businesses', path: '/superadmin/owners', icon: Building2 },
    { label: 'Subscriptions & Trials', path: '/superadmin/subscriptions', icon: CreditCard },
    { label: 'Manual Payments', path: '/superadmin/payments', icon: Receipt },
    { label: 'Feature Entitlements', path: '/superadmin/features', icon: Eye },
    { label: 'Facebook Lead Ads', path: '/superadmin/meta', icon: Share2 },
    { label: 'Revenue Analytics', path: '/superadmin/revenue', icon: TrendingUp },
    { label: 'Reports & Export', path: '/superadmin/reports', icon: FileSpreadsheet },
    { label: 'Platform Activity', path: '/superadmin/audit-logs', icon: History },
    { label: 'Support Tickets', path: '/superadmin/tickets', icon: LifeBuoy },
  ];

  return (
    <>
      {/* Mobile Slide-over Overlay Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 transition-opacity duration-300 md:hidden"
          onClick={() => setMobileOpen?.(false)}
        />
      )}

      {/* Main Sidebar (Desktop Fixed + Mobile Slide-over Drawer) */}
      <aside
        className={`fixed top-0 left-0 z-50 md:z-40 h-screen transition-transform md:transition-all duration-300 ease-in-out bg-white border-r border-slate-200 shadow-2xl md:shadow-md flex flex-col justify-between overflow-hidden select-none ${
          mobileOpen
            ? 'translate-x-0 w-72 max-w-[85vw]'
            : '-translate-x-full md:translate-x-0'
        } ${collapsed ? 'md:w-20' : 'md:w-64'}`}
      >
        {/* Top Header Area: Full-Bleed Dark Navy Banner with Prominent Gold Logo */}
        <div className="w-full bg-[#0B132B] relative shrink-0">
          {!collapsed || mobileOpen ? (
            <div className="flex items-center justify-between gap-2 px-4 py-4">
              {/* Prominent Gold 3D Logo */}
              <div className="flex items-center overflow-hidden py-0.5">
                <img
                  src={logoImg}
                  alt="LevoraLead"
                  className="h-10 sm:h-11 w-auto max-w-[185px] object-contain filter drop-shadow(0 3px 12px rgba(214, 180, 106, 0.55)) transition-transform duration-200 hover:scale-[1.02]"
                />
              </div>

              {/* Mobile Drawer Close Button */}
              <button
                onClick={() => setMobileOpen?.(false)}
                className="md:hidden p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Close Menu"
              >
                <X className="w-5 h-5 text-slate-200" />
              </button>

              {/* Desktop Collapse Button */}
              <button
                onClick={() => setCollapsed(true)}
                className="hidden md:block p-1.5 rounded-none text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                title="Collapse Sidebar"
              >
                <ChevronLeft className="w-4 h-4 text-slate-300 hover:text-white" />
              </button>
            </div>
          ) : (
            /* Desktop Minimized / Collapsed Header */
            <div className="flex flex-col items-center gap-1 py-3 px-1">
              <Tooltip title="Expand Sidebar • LevoraLead Super Admin" placement="right">
                <div
                  onClick={() => setCollapsed(false)}
                  className="w-12 h-12 bg-gradient-to-br from-[#13203C] via-[#0B132B] to-[#070D1C] border border-amber-400/50 shadow-md flex items-center justify-center cursor-pointer hover:border-amber-300 hover:scale-105 transition-all overflow-hidden"
                >
                  <img
                    src={logoImg}
                    alt="LevoraLead"
                    className="h-9 w-auto max-w-none object-cover object-left filter drop-shadow(0 2px 8px rgba(214, 180, 106, 0.6))"
                  />
                </div>
              </Tooltip>

              <Tooltip title="Expand Sidebar" placement="right">
                <button
                  onClick={() => setCollapsed(false)}
                  className="p-1 text-amber-400/80 hover:text-amber-200 hover:bg-white/10 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          )}

          {/* Golden Metallic Accent Divider Line (Full Width, Zero Radius) */}
          <div className="w-full h-[2px] bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600" />
        </div>

        {/* Main Navigation List: Full-Bleed White Area, Zero Radius */}
        <div className="flex-1 w-full bg-white flex flex-col justify-between overflow-hidden">
          <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
            {menuItems.map((item) => {
              const Icon = item.icon;

              if (collapsed && !mobileOpen) {
                return (
                  <Tooltip
                    key={item.path}
                    title={item.label}
                    placement="right"
                    arrow={{ pointAtCenter: true }}
                  >
                    <NavLink
                      to={item.path}
                      onClick={() => setMobileOpen?.(false)}
                      className={({ isActive }) =>
                        `relative flex items-center justify-center w-full py-3 transition-colors ${
                          isActive
                            ? 'bg-amber-50/90 text-[#8C671D] border-l-4 border-[#B88A2E]'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <div
                          className={`w-9 h-9 flex items-center justify-center transition-transform ${
                            isActive
                              ? 'bg-[#FDEBC8] text-[#8C671D] border border-[#F3D590]'
                              : 'bg-slate-100 text-slate-600 border border-slate-200/80'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      )}
                    </NavLink>
                  </Tooltip>
                );
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen?.(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-3.5 px-4 py-3 transition-colors ${
                      isActive
                        ? 'bg-gradient-to-r from-amber-50/90 via-[#FFF9EE] to-white border-l-4 border-[#B88A2E] text-slate-900'
                        : 'border-l-4 border-transparent text-slate-700 hover:text-slate-900 hover:bg-slate-50/80'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Icon Square */}
                      <div
                        className={`w-8 h-8 flex items-center justify-center shrink-0 transition-transform ${
                          isActive
                            ? 'bg-[#FDEBC8] text-[#8C671D] border border-[#F3D590]'
                            : 'bg-slate-100 text-slate-600 border border-slate-200/80'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      {/* Label */}
                      <span
                        className={`text-xs tracking-tight truncate ${
                          isActive ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'
                        }`}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>

          {/* Bottom Footer: Full-Width Flush Footer, Zero Radius */}
          {!collapsed || mobileOpen ? (
            <div className="w-full bg-gradient-to-r from-amber-50/80 via-[#FFFBF2] to-white border-t border-amber-200/80 px-4 py-3 shrink-0 flex items-center gap-3">
              {/* 3D Golden Shield Icon */}
              <div className="w-9 h-9 bg-gradient-to-br from-[#E2A93B] via-[#C98E28] to-[#A8721A] text-white flex items-center justify-center shadow-xs shrink-0">
                <ShieldCheck className="w-5 h-5 fill-white/20 text-white" />
              </div>

              {/* Vertical Divider */}
              <div className="h-6 w-px bg-amber-300/80 shrink-0" />

              {/* Status Text */}
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 leading-tight truncate">
                  Super Admin Active
                </span>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1.5 leading-tight mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  Root Console Live
                </span>
              </div>
            </div>
          ) : (
            /* Minimized Footer */
            <div className="w-full bg-white border-t border-amber-200/80 py-3 flex justify-center shrink-0">
              <Tooltip
                title={
                  <div className="text-center py-0.5">
                    <div className="font-bold text-xs">Super Admin Active</div>
                    <div className="text-emerald-400 text-[10px] font-semibold flex items-center justify-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Root Console Live
                    </div>
                  </div>
                }
                placement="right"
                arrow={{ pointAtCenter: true }}
              >
                <div className="relative w-9 h-9 bg-gradient-to-br from-[#E2A93B] via-[#C98E28] to-[#A8721A] text-white flex items-center justify-center shadow-xs cursor-pointer hover:scale-105 transition-transform">
                  <ShieldCheck className="w-4 h-4 fill-white/20 text-white" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white animate-pulse" />
                </div>
              </Tooltip>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
