import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  Button,
  Switch,
  Tag,
  Alert,
  Modal,
  Popconfirm,
  Spin,
  message,
  Tooltip,
  Divider,
  Tabs,
  Input,
  Select,
} from 'antd';
import {
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  LogOut,
  ShieldCheck,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { FacebookBrandIcon } from '../../components/common/BrandIcons';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export const ConnectMetaPage = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [syncFormId, setSyncFormId] = useState('');
  const [syncLimit, setSyncLimit] = useState(50);
  const [callbackProcessing, setCallbackProcessing] = useState(false);
  const [oauthError, setOauthError] = useState('');
  const [callbackWarnings, setCallbackWarnings] = useState([]);
  const processedCodeRef = useRef(null);

  // 1. Fetch Connection Status (scoped per organization/owner)
  const { data: connectionData, isLoading, refetch: refetchConnection } = useQuery({
    queryKey: ['meta-connection-full', user?.organizationId],
    queryFn: async () => {
      const res = await api.get('/meta/connection');
      return res.data.data;
    },
    enabled: !!user?.organizationId,
  });

  const connection = connectionData || {};
  const isConnected = connection.status === 'CONNECTED';
  const isNeedsReauth =
    connection.status === 'NEEDS_REAUTHORIZATION' ||
    connection.status === 'EXPIRED' ||
    connection.status === 'ERROR';
  const hasConnectionRecord = isConnected || isNeedsReauth;
  const canManageMeta = connection.canManageMeta !== false;

  // 2. Handle incoming OAuth callback query params (?code=...&state=...)
  useEffect(() => {
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error_description') || searchParams.get('error');

    if (error) {
      setOauthError(`Meta authorization error: ${error}`);
      message.error(`Meta authorization error: ${error}`);
      navigate('/connect-meta', { replace: true });
      return;
    }

    if (code && processedCodeRef.current !== code) {
      processedCodeRef.current = code;
      setOauthError('');
      setCallbackProcessing(true);
      api.post('/meta/connect/callback', {
        code,
        state,
        redirectUri: window.location.origin + '/connect-meta/callback',
      })
        .then((res) => {
          const warnings = Array.isArray(res.data?.warnings) ? res.data.warnings : [];
          setCallbackWarnings(warnings);
          if (warnings.length > 0) {
            message.warning(warnings[0]);
          } else {
            message.success(res.data.message || 'Meta account connected successfully!');
          }
          queryClient.invalidateQueries({ queryKey: ['meta-connection-full'] });
          queryClient.invalidateQueries({ queryKey: ['meta-connection-pill'] });
          // Clean up URL search params
          navigate('/connect-meta', { replace: true });
        })
        .catch((err) => {
          const errMsg = err.response?.data?.message || 'Failed to complete Meta authentication callback';
          setOauthError(errMsg);
          message.error(errMsg);
          navigate('/connect-meta', { replace: true });
        })
        .finally(() => {
          setCallbackProcessing(false);
        });
    }
  }, [searchParams, navigate, queryClient]);

  // 3. Initiate Meta OAuth Flow
  const handleInitiateOAuth = async (authType = 'rerequest', includeBusinessManagement = false) => {
    try {
      setOauthError('');
      const res = await api.get('/meta/connect/url', {
        params: {
          frontendOrigin: window.location.origin,
          authType,
          ...(includeBusinessManagement ? { includeBusinessManagement: 'true' } : {}),
        },
      });
      if (res.data?.authUrl) {
        window.location.href = res.data.authUrl;
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to initialize Meta OAuth login');
    }
  };

  // 4. Test Token & Connection Health
  const healthMutation = useMutation({
    mutationFn: () => api.get('/meta/health'),
    onSuccess: (res) => {
      if (res.data.data?.isValid) {
        message.success(res.data.data.message || 'Meta connection is healthy and tokens are valid');
      } else {
        message.warning(res.data.data.message || 'Token verification failed. Please reconnect.');
      }
      refetchConnection();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Health check failed'),
  });

  // 5. Refresh Pages and Lead Forms
  const refreshMutation = useMutation({
    mutationFn: () => api.get('/meta/pages'),
    onSuccess: (res) => {
      message.success('Pages and forms refreshed from Facebook Graph API');
      if (Array.isArray(res.data?.warnings) && res.data.warnings.length > 0) {
        message.warning(res.data.warnings[0]);
      }
      refetchConnection();
    },
    onError: (err) => {
      message.error(err.response?.data?.message || 'Refresh failed');
      refetchConnection();
    },
  });

  // 6. Subscribe specific Page to Webhook
  const subscribePageMutation = useMutation({
    mutationFn: (pageId) => api.post('/meta/subscribe-page', { pageId }),
    onSuccess: (res) => {
      message.success(res.data.message || 'Page subscribed to leadgen webhook');
      refetchConnection();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Subscription failed'),
  });

  // 7. Update Selected Resources
  const updateResourcesMutation = useMutation({
    mutationFn: (updatedPages) => api.post('/meta/select-resources', { pages: updatedPages }),
    onSuccess: () => {
      message.success('Settings updated');
      refetchConnection();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Update failed'),
  });

  // 8. Manual Sync / Lead Reconciliation
  const syncMutation = useMutation({
    mutationFn: ({ formId, pageId, limit }) => api.post('/meta/sync', { formId, pageId, limit }),
    onSuccess: (res) => {
      message.success(res.data.message || 'Leads synchronized from Meta');
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['leads-summary-stats'] });
      refetchConnection();
    },
    onError: (err) => {
      message.error(err.response?.data?.message || 'Sync failed');
      refetchConnection();
    },
  });

  // 8b. Sync All Selected Forms
  const syncAllMutation = useMutation({
    mutationFn: (limit) => api.post('/meta/sync-all', { limit }),
    onSuccess: (res) => {
      message.success(res.data.message || 'All forms synchronized from Meta');
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['leads-summary-stats'] });
      refetchConnection();
    },
    onError: (err) => {
      message.error(err.response?.data?.message || 'Bulk sync failed');
      refetchConnection();
    },
  });

  // 9. Disconnect
  const disconnectMutation = useMutation({
    mutationFn: () => api.post('/meta/disconnect'),
    onSuccess: () => {
      message.success('Meta account disconnected');
      setSyncFormId('');
      refetchConnection();
      queryClient.invalidateQueries({ queryKey: ['meta-connection-pill'] });
    },
    onError: (err) => message.error(err.response?.data?.message || 'Disconnect failed'),
  });

  const handleTogglePage = (pageId, checked) => {
    const updated = (connection.selectedPages || []).map((p) =>
      p.pageId === pageId ? { ...p, isSelected: checked } : p
    );
    updateResourcesMutation.mutate(updated);
  };

  const handleToggleForm = (pageId, formId, checked) => {
    const updated = (connection.selectedPages || []).map((p) => {
      if (p.pageId === pageId) {
        return {
          ...p,
          forms: (p.forms || []).map((f) => (f.formId === formId ? { ...f, isSelected: checked } : f)),
        };
      }
      return p;
    });
    updateResourcesMutation.mutate(updated);
  };

  const selectedPageForSync = (connection.selectedPages || []).find((p) =>
    (p.forms || []).some((f) => f.formId === syncFormId)
  );

  if (isLoading || callbackProcessing) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center space-y-3">
        <Spin size="large" />
        <p className="text-xs font-semibold text-[#8C671D]">
          {callbackProcessing ? 'Completing Meta OAuth Authorization...' : 'Loading Meta Integration...'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <PageHeader
        title="Connect Meta"
        subtitle="Self-service Meta account connection, Facebook Page & Lead Form selection, and real-time webhook tracking."
        icon={FacebookBrandIcon}
        extra={
          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate('/leads')}
              icon={<ArrowRight size={14} />}
              className="text-xs font-semibold border-[#DEC07A] text-[#8C671D] hover:bg-[#FCF8EF]"
            >
              Track Your Leads
            </Button>
          </div>
        }
      />

      {oauthError && (
        <Alert
          message="Meta Connection Error"
          description={oauthError}
          type="error"
          showIcon
          closable
          onClose={() => setOauthError('')}
        />
      )}

      {callbackWarnings.length > 0 && (
        <Alert
          message="Connection Notice"
          description={callbackWarnings.join(' ')}
          type="warning"
          showIcon
          closable
          onClose={() => setCallbackWarnings([])}
        />
      )}

      {/* Main Connection Status Card */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 sm:p-6 shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E2D5]">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#1877F2]/10 border border-[#1877F2]/20 text-[#1877F2] flex items-center justify-center shrink-0">
              <FacebookBrandIcon size={26} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#262626] m-0">
                  Meta Lead Ads Integration
                </h2>
                {isConnected ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-300">
                    <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-500"></span>
                    Connected
                  </span>
                ) : isNeedsReauth ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-300">
                    <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-rose-500"></span>
                    Needs Reauthorization
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 border border-gray-300">
                    Not Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-[#737373] mt-0.5 m-0">
                Synchronize Facebook and Instagram ad leads directly into EstateFlow without manual exports.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!canManageMeta ? (
              <Tag color="gold" className="text-xs font-semibold m-0">
                Read-Only Workspace Status
              </Tag>
            ) : isConnected ? (
              <>
                <Button
                  onClick={() => healthMutation.mutate()}
                  loading={healthMutation.isPending}
                  icon={<ShieldCheck size={14} />}
                  className="text-xs font-semibold"
                >
                  Verify Health
                </Button>

                <Button
                  onClick={() => refreshMutation.mutate()}
                  loading={refreshMutation.isPending}
                  icon={<RefreshCw size={14} />}
                  className="text-xs font-semibold"
                >
                  Refresh Pages
                </Button>

                <Popconfirm
                  title="Disconnect Facebook Account?"
                  description="Only your workspace's Facebook connection will be disconnected. Existing leads remain preserved."
                  onConfirm={() => disconnectMutation.mutate()}
                  okText="Disconnect"
                  okButtonProps={{ danger: true }}
                >
                  <Button
                    danger
                    loading={disconnectMutation.isPending}
                    icon={<LogOut size={14} />}
                    className="text-xs font-semibold"
                  >
                    Disconnect
                  </Button>
                </Popconfirm>
              </>
            ) : isNeedsReauth ? (
              <>
                <button
                  onClick={() => handleInitiateOAuth('rerequest')}
                  className="px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
                >
                  <RefreshCw size={14} /> Reconnect Facebook Account
                </button>
                <Popconfirm
                  title="Disconnect Facebook Account?"
                  description="Only your workspace's Facebook connection will be disconnected. Existing leads remain preserved."
                  onConfirm={() => disconnectMutation.mutate()}
                  okText="Disconnect"
                  okButtonProps={{ danger: true }}
                >
                  <Button
                    danger
                    loading={disconnectMutation.isPending}
                    icon={<LogOut size={14} />}
                    className="text-xs font-semibold"
                  >
                    Disconnect
                  </Button>
                </Popconfirm>
              </>
            ) : (
              <button
                onClick={() => handleInitiateOAuth('rerequest')}
                className="px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-all"
              >
                <FacebookBrandIcon size={16} /> Connect Facebook Account
              </button>
            )}
          </div>
        </div>

        {/* Connected Account Overview Details */}
        {hasConnectionRecord ? (
          <div className="space-y-3">
            {isNeedsReauth && (
              <Alert
                message="Facebook Reauthorization Required"
                description={connection.healthDetails || 'Your Facebook access token has expired or was revoked. Click "Reconnect Facebook Account" above to restore Page access and lead syncing.'}
                type="warning"
                showIcon
              />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#FCF8EF] p-4 rounded-xl border border-[#F5EBD3] text-xs">
              <div>
                <span className="text-[#737373] font-semibold block">Connected Account:</span>
                <span className="font-extrabold text-[#262626] text-sm">
                  {connection.facebookUserName}
                </span>
                <span className="text-[11px] text-gray-500 block">ID: {connection.facebookUserId}</span>
              </div>

              <div>
                <span className="text-[#737373] font-semibold block">Connection Health:</span>
                <span className={`font-bold flex items-center gap-1 mt-0.5 ${isConnected ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {isConnected ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                  {connection.healthStatus || (isConnected ? 'HEALTHY' : 'NEEDS_REAUTHORIZATION')}
                </span>
                <span className="text-[10px] text-gray-500 block truncate">
                  {connection.healthDetails || 'Verified'}
                </span>
              </div>

              <div>
                <span className="text-[#737373] font-semibold block">Last Synchronization:</span>
                <span className="font-bold text-[#262626]">
                  {connection.lastSyncAt ? new Date(connection.lastSyncAt).toLocaleString() : 'Awaiting webhooks'}
                </span>
                <span className="text-[10px] text-emerald-700 block truncate">
                  {connection.lastSyncMessage || 'Real-time webhook enabled'}
                </span>
              </div>

              <div>
                <span className="text-[#737373] font-semibold block">Total Leads Imported:</span>
                <span className="font-extrabold text-[#8C671D] text-base">
                  {Math.max(connection.totalLeadsImported || 0, connection.crmMetaLeadsCount || 0).toLocaleString()}
                </span>
                <span className="text-[10px] text-gray-500 block">
                  {typeof connection.crmMetaLeadsCount === 'number' ? `In CRM: ${connection.crmMetaLeadsCount} • ` : ''}
                  Webhook: {connection.webhookSubscriptionStatus || 'NOT_SUBSCRIBED'} • Graph {connection.metaGraphVersion || 'v21.0'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Alert
              message="No Meta account connected"
              description={`Click 'Connect Facebook Account' above to link a Facebook account to your CRM workspace (${user?.email || 'current account'}). Make sure you are signed into the respective Facebook account in this browser before authorizing.`}
              type="info"
              showIcon
            />
          </div>
        )}
      </div>

      {/* Pages and Lead Forms Configuration Card */}
      {hasConnectionRecord && (
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8E2D5]">
            <div>
              <h3 className="text-sm font-bold text-[#262626] m-0">
                Facebook Pages & Lead Forms
              </h3>
              <p className="text-xs text-[#737373] m-0 mt-0.5">
                Select which Facebook Pages and Lead Forms should automatically push leads into the CRM.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#8C671D] bg-[#FCF8EF] px-2.5 py-1 rounded-md border border-[#DEC07A]">
              {(connection.selectedPages || []).length} Pages Detected
            </span>
          </div>

          {(connection.selectedPages || []).length === 0 ? (
            <div className="py-6 px-4 text-xs text-gray-700 bg-amber-50/50 rounded-lg border border-amber-200 space-y-4">
              <div className="text-center space-y-1">
                <p className="m-0 font-bold text-sm text-[#262626]">
                  No Facebook Pages detected for {connection.facebookUserName || 'this Facebook account'}
                </p>
                <p className="m-0 text-gray-600">
                  {connection.healthDetails && connection.healthDetails !== 'Operational and verified via Facebook Login'
                    ? connection.healthDetails
                    : 'Your Facebook OAuth login succeeded, but Meta returned 0 manageable Pages for this account.'}
                </p>
              </div>

              {/* Specific Diagnostics Returned by Backend */}
              {Array.isArray(connection.diagnostics?.issues) && connection.diagnostics.issues.length > 0 ? (
                <div className="space-y-2 max-w-3xl mx-auto text-left">
                  {connection.diagnostics.issues.map((issue, idx) => (
                    <Alert
                      key={issue.code || idx}
                      type={issue.severity === 'error' ? 'error' : 'warning'}
                      showIcon
                      message={<span className="font-bold text-xs">{issue.title}</span>}
                      description={
                        <div className="text-xs space-y-1">
                          <p className="m-0">{issue.description}</p>
                          {issue.action && (
                            <p className="m-0 font-semibold text-[#8C671D]">Fix: {issue.action}</p>
                          )}
                        </div>
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="max-w-3xl mx-auto text-left bg-white p-3.5 rounded-lg border border-gray-200 space-y-1.5">
                  <span className="font-bold text-gray-800 block">Why this happens &amp; how to fix it:</span>
                  <ul className="list-disc pl-4 m-0 space-y-1 text-gray-600">
                    <li>
                      <strong>Page selection skipped during Facebook Login:</strong> Click <em>Reconnect &amp; Grant Page Permissions</em> and choose <em>Opt in to all current and future Pages</em> (or select your Pages explicitly).
                    </li>
                    <li>
                      <strong>Meta App Mode / Tester Role:</strong> If your Meta App is in Development Mode or does not have Approved Advanced Access (App Review) in Live Mode, any second Facebook account must be added under <code>developers.facebook.com &rarr; App Roles &rarr; Testers</code> (and accepted in Facebook), otherwise Meta returns 0 Pages.
                    </li>
                    <li>
                      <strong>Page Role / Business Portfolio Access:</strong> Ensure <strong>{connection.facebookUserName}</strong> has direct <em>Full Control (Facebook access)</em> on a Facebook Page, not just Ads Manager access.
                    </li>
                  </ul>
                </div>
              )}

              {canManageMeta && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <Button
                    size="small"
                    icon={<ShieldCheck size={13} />}
                    loading={healthMutation.isPending}
                    onClick={() => healthMutation.mutate()}
                  >
                    Run Diagnostics
                  </Button>
                  <Button
                    size="small"
                    icon={<RefreshCw size={13} />}
                    loading={refreshMutation.isPending}
                    onClick={() => refreshMutation.mutate()}
                  >
                    Refresh Pages
                  </Button>
                  <Button
                    size="small"
                    type="primary"
                    onClick={() => handleInitiateOAuth('rerequest', false)}
                    className="bg-[#1877F2]"
                  >
                    Reconnect &amp; Grant Page Permissions
                  </Button>
                  <Button
                    size="small"
                    onClick={() => handleInitiateOAuth('rerequest', true)}
                    className="border-[#1877F2] text-[#1877F2] font-semibold"
                  >
                    Reconnect with Business Portfolio Scope
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {connection.selectedPages.map((page) => (
                <div
                  key={page.pageId}
                  className="rounded-xl border border-[#E8E2D5] bg-[#F8F8F6] p-4 space-y-3"
                >
                  {/* Page Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-white border border-[#E8E2D5] flex items-center justify-center font-bold text-sm text-[#1877F2] shrink-0">
                        FB
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#262626] m-0">{page.pageName}</h4>
                        <span className="text-[11px] text-[#737373]">
                          Page ID: <code className="text-[#8C671D]">{page.pageId}</code> • Category: {page.pageCategory || 'Business'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {page.isSubscribedToWebhook ? (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1">
                          <CheckCircle2 size={12} /> Webhook Subscribed
                        </span>
                      ) : canManageMeta ? (
                        <Button
                          size="small"
                          onClick={() => subscribePageMutation.mutate(page.pageId)}
                          loading={subscribePageMutation.isPending}
                          className="text-xs font-bold border-[#B88A2E] text-[#8C671D]"
                        >
                          Subscribe Webhook
                        </Button>
                      ) : (
                        <span className="text-[11px] font-semibold text-gray-500">
                          {page.webhookSubscriptionStatus || 'NOT_SUBSCRIBED'}
                        </span>
                      )}

                      <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                        <span className="text-xs text-gray-600 font-medium">Track Page:</span>
                        <Switch
                          checked={page.isSelected}
                          disabled={!canManageMeta}
                          onChange={(checked) => handleTogglePage(page.pageId, checked)}
                          className={page.isSelected ? 'bg-[#B88A2E]' : 'bg-gray-300'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Forms under this Page */}
                  <div className="bg-white rounded-lg border border-[#E8E2D5] p-3 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#737373] block">
                      Lead Forms ({(page.forms || []).length})
                    </span>

                    {(!page.forms || page.forms.length === 0) ? (
                      <p className="text-xs text-gray-400 italic m-0">No lead forms found on this page.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {page.forms.map((form) => (
                          <div
                            key={form.formId}
                            className="p-2.5 rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] flex items-center justify-between text-xs"
                          >
                            <div className="truncate pr-2">
                              <span className="font-bold text-[#262626] block truncate">
                                {form.formName}
                              </span>
                              <span className="text-[10px] text-gray-500 font-mono">
                                Form ID: {form.formId}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-semibold text-gray-600">
                                {form.leadsCount || 0} leads
                              </span>
                              <Switch
                                size="small"
                                checked={form.isSelected}
                                disabled={!canManageMeta}
                                onChange={(chk) => handleToggleForm(page.pageId, form.formId, chk)}
                                className={form.isSelected ? 'bg-[#B88A2E]' : 'bg-gray-300'}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manual Sync & Historical Lead Recovery Card */}
      {isConnected && canManageMeta && (
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#262626] m-0 flex items-center gap-2">
                <Zap size={16} className="text-[#B88A2E]" /> Lead Recovery & Manual Sync
              </h3>
              <p className="text-xs text-[#737373] m-0 mt-0.5">
                Pull missed or historical leads from a specific Meta Lead Form (or all forms) to reconcile existing records.
              </p>
            </div>
            <Button
              size="small"
              icon={<RefreshCw size={13} />}
              loading={syncAllMutation.isPending}
              onClick={() => syncAllMutation.mutate(syncLimit)}
              className="text-xs font-semibold border-[#DEC07A] text-[#8C671D] self-start sm:self-auto"
            >
              Sync All Forms
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Select
              placeholder="Select Meta Lead Form to sync..."
              value={syncFormId || undefined}
              onChange={setSyncFormId}
              className="flex-1 h-9 text-xs"
            >
              {(connection.selectedPages || []).flatMap((p) =>
                (p.forms || []).map((f) => (
                  <Select.Option key={`${p.pageId}:${f.formId}`} value={f.formId}>
                    {p.pageName} &rarr; {f.formName} ({f.leadsCount || 0} leads • {f.formId})
                  </Select.Option>
                ))
              )}
            </Select>

            <Select
              value={syncLimit}
              onChange={setSyncLimit}
              className="w-32 h-9 text-xs"
            >
              <Select.Option value={25}>Last 25 Leads</Select.Option>
              <Select.Option value={50}>Last 50 Leads</Select.Option>
              <Select.Option value={100}>Last 100 Leads</Select.Option>
            </Select>

            <Button
              type="primary"
              disabled={!syncFormId}
              loading={syncMutation.isPending}
              onClick={() =>
                syncMutation.mutate({
                  formId: syncFormId,
                  pageId: selectedPageForSync?.pageId || null,
                  limit: syncLimit,
                })
              }
              className="font-bold text-xs h-9 bg-[#B88A2E] hover:bg-[#8C671D]"
            >
              Import Leads Now
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
