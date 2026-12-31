import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';

// Public Pages & Layout
import { PublicLayout } from './components/public/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { FeaturesPage } from './pages/public/FeaturesPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicyPage';
import { TermsConditionsPage } from './pages/public/TermsConditionsPage';
import { DataDeletionPage } from './pages/public/DataDeletionPage';

// Pages
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { BootstrapSetup } from './pages/auth/BootstrapSetup';
import { Dashboard } from './pages/dashboard/Dashboard';
import { LeadsList } from './pages/leads/LeadsList';
import { ConnectMetaPage } from './pages/meta/ConnectMetaPage';
import { InstagramOverviewPage } from './pages/instagram/InstagramOverviewPage';
import { ConnectInstagramPage } from './pages/instagram/ConnectInstagramPage';
import { DmAutomationsPage } from './pages/instagram/DmAutomationsPage';
import { CommentAutomationsPage } from './pages/instagram/CommentAutomationsPage';
import { StoryAutomationsPage } from './pages/instagram/StoryAutomationsPage';
import { UnifiedInboxPage } from './pages/instagram/UnifiedInboxPage';
import { PostsReelsPage } from './pages/instagram/PostsReelsPage';
import { AutomationHistoryPage } from './pages/instagram/AutomationHistoryPage';
import { InstagramAnalyticsPage } from './pages/instagram/InstagramAnalyticsPage';
import { InstagramNotificationsPage } from './pages/instagram/InstagramNotificationsPage';
import { InstagramSettingsPage } from './pages/instagram/InstagramSettingsPage';
import { CustomersList } from './pages/customers/CustomersList';
import { PropertiesList } from './pages/properties/PropertiesList';
import { SiteVisitsPage } from './pages/site-visits/SiteVisitsPage';
import { GpsLocationOverviewPage } from './pages/site-visits/GpsLocationOverviewPage';
import { GpsCheckInHistoryPage } from './pages/site-visits/GpsCheckInHistoryPage';
import { GpsCheckOutHistoryPage } from './pages/site-visits/GpsCheckOutHistoryPage';
import { GpsLocationMapPage } from './pages/site-visits/GpsLocationMapPage';
import { LiveGpsMonitoringPage } from './pages/site-visits/LiveGpsMonitoringPage';
import { BookingsList } from './pages/bookings/BookingsList';
import { PaymentsLedger } from './pages/payments/PaymentsLedger';
import { EmployeesList } from './pages/employees/EmployeesList';
import { ReportsPage } from './pages/reports/ReportsPage';
import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { SubscriptionPage } from './pages/subscription/SubscriptionPage';

// Super Admin Imports
import { useSuperAdminAuth } from './context/SuperAdminAuthContext';
import { SuperAdminLayout } from './components/superadmin/SuperAdminLayout';
import { SuperAdminLogin } from './pages/superadmin/auth/SuperAdminLogin';
import { SuperAdminRegister } from './pages/superadmin/auth/SuperAdminRegister';
import { SuperAdminVerifyOtp } from './pages/superadmin/auth/SuperAdminVerifyOtp';
import { SuperAdminForgotPassword } from './pages/superadmin/auth/SuperAdminForgotPassword';
import { SuperAdminResetPassword } from './pages/superadmin/auth/SuperAdminResetPassword';
import { SuperAdminDashboard } from './pages/superadmin/dashboard/SuperAdminDashboard';
import { OwnersList } from './pages/superadmin/owners/OwnersList';
import { OwnerDetail360 } from './pages/superadmin/owners/OwnerDetail360';
import { UserOnboardingPage } from './pages/superadmin/owners/UserOnboardingPage';
import { PaidUsersPage } from './pages/superadmin/owners/PaidUsersPage';
import { FreeTrialUsersPage } from './pages/superadmin/owners/FreeTrialUsersPage';
import { SubscriptionsList } from './pages/superadmin/subscriptions/SubscriptionsList';
import { ManualPaymentsList } from './pages/superadmin/payments/ManualPaymentsList';
import { SubscriptionSettingsPage } from './pages/superadmin/settings/SubscriptionSettingsPage';
import { FeatureManagementPage } from './pages/superadmin/features/FeatureManagementPage';
import { MetaMonitoringPage } from './pages/superadmin/meta/MetaMonitoringPage';
import { InstagramMonitoringPage } from './pages/superadmin/monitoring/InstagramMonitoringPage';
import { FacebookMonitoringPage } from './pages/superadmin/monitoring/FacebookMonitoringPage';
import { AutomationMonitoringPage } from './pages/superadmin/monitoring/AutomationMonitoringPage';
import { IntegrationHealthPage } from './pages/superadmin/monitoring/IntegrationHealthPage';
import { NotificationCenterPage } from './pages/superadmin/notifications/NotificationCenterPage';
import { NotificationSettingsPage } from './pages/superadmin/notifications/NotificationSettingsPage';
import { RevenueAnalyticsPage } from './pages/superadmin/revenue/RevenueAnalyticsPage';
import { ReportsPage as SuperAdminReportsPage } from './pages/superadmin/reports/ReportsPage';
import { ActivityLogsPage } from './pages/superadmin/audit/ActivityLogsPage';
import { SupportTicketsPage } from './pages/superadmin/tickets/SupportTicketsPage';
import { UsersRolesPage } from './pages/superadmin/users/UsersRolesPage';
import { TransactionsPage } from './pages/superadmin/transactions/TransactionsPage';
import { SuperAdminProfilePage } from './pages/superadmin/profile/SuperAdminProfilePage';

// Super Admin Route Guard
const SuperAdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useSuperAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#D6B46A] to-[#B88A2E] animate-pulse flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-amber-500/20">
            SA
          </div>
          <span className="text-xs font-bold text-amber-800 uppercase tracking-widest">
            Authenticating Super Admin...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/superadmin/login" replace />;
  }

  return children;
};

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#B88A2E] animate-pulse flex items-center justify-center text-white font-extrabold text-sm">
            EF
          </div>
          <span className="text-xs font-bold text-[#8C671D] uppercase tracking-widest">
            Loading LevoraLead...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Module Permission Guard
const ModuleGuard = ({ module, children }) => {
  const { hasModule } = useAuth();

  if (!hasModule(module)) {
    return (
      <div className="p-12 text-center bg-white rounded-xl border border-[#E8E2D5] shadow-card max-w-lg mx-auto mt-12">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3 font-bold text-xl">
          !
        </div>
        <h3 className="text-base font-bold text-[#262626] m-0 mb-1">
          Access Restricted
        </h3>
        <p className="text-xs text-[#737373] m-0 mb-4">
          The <span className="capitalize font-semibold">{module.replace('_', ' ')}</span> module is either disabled for your organization or restricted for your role.
        </p>
        <a
          href="/dashboard"
          className="inline-block px-4 py-2 rounded-md bg-[#B88A2E] text-white text-xs font-bold hover:bg-[#8C671D] transition-colors"
        >
          Return to Dashboard
        </a>
      </div>
    );
  }

  return children;
};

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

const GpsAccessGuard = ({ monitoringOnly = false, children }) => {
  const { user, isMD } = useAuth();
  const isReferrals = user?.role === 'referrals';
  const canMonitor = isMD || MONITORING_ROLES.includes(user?.role);

  if (isReferrals || (monitoringOnly && !canMonitor)) {
    return (
      <div className="p-12 text-center bg-white rounded-xl border border-[#E8E2D5] shadow-card max-w-lg mx-auto mt-12">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3 font-bold text-xl">
          !
        </div>
        <h3 className="text-base font-bold text-[#262626] m-0 mb-1">
          Monitoring Access Restricted
        </h3>
        <p className="text-xs text-[#737373] m-0 mb-4">
          {monitoringOnly
            ? 'Live GPS Monitoring is restricted to authorized management roles.'
            : 'GPS monitoring views are not enabled for referral accounts.'}
        </p>
        <a
          href="/site-visits"
          className="inline-block px-4 py-2 rounded-md bg-[#B88A2E] text-white text-xs font-bold hover:bg-[#8C671D] transition-colors"
        >
          Return to Site Visits
        </a>
      </div>
    );
  }

  return children;
};

export const App = () => {
  return (
    <Routes>
      {/* Public Website & Legal Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
        <Route path="/data-deletion" element={<DataDeletionPage />} />
      </Route>

      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/setup" element={<BootstrapSetup />} />

      {/* Protected App Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <ModuleGuard module="dashboard">
              <Dashboard />
            </ModuleGuard>
          }
        />

        <Route
          path="/leads"
          element={
            <ModuleGuard module="leads">
              <LeadsList />
            </ModuleGuard>
          }
        />

        <Route
          path="/track-leads"
          element={
            <ModuleGuard module="leads">
              <LeadsList />
            </ModuleGuard>
          }
        />

        <Route
          path="/connect-meta"
          element={
            <ModuleGuard module="leads">
              <ConnectMetaPage />
            </ModuleGuard>
          }
        />

        <Route
          path="/connect-meta/callback"
          element={
            <ModuleGuard module="leads">
              <ConnectMetaPage />
            </ModuleGuard>
          }
        />

        {/* Instagram Automation Routes */}
        <Route
          path="/instagram"
          element={<Navigate to="/instagram/overview" replace />}
        />
        <Route
          path="/instagram/overview"
          element={
            <ModuleGuard module="leads">
              <InstagramOverviewPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/connect"
          element={
            <ModuleGuard module="leads">
              <ConnectInstagramPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/connect/callback"
          element={
            <ModuleGuard module="leads">
              <ConnectInstagramPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/dm-automations"
          element={
            <ModuleGuard module="leads">
              <DmAutomationsPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/comment-automations"
          element={
            <ModuleGuard module="leads">
              <CommentAutomationsPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/story-automations"
          element={
            <ModuleGuard module="leads">
              <StoryAutomationsPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/inbox"
          element={
            <ModuleGuard module="leads">
              <UnifiedInboxPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/posts-reels"
          element={
            <ModuleGuard module="leads">
              <PostsReelsPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/history"
          element={
            <ModuleGuard module="leads">
              <AutomationHistoryPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/analytics"
          element={
            <ModuleGuard module="leads">
              <InstagramAnalyticsPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/notifications"
          element={
            <ModuleGuard module="leads">
              <InstagramNotificationsPage />
            </ModuleGuard>
          }
        />
        <Route
          path="/instagram/settings"
          element={
            <ModuleGuard module="leads">
              <InstagramSettingsPage />
            </ModuleGuard>
          }
        />

        <Route
          path="/customers"
          element={
            <ModuleGuard module="customers">
              <CustomersList />
            </ModuleGuard>
          }
        />

        <Route
          path="/properties"
          element={
            <ModuleGuard module="properties">
              <PropertiesList />
            </ModuleGuard>
          }
        />

        <Route
          path="/site-visits"
          element={
            <ModuleGuard module="site_visits">
              <SiteVisitsPage />
            </ModuleGuard>
          }
        />

        <Route
          path="/site-visits/gps/overview"
          element={
            <ModuleGuard module="site_visits">
              <GpsAccessGuard>
                <GpsLocationOverviewPage />
              </GpsAccessGuard>
            </ModuleGuard>
          }
        />

        <Route
          path="/site-visits/gps/check-ins"
          element={
            <ModuleGuard module="site_visits">
              <GpsAccessGuard>
                <GpsCheckInHistoryPage />
              </GpsAccessGuard>
            </ModuleGuard>
          }
        />

        <Route
          path="/site-visits/gps/check-outs"
          element={
            <ModuleGuard module="site_visits">
              <GpsAccessGuard>
                <GpsCheckOutHistoryPage />
              </GpsAccessGuard>
            </ModuleGuard>
          }
        />

        <Route
          path="/site-visits/gps/map"
          element={
            <ModuleGuard module="site_visits">
              <GpsAccessGuard>
                <GpsLocationMapPage />
              </GpsAccessGuard>
            </ModuleGuard>
          }
        />

        <Route
          path="/site-visits/gps/monitoring"
          element={
            <ModuleGuard module="site_visits">
              <GpsAccessGuard monitoringOnly>
                <LiveGpsMonitoringPage />
              </GpsAccessGuard>
            </ModuleGuard>
          }
        />

        <Route
          path="/bookings"
          element={
            <ModuleGuard module="bookings">
              <BookingsList />
            </ModuleGuard>
          }
        />

        <Route
          path="/payments"
          element={
            <ModuleGuard module="payments">
              <PaymentsLedger />
            </ModuleGuard>
          }
        />

        <Route
          path="/employees"
          element={
            <ModuleGuard module="employees">
              <EmployeesList />
            </ModuleGuard>
          }
        />

        <Route
          path="/reports"
          element={
            <ModuleGuard module="reports">
              <ReportsPage />
            </ModuleGuard>
          }
        />

        <Route
          path="/notifications"
          element={
            <ModuleGuard module="notifications">
              <NotificationsPage />
            </ModuleGuard>
          }
        />

        <Route
          path="/settings"
          element={
            <ModuleGuard module="settings">
              <SettingsPage />
            </ModuleGuard>
          }
        />
        <Route path="/subscription" element={<SubscriptionPage />} />
      </Route>

      {/* Super Admin Public Auth Routes */}
      <Route path="/superadmin/login" element={<SuperAdminLogin />} />
      <Route path="/superadmin/register" element={<SuperAdminRegister />} />
      <Route path="/superadmin/verify-email" element={<SuperAdminVerifyOtp />} />
      <Route path="/superadmin/verify-otp" element={<SuperAdminVerifyOtp />} />
      <Route path="/superadmin/forgot-password" element={<SuperAdminForgotPassword />} />
      <Route path="/superadmin/reset-password" element={<SuperAdminResetPassword />} />

      {/* Super Admin Protected Console Routes */}
      <Route
        path="/superadmin"
        element={
          <SuperAdminProtectedRoute>
            <SuperAdminLayout />
          </SuperAdminProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="owners" element={<OwnersList />} />
        <Route path="owners/:id" element={<OwnerDetail360 />} />
        <Route path="paid-users" element={<PaidUsersPage />} />
        <Route path="trial-users" element={<FreeTrialUsersPage />} />
        <Route path="onboarding" element={<UserOnboardingPage />} />
        <Route path="subscriptions" element={<SubscriptionsList />} />
        <Route path="payments" element={<ManualPaymentsList />} />
        <Route path="settings/subscription" element={<SubscriptionSettingsPage />} />
        <Route path="features" element={<FeatureManagementPage />} />
        <Route path="meta" element={<MetaMonitoringPage />} />
        <Route path="monitoring/instagram" element={<InstagramMonitoringPage />} />
        <Route path="monitoring/facebook" element={<FacebookMonitoringPage />} />
        <Route path="monitoring/automations" element={<AutomationMonitoringPage />} />
        <Route path="monitoring/health" element={<IntegrationHealthPage />} />
        <Route path="notifications" element={<NotificationCenterPage />} />
        <Route path="settings/notifications" element={<NotificationSettingsPage />} />
        <Route path="revenue" element={<RevenueAnalyticsPage />} />
        <Route path="reports" element={<SuperAdminReportsPage />} />
        <Route path="audit-logs" element={<ActivityLogsPage />} />
        <Route path="tickets" element={<SupportTicketsPage />} />
        <Route path="users" element={<UsersRolesPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="profile" element={<SuperAdminProfilePage />} />
      </Route>

      {/* Fallback 404 - Redirects to Landing Page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
