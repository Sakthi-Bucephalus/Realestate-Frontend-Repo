import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Button,
  Empty,
  Modal,
  Popconfirm,
  Radio,
  Skeleton,
  Tag,
  Tooltip,
  message,
} from 'antd';
import {
  Link2,
  RefreshCw,
  ShieldCheck,
  Star,
  Unlink,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  HelpCircle,
  ChevronDown,
  Info,
  Users,
} from 'lucide-react';
import { InstagramBrandIcon, FacebookBrandIcon } from '../../components/common/BrandIcons';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import instagramApi from '../../services/instagramApi';
import { playSuccessSound, playFailureSound } from '../../utils/notificationSound';

export const ConnectInstagramPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [callbackStatus, setCallbackStatus] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [multiGuideOpen, setMultiGuideOpen] = useState(false);

  const { data: configRes, isLoading: loadingConfig } = useQuery({
    queryKey: ['instagram-config'],
    queryFn: () => instagramApi.getConfig(),
  });

  const {
    data: accountsRes,
    isLoading: loadingAccounts,
    refetch: refetchAccounts,
  } = useQuery({
    queryKey: ['instagram-accounts', true],
    queryFn: () => instagramApi.getAccounts(true),
  });

  const config = configRes?.data || {};
  const accounts = accountsRes?.data || [];
  const canManageAccounts =
    accountsRes?.canManageAccounts ?? config?.canManageAccounts ?? false;

  const activeMethod =
    selectedMethod ||
    (config.instagramLoginConfigured === false
      ? config.recommendedMethod || 'FACEBOOK_LOGIN'
      : 'INSTAGRAM_LOGIN');
  const connectedAccountsCount = accounts.filter((a) => a.status === 'CONNECTED').length;

  // Handle OAuth redirect callback (?code=...&state=...)
  useEffect(() => {
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const oauthError = searchParams.get('error');
    const oauthErrorDesc = searchParams.get('error_description');

    if (oauthError) {
      setCallbackStatus({
        type: 'error',
        title: 'Instagram Authorization Declined',
        description: oauthErrorDesc || oauthError,
      });
      playFailureSound({ eventId: `ig-oauth-err-${oauthError}` });
      setSearchParams({}, { replace: true });
      return;
    }

    if (code && state) {
      setCallbackStatus({
        type: 'info',
        title: 'Completing Instagram Connection...',
        description: 'Exchanging authorization code and syncing your Instagram profile.',
      });

      instagramApi
        .completeConnectCallback({
          code,
          state,
          redirectUri: config.redirectUri,
        })
        .then((res) => {
          const connectedCount = res?.data?.connected?.length || 0;
          const warnings = res?.warnings || [];
          setCallbackStatus({
            type: 'success',
            title: res?.message || `Connected ${connectedCount} Instagram account(s)`,
            description: warnings.length > 0 ? warnings.join(' ') : undefined,
          });
          playSuccessSound({ eventId: `ig-oauth-ok-${state}` });
          queryClient.invalidateQueries({ queryKey: ['instagram-accounts'] });
          queryClient.invalidateQueries({ queryKey: ['instagram-overview'] });
          navigate('/instagram/connect', { replace: true });
        })
        .catch((err) => {
          setCallbackStatus({
            type: 'error',
            title: 'Failed to connect Instagram account',
            description: err?.response?.data?.message || err.message,
          });
          playFailureSound({ eventId: `ig-oauth-fail-${state}` });
          navigate('/instagram/connect', { replace: true });
        });
    }
  }, [searchParams, config.redirectUri, navigate, queryClient, setSearchParams]);

  const connectMutation = useMutation({
    mutationFn: (method) =>
      instagramApi.getConnectUrl({
        method,
        frontendOrigin: window.location.origin,
      }),
    onSuccess: (res) => {
      const authUrl = res?.data?.authUrl;
      if (authUrl) {
        window.location.href = authUrl;
      } else {
        playFailureSound();
        message.error('Could not generate Meta OAuth URL.');
      }
    },
    onError: (err) => {
      playFailureSound();
      message.error(
        err?.response?.data?.message || 'Failed to initiate Instagram connection.'
      );
    },
  });

  const refreshMutation = useMutation({
    mutationFn: (id) => instagramApi.refreshAccount(id),
    onSuccess: (res) => {
      playSuccessSound();
      message.success(res?.message || 'Account refreshed successfully.');
      refetchAccounts();
    },
    onError: (err) => {
      playFailureSound();
      message.error(err?.response?.data?.message || 'Failed to refresh account.');
    },
  });

  const defaultMutation = useMutation({
    mutationFn: (id) => instagramApi.setDefaultAccount(id),
    onSuccess: (res) => {
      playSuccessSound();
      message.success(res?.message || 'Default account updated.');
      refetchAccounts();
    },
    onError: (err) => {
      playFailureSound();
      message.error(err?.response?.data?.message || 'Failed to set default account.');
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (id) => instagramApi.disconnectAccount(id),
    onSuccess: (res) => {
      playSuccessSound();
      message.success(res?.message || 'Account disconnected.');
      queryClient.invalidateQueries({ queryKey: ['instagram-accounts'] });
    },
    onError: (err) => {
      playFailureSound();
      message.error(err?.response?.data?.message || 'Failed to disconnect account.');
    },
  });

  return (
    <div className="space-y-6">
      {/* <PageHeader
        title="Connect Instagram"
        subtitle="Connect your Instagram Business or Creator accounts to automate replies, messages, and publishing."
        icon={Link2}
        extra={
          <Button
            icon={<RefreshCw size={14} />}
            onClick={() => refetchAccounts()}
          >
            Reload Accounts
          </Button>
        }
      /> */}
      <PageHeader
  title="Connect Instagram"
  subtitle="Connect your Instagram Business or Creator accounts to automate replies, messages, and publishing."
  icon={InstagramBrandIcon}
  extra={
    <Button
      icon={<RefreshCw size={14} />}
      onClick={() => refetchAccounts()}
    >
      Reload Accounts
    </Button>
  }
/>

      {/* <InstagramSubNav /> */}

      {callbackStatus && (
        <Alert
          type={callbackStatus.type}
          showIcon
          closable
          onClose={() => setCallbackStatus(null)}
          message={callbackStatus.title}
          description={callbackStatus.description}
        />
      )}

      {!canManageAccounts && !loadingAccounts && (
        <Alert
          type="info"
          showIcon
          message="Read-Only Access"
          description="Only Managing Directors, Owners, Directors, or Administrators can connect or disconnect Instagram accounts."
        />
      )}

      {/* Connection Setup Card */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[#262626] m-0">
                Connect Instagram Account
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 size={12} />
                <span>{connectedAccountsCount} Connected &bull; Unlimited Accounts</span>
              </span>
              <Tooltip
                title="Need help? Click to view step-by-step Instagram & Facebook Page setup instructions."
                placement="top"
              >
                <button
                  type="button"
                  onClick={() => setGuideOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                    guideOpen
                      ? 'bg-[#0F172A] text-[#DEC07A] border-[#0F172A]'
                      : 'bg-[#FCF8EF] text-[#8C671D] border-[#DEC07A]/60 hover:border-[#B88A2E]'
                  }`}
                >
                  <HelpCircle size={13} />
                  <span>How to Connect</span>
                  <ChevronDown
                    size={12}
                    className={`transition-transform duration-200 ${guideOpen ? 'rotate-180' : ''}`}
                  />
                </button>
              </Tooltip>
              <Tooltip
                title="Already have one account connected? See the quick steps to add a 2nd or multiple Instagram accounts."
                placement="top"
              >
                <button
                  type="button"
                  onClick={() => setMultiGuideOpen(true)}
className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                    guideOpen
                      ? 'bg-[#0F172A] text-[#DEC07A] border-[#0F172A]'
                      : 'bg-[#FCF8EF] text-[#8C671D] border-[#DEC07A]/60 hover:border-[#B88A2E]'
                  }`}                >
                  <Users size={13} />
                  <span>How to Connect Multiple Instagram Accounts</span>
                </button>
              </Tooltip>
            </div>
            <p className="text-xs text-[#737373] m-0">
              Connect <strong>unlimited</strong> Instagram Business or Creator accounts to manage DMs, comments, stories, and posts in one place.
            </p>
          </div>
          <Tooltip
            title="Redirects securely to Meta to authorize your selected Instagram account. You choose which permissions to grant."
            placement="top"
          >
            <Button
              type="primary"
              size="large"
              icon={<InstagramBrandIcon size={24} />}
              loading={connectMutation.isPending}
              disabled={!canManageAccounts || loadingConfig}
              onClick={() => connectMutation.mutate(activeMethod)}
              style={{
                background:
                  'linear-gradient(45deg, #F09433 0%, #E6683C 25%, #DC2743 50%, #CC2366 75%, #BC1888 100%)',
              }}
              className="
                !h-12 !rounded-xl !border-0
                !px-6 !font-extrabold !text-white
                !shadow-[0_6px_22px_rgba(220,39,67,0.35)]
                transition-all duration-300
                hover:!brightness-110
                hover:!shadow-[0_8px_28px_rgba(220,39,67,0.45)]
                active:!scale-[0.98]
                disabled:!opacity-50
              "
            >
              <span className="font-extrabold tracking-wide">
                Connect Instagram
              </span>
            </Button>
          </Tooltip>
        </div>

        {/* Guided Step-by-Step Instagram Connection Onboarding Hint */}
        {guideOpen && (
          <div className="rounded-xl border border-[#DEC07A]/60 bg-[#FCF8EF]/80 p-4 space-y-3 transition-all">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#0F172A] text-[#DEC07A] flex items-center justify-center text-xs font-extrabold">
                  4
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#182230]">
                  Quick 4-Step Guide to Connect Instagram
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#8C671D] hidden sm:inline">
                Takes less than 2 minutes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="rounded-lg bg-white border border-[#E8E2D5] p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B88A2E]">
                    Step 1
                  </span>
                  <Tooltip title="Personal Instagram profiles cannot be connected via Meta API. Switching takes 10 seconds inside the Instagram app.">
                    <Info size={13} className="text-[#8C671D] cursor-help" />
                  </Tooltip>
                </div>
                <p className="text-xs font-bold text-[#262626] m-0">
                  Use a Professional Account
                </p>
                <p className="text-[11px] text-[#667085] m-0 leading-snug">
                  In Instagram Settings &gt; Account type, switch to a <strong>Business</strong> or <strong>Creator</strong> account.
                </p>
              </div>

              <div className="rounded-lg bg-white border border-[#E8E2D5] p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B88A2E]">
                    Step 2
                  </span>
                  <Tooltip title="Linking your Facebook Page unlocks full DM, comment, story reply, and insight permissions.">
                    <Info size={13} className="text-[#8C671D] cursor-help" />
                  </Tooltip>
                </div>
                <p className="text-xs font-bold text-[#262626] m-0">
                  Link Your Facebook Page
                </p>
                <p className="text-[11px] text-[#667085] m-0 leading-snug">
                  Connect your Instagram account to the Facebook Page you admin via Meta Account Center.
                </p>
              </div>

              <div className="rounded-lg bg-white border border-[#E8E2D5] p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B88A2E]">
                    Step 3
                  </span>
                  <Tooltip title="Facebook Login for Business is recommended for agencies and teams managing connected Pages.">
                    <Info size={13} className="text-[#8C671D] cursor-help" />
                  </Tooltip>
                </div>
                <p className="text-xs font-bold text-[#262626] m-0">
                  Pick Login Option Below
                </p>
                <p className="text-[11px] text-[#667085] m-0 leading-snug">
                  Select <strong>Facebook Login for Business</strong> (recommended) or <strong>Instagram Login (Direct)</strong>.
                </p>
              </div>

              <div className="rounded-lg bg-white border border-[#E8E2D5] p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B88A2E]">
                    Step 4
                  </span>
                  <Tooltip title="Keep all message, comment, and content permission toggles ON during Meta's approval screen.">
                    <Info size={13} className="text-[#8C671D] cursor-help" />
                  </Tooltip>
                </div>
                <p className="text-xs font-bold text-[#262626] m-0">
                  Grant All Permissions
                </p>
                <p className="text-[11px] text-[#667085] m-0 leading-snug">
                  Click <strong>Connect Instagram</strong>, approve all requested permissions in Meta, and you are live.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-[#F5EBD3] space-y-2.5">
         
          <Radio.Group
            value={activeMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="w-full grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Left: Instagram Login */}
            <div
              onClick={() => {
                if (config.instagramLoginConfigured) {
                  setSelectedMethod('INSTAGRAM_LOGIN');
                }
              }}
              className={`rounded-xl border p-4 transition-all ${
                !config.instagramLoginConfigured
                  ? 'opacity-60 cursor-not-allowed bg-[#F8F8F6] border-[#E8E2D5]'
                  : activeMethod === 'INSTAGRAM_LOGIN'
                  ? 'cursor-pointer border-[#B88A2E] bg-[#FCF8EF] shadow-sm'
                  : 'cursor-pointer border-[#E8E2D5] bg-white hover:border-[#CCA34A]'
              }`}
            >
              <Radio
                value="INSTAGRAM_LOGIN"
                disabled={!config.instagramLoginConfigured}
                className="w-full"
              >
                <div className="flex items-center gap-2">
                  <InstagramBrandIcon size={24} />
                  <span className="text-xs font-bold text-[#262626]">
                    Instagram Login (Direct)
                  </span>
                  <Tooltip title="Best if you manage a standalone Instagram Professional account without needing a linked Facebook Page.">
                    <Info size={13} className="text-[#8C671D] cursor-help" />
                  </Tooltip>
                </div>
                <p className="text-[11px] text-[#737373] m-0 mt-1">
                  Sign in directly with your Instagram Business or Creator account for DM, comment, and publishing automations
                </p>
              </Radio>
            </div>

            {/* Right: Facebook Login */}
            <div
              onClick={() => {
                if (config.facebookLoginConfigured) {
                  setSelectedMethod('FACEBOOK_LOGIN');
                }
              }}
              className={`rounded-xl border p-4 transition-all ${
                !config.facebookLoginConfigured
                  ? 'opacity-60 cursor-not-allowed bg-[#F8F8F6] border-[#E8E2D5]'
                  : activeMethod === 'FACEBOOK_LOGIN'
                  ? 'cursor-pointer border-[#B88A2E] bg-[#FCF8EF] shadow-sm'
                  : 'cursor-pointer border-[#E8E2D5] bg-white hover:border-[#CCA34A]'
              }`}
            >
              <Radio
                value="FACEBOOK_LOGIN"
                disabled={!config.facebookLoginConfigured}
                className="w-full"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <FacebookBrandIcon size={24} />
                  <span className="text-xs font-bold text-[#262626]">
                    Facebook Login for Business
                  </span>
                  {config.recommendedMethod === 'FACEBOOK_LOGIN' && (
                    <Tag color="gold" className="m-0 text-[10px]">
                      Recommended
                    </Tag>
                  )}
                  <Tooltip title="Recommended for full Meta Business integration: connects your Facebook Page + linked Instagram Business account in one authorization.">
                    <Info size={13} className="text-[#8C671D] cursor-help" />
                  </Tooltip>
                </div>
                <p className="text-[11px] text-[#737373] m-0 mt-1">
                  Connect your Instagram Business account through its linked Facebook Page for DMs, comments, stories, and publishing.
                </p>
              </Radio>
            </div>
          </Radio.Group>
        </div>
      </div>

      {/* Connected Accounts List */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle">
        <h3 className="text-base font-bold text-[#262626] m-0 mb-4">
          Linked Instagram Accounts ({accounts.length})
        </h3>

        {loadingAccounts ? (
          <Skeleton active paragraph={{ rows: 4 }} />
        ) : accounts.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No Instagram accounts connected yet."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accounts.map((acc) => {
              const isConnected = acc.status === 'CONNECTED';
              const missingPerms = acc.missingPermissions || [];

              return (
                <div
                  key={acc._id}
                  className={`rounded-xl border p-4 space-y-4 transition-all ${
                    isConnected
                      ? 'border-[#E8E2D5] bg-white'
                      : 'border-rose-200 bg-rose-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        size={48}
                        src={acc.profilePictureUrl}
                        className="bg-[#0F172A] text-[#DEC07A] font-bold flex-shrink-0"
                      >
                        {acc.username?.charAt(0)?.toUpperCase() || 'I'}
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#262626] truncate">
                            @{acc.username}
                          </span>
                          {acc.isDefault && (
                            <Tag color="gold" className="m-0 text-[10px] font-bold">
                              DEFAULT
                            </Tag>
                          )}
                        </div>
                        <p className="text-xs text-[#737373] m-0 truncate">
                          {acc.name || acc.accountType || 'Instagram Account'} •{' '}
                          {acc.accountType || 'BUSINESS'}
                        </p>
                      </div>
                    </div>

                    <Tag
                      color={isConnected ? 'success' : 'error'}
                      className="m-0 font-bold text-[11px]"
                    >
                      {acc.status}
                    </Tag>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#F8F8F6] rounded-lg p-3 border border-[#E8E2D5]">
                    <div>
                      <span className="text-[#737373] block text-[11px]">Connected Date</span>
                      <span className="font-semibold text-[#262626]">
                        {acc.connectedAt
                          ? dayjs(acc.connectedAt).format('DD MMM YYYY')
                          : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#737373] block text-[11px]">Last Sync</span>
                      <span className="font-semibold text-[#262626]">
                        {acc.lastSyncedAt
                          ? dayjs(acc.lastSyncedAt).format('DD MMM, HH:mm')
                          : 'Never'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#737373] block text-[11px]">Permissions</span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        {acc.permissionsStatus === 'GRANTED' ? (
                          <span className="text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 size={12} /> Granted
                          </span>
                        ) : (
                          <span className="text-amber-700 flex items-center gap-1">
                            <AlertTriangle size={12} /> {acc.permissionsStatus || 'PARTIAL'}
                          </span>
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#737373] block text-[11px]">Webhook Status</span>
                      <span className="font-semibold text-[#262626]">
                        {acc.webhookSubscriptionStatus || (acc.webhookSubscribed ? 'SUBSCRIBED' : 'NOT_SUBSCRIBED')}
                      </span>
                    </div>
                  </div>

                  {missingPerms.length > 0 && (
                    <Alert
                      type="warning"
                      showIcon
                      className="text-xs"
                      message={`Missing permissions: ${missingPerms.join(', ')}`}
                    />
                  )}

                  {acc.lastErrorMessage && (
                    <Alert
                      type="error"
                      showIcon
                      className="text-xs"
                      message={acc.lastErrorMessage}
                    />
                  )}

                  {/* Actions */}
                  {canManageAccounts && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#F5EBD3]">
                      <Button
                        size="small"
                        icon={<RefreshCw size={13} />}
                        loading={refreshMutation.isPending}
                        onClick={() => refreshMutation.mutate(acc._id)}
                      >
                        Refresh Connection
                      </Button>

                      {!acc.isDefault && isConnected && (
                        <Button
                          size="small"
                          icon={<Star size={13} />}
                          loading={defaultMutation.isPending}
                          onClick={() => defaultMutation.mutate(acc._id)}
                        >
                          Set Default
                        </Button>
                      )}

                      <Button
                        size="small"
                        icon={<ExternalLink size={13} />}
                        onClick={() =>
                          connectMutation.mutate(
                            acc.integrationMethod || activeMethod
                          )
                        }
                      >
                        Reconnect
                      </Button>

                      {isConnected && (
                        <Popconfirm
                          title="Disconnect Instagram account?"
                          description="Automations for this account will pause until reconnected."
                          onConfirm={() => disconnectMutation.mutate(acc._id)}
                          okText="Disconnect"
                          okButtonProps={{ danger: true }}
                        >
                          <Button
                            size="small"
                            danger
                            icon={<Unlink size={13} />}
                            loading={disconnectMutation.isPending}
                          >
                            Disconnect
                          </Button>
                        </Popconfirm>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Modal
        open={multiGuideOpen}
        onCancel={() => setMultiGuideOpen(false)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setMultiGuideOpen(false)}
          >
            Got it
          </Button>,
        ]}
        title={
          <div className="flex items-center gap-2 text-[#182230]">
            <div className="w-7 h-7 rounded-lg bg-[#0F172A] flex items-center justify-center shrink-0">
              <Users size={14} className="text-[#DEC07A]" />
            </div>
            <span className="text-sm font-extrabold">
              How to Connect Multiple Instagram Accounts
            </span>
          </div>
        }
        width={560}
      >
        <div className="space-y-4 pt-2 text-xs text-[#334155]">
          <p className="m-0 text-[#64748B]">
            Your workspace supports <strong>unlimited</strong> Instagram Business / Creator accounts (currently <strong>{connectedAccountsCount} connected</strong>). Existing accounts stay safe when you add a new one.
          </p>

          <div className="rounded-xl border border-[#DEC07A]/60 bg-[#FCF8EF]/80 p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <InstagramBrandIcon size={16} />
              <span className="font-extrabold text-[#182230]">
                Using Instagram Login (Direct)
              </span>
            </div>
            <ol className="m-0 pl-4 space-y-1.5 text-[#334155]">
              <li>
                Open{' '}
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#8C671D] underline"
                >
                  instagram.com
                </a>{' '}
                in a new tab and <strong>Log out</strong> of the current account (or switch accounts).
              </li>
              <li>
                Sign in with your <strong>2nd Instagram Business / Creator</strong> account.
              </li>
              <li>
                Return here and click <strong>Connect Instagram</strong> → review the new username → click <strong>Allow</strong>.
              </li>
            </ol>
            <p className="m-0 pt-1 text-[11px] text-[#64748B]">
              <strong>Tip:</strong> You can also open this page in an <strong>Incognito / Private Window</strong> to connect the next account without logging out.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <FacebookBrandIcon size={16} />
              <span className="font-extrabold text-[#182230]">
                Using Facebook Login for Business
              </span>
            </div>
            <ol className="m-0 pl-4 space-y-1.5 text-[#334155]">
              <li>
                Click <strong>Connect Instagram</strong>.
              </li>
              <li>
                In the Meta popup, click <strong>Edit previous settings / Edit settings</strong>.
              </li>
              <li>
                Tick <strong>all</strong> Facebook Pages / Instagram accounts you want connected → click <strong>Save</strong> → <strong>Continue</strong>.
              </li>
            </ol>
          </div>

          <div className="rounded-lg bg-[#0F172A] px-3.5 py-2.5 text-[11px] text-[#E2E8F0] flex items-start gap-2">
            <CheckCircle2 size={14} className="text-[#DEC07A] shrink-0 mt-0.5" />
            <span>
              Once linked, both accounts appear under <strong>Linked Instagram Accounts</strong>. Use the <strong>Account Selector</strong> dropdown on Automations, Inbox, and Posts &amp; Reels to manage each account separately.
            </span>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ConnectInstagramPage;
