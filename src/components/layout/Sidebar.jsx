import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Tooltip } from 'antd';
import { useAuth } from '../../context/AuthContext';
import levoraIcon from '../../assets/levoralead-icon.png';
import { MetaTechProviderBadge } from '../common/MetaTechProviderBadge';
import { InstagramBrandIcon, FacebookBrandIcon } from '../common/BrandIcons';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { SidebarTooltip } from '../common/SidebarTooltip';
import {
  LayoutDashboard,
  Users2,
  Contact,
  Building2,
  CalendarCheck2,
  Briefcase,
  Receipt,
  UserCheck,
  BarChart3,
  Bell,
  Sliders,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MapPin,
  LogIn,
  LogOut,
  Radar,
  Navigation,
  LogOut as SignOutIcon,
  X,
} from 'lucide-react';

const MONITORING_ROLES = [
  'managing_director',
  'owner',
  'md',
  'director',
  'business_manager',
  'zonal_manager',
  'sales_manager',
  'admin',
];

export const Sidebar = ({ mobileOpen, setMobileOpen, collapsed, setCollapsed }) => {
  const { user, hasModule, isMD, logout } = useAuth();
  const location = useLocation();
  const isSiteVisitsRoute = location.pathname.startsWith('/site-visits');
  const isInstagramRoute = location.pathname.startsWith('/instagram');
  const [siteVisitMenuOpen, setSiteVisitMenuOpen] = useState(isSiteVisitsRoute);
  const [instagramMenuOpen, setInstagramMenuOpen] = useState(isInstagramRoute);

  useEffect(() => {
    if (isSiteVisitsRoute) {
      setSiteVisitMenuOpen(true);
    }
  }, [isSiteVisitsRoute]);

  useEffect(() => {
    if (isInstagramRoute) {
      setInstagramMenuOpen(true);
    }
  }, [isInstagramRoute]);

  const canMonitorGps = isMD || MONITORING_ROLES.includes(user?.role);
  const isReferrals = user?.role === 'referrals';

  // Navigation modules mapped to icons & permissions
  const navItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      module: 'dashboard',
    },
    {
      key: 'leads',
      label: 'Track Your Leads',
      path: '/leads',
      icon: Users2,
      module: 'leads',
    },
    {
      key: 'connect_meta',
      label: 'Connect Meta',
      path: '/connect-meta',
      icon: FacebookBrandIcon,
      module: 'leads',
    },
    {
      key: 'instagram',
      label: 'Instagram Automation',
      path: '/instagram/overview',
      icon: InstagramBrandIcon,
      module: 'leads',
    },
    {
      key: 'customers',
      label: 'Customers',
      path: '/customers',
      icon: Contact,
      module: 'customers',
    },
    {
      key: 'properties',
      label: 'Properties & Plots',
      path: '/properties',
      icon: Building2,
      module: 'properties',
    },
    {
      key: 'site_visits',
      label: 'Site Visits',
      path: '/site-visits',
      icon: CalendarCheck2,
      module: 'site_visits',
    },
    {
      key: 'bookings',
      label: 'Bookings & Deals',
      path: '/bookings',
      icon: Briefcase,
      module: 'bookings',
    },
    {
      key: 'payments',
      label: 'Payment Ledger',
      path: '/payments',
      icon: Receipt,
      module: 'payments',
    },
    {
      key: 'employees',
      label: 'User & Role Management',
      path: '/employees',
      icon: UserCheck,
      module: 'employees',
    },
    {
      key: 'reports',
      label: 'Reports & Analytics',
      path: '/reports',
      icon: BarChart3,
      module: 'reports',
    },
    {
      key: 'notifications',
      label: 'Notifications',
      path: '/notifications',
      icon: Bell,
      module: 'notifications',
    },
    {
      key: 'settings',
      label: 'Settings & Access',
      path: '/settings',
      icon: Sliders,
      module: 'settings',
    },
    {
      key: 'subscription',
      label: 'Subscription & Plan',
      path: '/subscription',
      icon: Receipt,
      module: 'dashboard',
    },
  ];

  // Filter items by active module and user permission
  const accessibleItems = navItems.filter((item) => hasModule(item.module));

  const handleNavClick = () => {
    // Automatically close drawer on mobile when navigating
    if (setMobileOpen) {
      setMobileOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen bg-white border-r border-[#E8E2D5] flex flex-col justify-between transition-all duration-300 ${
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'
        } ${collapsed ? 'md:w-20' : 'md:w-64'}`}
      >
        {/* Brand Header & Navigation */}
        <div className="flex-1 min-h-0 flex flex-col">
          <div
            className={`h-16 flex items-center justify-between border-b border-[#E8E2D5] bg-white ${
              collapsed && !mobileOpen ? 'px-2.5' : 'px-4'
            }`}
          >
            {/* Desktop Full or Mobile Open Logo */}
            {(!collapsed || mobileOpen) && (
              <NavLink
                to="/dashboard"
                onClick={handleNavClick}
                className="flex items-center space-x-2.5 overflow-hidden select-none"
                title="LevoraLead"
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
                    Automation
                  </span>
                </div>
              </NavLink>
            )}

            {/* Desktop Collapsed Logo (L-Arrow Emblem) */}
            {collapsed && !mobileOpen && (
              <NavLink
                to="/dashboard"
                className="w-9 h-9 rounded-xl bg-[#0F172A] border border-[#DEC07A]/40 p-1.5 flex items-center justify-center shadow-sm flex-shrink-0 select-none"
                title="LevoraLead"
              >
                <img
                  src={levoraIcon}
                  alt="LevoraLead"
                  className="w-full h-full object-contain"
                />
              </NavLink>
            )}

            {/* Desktop Collapse Toggle Button */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex p-1.5 rounded-md hover:bg-[#F5EBD3] text-[#8C671D] transition-colors"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>

            {/* Mobile Close Button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1.5 rounded-md hover:bg-[#F5EBD3] text-[#8C671D] transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 overflow-y-auto flex-1">
            {accessibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);

              if (item.key === 'instagram') {
                const igActive = location.pathname.startsWith('/instagram');
                const igChildren = [
                  { label: 'Overview', path: '/instagram/overview' },
                  { label: 'Connect Instagram', path: '/instagram/connect' },
                  { label: 'DM Automations', path: '/instagram/dm-automations' },
                  { label: 'Comment Automations', path: '/instagram/comment-automations' },
                  { label: 'Story Automations', path: '/instagram/story-automations' },
                  { label: 'Unified Inbox', path: '/instagram/inbox' },
                  { label: 'Posts & Reels', path: '/instagram/posts-reels' },
                  { label: 'Automation History', path: '/instagram/history' },
                  { label: 'Analytics', path: '/instagram/analytics' },
                  { label: 'Notifications', path: '/instagram/notifications' },
                  { label: 'Settings', path: '/instagram/settings' },
                ];

                return (
                  <div key={item.key} className="space-y-1">
                    <SidebarTooltip
                      enabled={collapsed && !mobileOpen}
                      label={item.label}
                      subItems={igChildren}
                      activePath={location.pathname}
                      onNavigate={handleNavClick}
                    >
                      <div
                        className={`flex items-center rounded-lg text-sm font-semibold transition-all duration-150 ${
                          igActive
                            ? 'bg-[#FCF8EF] text-[#8C671D] border-r-4 border-[#B88A2E] shadow-gold-sm'
                            : 'text-[#737373] hover:text-[#262626] hover:bg-[#F8F8F6]'
                        } ${collapsed && !mobileOpen ? 'justify-center px-3 py-2.5' : 'justify-between px-3 py-2.5'}`}
                      >
                        <NavLink
                          to={item.path}
                          onClick={handleNavClick}
                          className={`flex items-center flex-1 min-w-0 ${collapsed && !mobileOpen ? 'justify-center' : 'space-x-3'}`}
                        >
                          <span className="w-5 h-5 inline-flex items-center justify-center flex-shrink-0">
                            <Icon
                              size={20}
                              className={`flex-shrink-0 ${igActive ? 'text-[#B88A2E]' : 'text-[#737373]'}`}
                            />
                          </span>
                          {(!collapsed || mobileOpen) && <span className="truncate">{item.label}</span>}
                        </NavLink>
                        {(!collapsed || mobileOpen) && (
                          <button
                            type="button"
                            onClick={() => setInstagramMenuOpen((prev) => !prev)}
                            className="p-0.5 rounded hover:bg-[#F5EBD3] text-[#8C671D] transition-transform"
                            aria-label="Toggle Instagram Automation submenu"
                          >
                            <ChevronDown
                              size={15}
                              className={`transition-transform duration-200 ${
                                instagramMenuOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </SidebarTooltip>

                    {(!collapsed || mobileOpen) && instagramMenuOpen && (
                      <div className="ml-4 pl-3 border-l border-[#E8E2D5] space-y-0.5 py-1">
                        {igChildren.map((sub) => {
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

              if (item.key === 'site_visits') {
                const gpsChildren = !isReferrals
                  ? [
                      {
                        label: 'Location Overview',
                        path: '/site-visits/gps/overview',
                        icon: BarChart3,
                      },
                      {
                        label: 'GPS Check-in History',
                        path: '/site-visits/gps/check-ins',
                        icon: LogIn,
                      },
                      {
                        label: 'GPS Check-out History',
                        path: '/site-visits/gps/check-outs',
                        icon: LogOut,
                      },
                      {
                        label: 'Location Map',
                        path: '/site-visits/gps/map',
                        icon: MapPin,
                      },
                      ...(canMonitorGps
                        ? [
                            {
                              label: 'Live GPS Monitoring',
                              path: '/site-visits/gps/monitoring',
                              icon: Radar,
                            },
                          ]
                        : []),
                    ]
                  : [];

                return (
                  <div key={item.key} className="space-y-1">
                    <SidebarTooltip
                      enabled={collapsed && !mobileOpen}
                      label={item.label}
                      subItems={gpsChildren}
                      subHeader={gpsChildren.length > 0 ? 'GPS' : ''}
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
                          end
                          onClick={handleNavClick}
                          className={`flex items-center flex-1 min-w-0 ${collapsed && !mobileOpen ? 'justify-center' : 'space-x-3'}`}
                        >
                          <Icon
                            size={20}
                            className={`flex-shrink-0 ${isActive ? 'text-[#B88A2E]' : 'text-[#737373]'}`}
                          />
                          {(!collapsed || mobileOpen) && <span className="truncate">{item.label}</span>}
                        </NavLink>
                        {(!collapsed || mobileOpen) && gpsChildren.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSiteVisitMenuOpen((prev) => !prev)}
                            className="p-0.5 rounded hover:bg-[#F5EBD3] text-[#8C671D] transition-transform"
                            aria-label="Toggle GPS Location submenu"
                          >
                            <ChevronDown
                              size={15}
                              className={`transition-transform duration-200 ${
                                siteVisitMenuOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </SidebarTooltip>

                    {(!collapsed || mobileOpen) && siteVisitMenuOpen && gpsChildren.length > 0 && (
                      <div className="ml-4 pl-3 border-l border-[#E8E2D5] space-y-0.5 py-1">
                        <div className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#B88A2E] flex items-center gap-1">
                          <Navigation size={10} />
                          <span>GPS Location</span>
                        </div>
                        {gpsChildren.map((sub) => {
                          const SubIcon = sub.icon;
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
                              <SubIcon size={13} className="flex-shrink-0" />
                              <span className="truncate">{sub.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <SidebarTooltip
                  key={item.key}
                  enabled={collapsed && !mobileOpen}
                  label={item.label}
                >
                  <NavLink
                    to={item.path}
                    onClick={handleNavClick}
                    className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-[#FCF8EF] text-[#8C671D] border-r-4 border-[#B88A2E] shadow-gold-sm'
                        : 'text-[#737373] hover:text-[#262626] hover:bg-[#F8F8F6]'
                    } ${collapsed && !mobileOpen ? 'justify-center' : 'space-x-3'}`}
                  >
                    <span className="w-5 h-5 inline-flex items-center justify-center flex-shrink-0">
                      <Icon
                        size={20}
                        className={`flex-shrink-0 ${isActive ? 'text-[#B88A2E]' : 'text-[#737373]'}`}
                      />
                    </span>
                    {(!collapsed || mobileOpen) && <span className="truncate">{item.label}</span>}
                  </NavLink>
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

          {/* User Info & Logout Footer */}
          <div className="p-3 border-t border-[#E8E2D5] bg-[#F8F8F6]">
            {!collapsed || mobileOpen ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5 overflow-hidden">
                  <ProfileAvatar
                    src={user?.avatar}
                    name={user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`}
                    size="sm"
                  />
                  <div className="truncate text-xs">
                    <p className="font-bold text-[#262626] truncate m-0">
                      {user?.fullName || `${user?.firstName} ${user?.lastName}`}
                    </p>
                    <p className="text-[11px] text-[#B88A2E] font-semibold uppercase tracking-wider truncate m-0">
                      {user?.role}
                    </p>
                  </div>
                </div>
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
