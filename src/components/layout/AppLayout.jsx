import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useAuth } from '../../context/AuthContext';
import { OnboardingWelcomeModal } from '../common/OnboardingWelcomeModal';

export const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isMD, hasModule } = useAuth();
  const location = useLocation();

  const subscription = user?.subscription;
  const isSubscriptionLocked = Boolean(
    subscription?.globalSubscriptionEnforcement &&
    subscription?.isExpired &&
    location.pathname !== '/subscription'
  );

  if (isSubscriptionLocked) {
    return <Navigate to="/subscription" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#262626] overflow-x-hidden">
      {/* Dynamic Responsive Sidebar */}
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Main Wrapper */}
      <div
        className={`transition-all duration-300 flex flex-col min-h-screen ${
          collapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        {/* Sticky Top Navbar */}
        <Navbar
          setMobileOpen={setMobileOpen}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />

        {/* Responsive Content Area */}
        <main className="flex-1 p-3 sm:p-5 lg:p-7 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* First-Time Onboarding Celebration Popup */}
      <OnboardingWelcomeModal
        user={user}
        canAccessLeads={isMD || hasModule('leads')}
      />
    </div>
  );
};
