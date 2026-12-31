import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from './landing/BrandLogo';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { useAuth } from '../../context/AuthContext';
import { useSuperAdminAuth } from '../../context/SuperAdminAuthContext';
import { getGetStartedTarget } from '../../utils/authNavigation';

const formatRoleLabel = (role = '') => {
  const clean = String(role || '').trim();
  if (!clean) return 'User';
  return clean
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const PublicNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const profileDropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { user, isAuthenticated, logout } = useAuth();
  const {
    admin: superAdmin,
    isAuthenticated: isSuperAdminAuthenticated,
    logout: superAdminLogout,
  } = useSuperAdminAuth();

  const isHomePage = location.pathname === '/';

  // Active logged-in account (regular Owner/Role user takes precedence over Super Admin if both present)
  const activeAccount = isAuthenticated
    ? {
        type: 'user',
        name: user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Account',
        email: user?.email || '',
        avatar: user?.avatar || '',
        roleLabel: formatRoleLabel(user?.role || 'owner'),
        organizationName: user?.organizationName || '',
        dashboardPath: '/dashboard',
        settingsPath: '/settings',
      }
    : isSuperAdminAuthenticated
      ? {
          type: 'superadmin',
          name: superAdmin?.fullName || 'Super Admin',
          email: superAdmin?.email || '',
          avatar: superAdmin?.avatar || '',
          roleLabel: formatRoleLabel(superAdmin?.role || 'super_admin'),
          organizationName: 'LevoraLead Platform Admin',
          dashboardPath: '/superadmin/dashboard',
          settingsPath: '/superadmin/profile',
        }
      : null;

  const getStartedTarget = getGetStartedTarget({
    isAuthenticated,
    isSuperAdminAuthenticated,
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      if (!isHomePage) return;

      const sections = ['home', 'platform', 'integration', 'how-it-works', 'features', 'faq'];
      const scrollPos = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [profileMenuOpen]);

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'Platform', id: 'platform' },
    { name: 'Integration', id: 'integration' },
    { name: 'How It Works', id: 'how-it-works' },
    { name: 'Features', id: 'features' },
    { name: 'FAQ', id: 'faq' },
  ];

  const handleNavClick = (e, id) => {
    if (isHomePage) {
      e.preventDefault();
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(id);
      } else if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('home');
      }
    } else {
      e.preventDefault();
      navigate(`/#${id}`);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    if (activeAccount?.type === 'superadmin') {
      await superAdminLogout();
    } else {
      logout();
    }
    navigate('/');
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 pointer-events-none py-3 sm:py-4 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto flex items-center justify-center">
        {/* Floating Midnight Navy Pill Container - Constant Solid Background */}
        <div
          className={`pointer-events-auto w-full rounded-full border border-[#202C3D] bg-[#111827] ${
            scrolled ? 'shadow-[0_14px_44px_rgba(0,0,0,0.55)]' : 'shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
          } px-4 sm:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-3 sm:gap-4 transition-shadow duration-200`}
        >
          {/* Left: Brand Logo */}
          <Link
            to="/"
            onClick={(e) => handleNavClick(e, 'home')}
            className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#D6B46A] rounded-full px-1 shrink-0"
            aria-label="LevoraLead Home"
          >
            <BrandLogo size="navbar" light={true} />
          </Link>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 bg-[#202C3D] px-2.5 py-1 rounded-full border border-[#202C3D]">
            {navLinks.map((link) => {
              const isActive = isHomePage && activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => handleNavClick(e, link.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all duration-200 ${
                    isActive
                      ? 'bg-[#D6B46A] text-[#111827] shadow-sm font-extrabold'
                      : 'text-[#A7B0C0] hover:text-white hover:bg-[#111827]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Right: Actions or Logged-in Profile Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3">
            {activeAccount ? (
              <>
                <Link
                  to={activeAccount.dashboardPath}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D6B46A] hover:bg-[#C5A257] active:scale-[0.98] text-[#111827] text-xs sm:text-sm font-extrabold shadow-[0_2px_15px_rgba(214,180,106,0.35)] transition-all duration-200"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#111827]" />
                </Link>

                {/* Top-Right Profile Avatar & Account Dropdown */}
                <div className="relative" ref={profileDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 p-0.5 pr-1.5 rounded-full bg-[#202C3D] hover:bg-[#2A384D] border border-[#D6B46A]/40 focus:outline-none focus:ring-2 focus:ring-[#D6B46A] transition-colors"
                    aria-label="Open account menu"
                    aria-expanded={profileMenuOpen}
                    aria-haspopup="menu"
                  >
                    <ProfileAvatar
                      src={activeAccount.avatar}
                      name={activeAccount.name}
                      size="md"
                      className="border-[#D6B46A]"
                    />
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#DEC07A] transition-transform duration-200 ${
                        profileMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {profileMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-3 w-72 rounded-2xl bg-[#111827] border border-[#26344B] shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden text-white z-50"
                    >
                      {/* Account Header */}
                      <div className="p-4 bg-[#162033] border-b border-[#26344B] flex items-center gap-3">
                        <ProfileAvatar
                          src={activeAccount.avatar}
                          name={activeAccount.name}
                          size="lg"
                          className="border-[#D6B46A]/70"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-extrabold text-white truncate m-0">
                            {activeAccount.name}
                          </p>
                          <p className="text-[11px] text-[#A7B0C0] truncate m-0 mt-0.5">
                            {activeAccount.email}
                          </p>
                          <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0F172A] border border-[#D6B46A]/40 text-[10px] font-bold text-[#DEC07A]">
                            <ShieldCheck className="w-3 h-3" />
                            <span>{activeAccount.roleLabel}</span>
                          </div>
                        </div>
                      </div>

                      {activeAccount.organizationName && (
                        <div className="px-4 py-2 border-b border-[#202C3D] bg-[#0F172A]/60">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-[#64748B] m-0">
                            Workspace
                          </p>
                          <p className="text-xs font-semibold text-[#E2E8F0] truncate m-0">
                            {activeAccount.organizationName}
                          </p>
                        </div>
                      )}

                      {/* Navigation Options */}
                      <div className="p-2 space-y-0.5">
                        <Link
                          to={activeAccount.dashboardPath}
                          role="menuitem"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[#E2E8F0] hover:bg-[#202C3D] hover:text-[#D6B46A] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#D6B46A]" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to={activeAccount.settingsPath}
                          role="menuitem"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[#E2E8F0] hover:bg-[#202C3D] hover:text-[#D6B46A] transition-colors"
                        >
                          <Settings className="w-4 h-4 text-[#D6B46A]" />
                          <span>Settings</span>
                        </Link>
                      </div>

                      {/* Sign Out */}
                      <div className="p-2 border-t border-[#202C3D]">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs sm:text-sm font-semibold text-[#A7B0C0] hover:text-[#D6B46A] px-2.5 sm:px-3 py-1.5 rounded-full transition-colors hidden sm:inline-block"
                >
                  Login
                </Link>

                <Link
                  to={getStartedTarget}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#D6B46A] hover:bg-[#C5A257] active:scale-[0.98] text-[#111827] text-xs sm:text-sm font-extrabold shadow-[0_2px_15px_rgba(214,180,106,0.35)] transition-all duration-200"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#111827]" />
                </Link>
              </>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-full text-[#A7B0C0] hover:text-white hover:bg-[#202C3D] focus:outline-none focus:ring-2 focus:ring-[#D6B46A]"
              aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer (Midnight Navy) */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto max-w-sm mx-auto mt-2 rounded-2xl bg-[#111827] border border-[#202C3D] shadow-2xl p-4 lg:hidden animate-in fade-in slide-in-from-top-3 duration-200 text-white">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  handleNavClick(e, link.id);
                  setMobileMenuOpen(false);
                }}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#A7B0C0] hover:bg-[#202C3D] hover:text-[#D6B46A] transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-[#202C3D] flex flex-col gap-2">
            {activeAccount ? (
              <>
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#162033] border border-[#26344B]">
                  <ProfileAvatar
                    src={activeAccount.avatar}
                    name={activeAccount.name}
                    size="md"
                    className="border-[#D6B46A]/60"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate m-0">
                      {activeAccount.name}
                    </p>
                    <p className="text-[10px] text-[#A7B0C0] truncate m-0">
                      {activeAccount.email}
                    </p>
                  </div>
                </div>
                <Link
                  to={activeAccount.dashboardPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D6B46A] text-[#111827] text-xs font-extrabold shadow-sm hover:bg-[#C5A257] transition-all"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to={activeAccount.settingsPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#202C3D] text-xs font-bold text-white hover:bg-[#202C3D] transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[#D6B46A]" />
                  <span>Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-rose-500/30 text-xs font-bold text-rose-300 hover:bg-rose-500/15 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="w-full text-center py-2.5 rounded-xl border border-[#202C3D] text-xs font-bold text-white hover:bg-[#202C3D] transition-colors"
                >
                  Login to Workspace
                </Link>
                <Link
                  to={getStartedTarget}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D6B46A] text-[#111827] text-xs font-extrabold shadow-sm hover:bg-[#C5A257] transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
