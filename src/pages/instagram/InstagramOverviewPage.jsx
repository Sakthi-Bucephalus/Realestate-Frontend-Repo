import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Button,
  DatePicker,
  Empty,
  Skeleton,
  Tag,
} from 'antd';
import {
  Zap,
  MessageSquare,
  Send,
  MessageCircle,
  Users2,
  Inbox,
  CheckCircle2,
  AlertTriangle,
  Plus,
  RefreshCw,
  ArrowRight,
  Link2,
} from 'lucide-react';
import { InstagramBrandIcon } from '../../components/common/BrandIcons';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusTag } from '../../components/common/StatusTag';
import { AccountSelector } from '../../components/instagram/AccountSelector';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import { InstagramBarChart } from '../../components/instagram/InstagramBarChart';
import instagramApi from '../../services/instagramApi';

const { RangePicker } = DatePicker;

export const InstagramOverviewPage = () => {
  const navigate = useNavigate();
  const [accountId, setAccountId] = useState('');
  const [dateRange, setDateRange] = useState([
    dayjs().subtract(13, 'day'),
    dayjs(),
  ]);

  const startDate = dateRange?.[0] ? dateRange[0].startOf('day').toISOString() : undefined;
  const endDate = dateRange?.[1] ? dateRange[1].endOf('day').toISOString() : undefined;

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['instagram-overview', accountId, startDate, endDate],
    queryFn: () =>
      instagramApi.getOverview({
        ...(accountId ? { accountId } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      }),
  });

  const overview = data?.data || {};
  const kpis = overview.kpis || {};
  const accounts = overview.accounts || [];
  const recentActivity = overview.recentActivity || [];
  const topAutomations = overview.topAutomations || [];
  const recentLeads = overview.recentLeads || [];
  const chartData = overview.messageActivityChart || [];
  const failedAlerts = overview.failedAutomationAlerts || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instagram Automation"
        subtitle="Monitor connected accounts, DM & comment automations, conversations, and CRM lead capture."
        icon={InstagramBrandIcon}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <AccountSelector value={accountId} onChange={setAccountId} />
            <RangePicker
              value={dateRange}
              onChange={(vals) => setDateRange(vals)}
              allowClear
              size="middle"
              className="w-full sm:w-auto"
            />
            <Button
              icon={<RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />}
              onClick={() => refetch()}
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              onClick={() => navigate('/instagram/dm-automations')}
            >
              Quick Create Automation
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Failed to load Instagram overview"
          description={error?.response?.data?.message || error?.message || 'Please try again.'}
          action={
            <Button size="small" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      )}

      {/* Failed Automation Alerts */}
      {failedAlerts.length > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<AlertTriangle size={16} />}
          message={`${failedAlerts.length} recent failed automation execution${failedAlerts.length > 1 ? 's' : ''}`}
          description={
            <div className="text-xs space-y-1 mt-1">
              {failedAlerts.slice(0, 3).map((item) => (
                <div key={item._id} className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{item.automationName || 'Automation'}</span>
                  <span className="text-[#737373]">(@{item.customerUsername || 'unknown'})</span>
                  <span className="text-rose-700">{item.errorDetails || 'Delivery failed'}</span>
                </div>
              ))}
            </div>
          }
          action={
            <Button size="small" onClick={() => navigate('/instagram/history?status=FAILED')}>
              View History
            </Button>
          }
        />
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Connected Accounts"
          value={kpis.connectedAccountsCount ?? 0}
          icon={Link2}
          loading={isLoading}
          onClick={() => navigate('/instagram/connect')}
          description="Active Instagram Business/Creator"
        />
        <StatCard
          title="Active Automations"
          value={kpis.activeAutomations ?? 0}
          icon={Zap}
          loading={isLoading}
          onClick={() => navigate('/instagram/dm-automations')}
          description="DM, Comment & Story rules"
        />
        <StatCard
          title="Messages Received"
          value={kpis.totalMessagesReceived ?? 0}
          icon={MessageSquare}
          loading={isLoading}
          description="Inbound customer DMs"
        />
        <StatCard
          title="Automated DMs Sent"
          value={kpis.automatedDmsSent ?? 0}
          icon={Send}
          loading={isLoading}
          description="Instant automated replies"
        />
        <StatCard
          title="Comments Processed"
          value={kpis.commentsProcessed ?? 0}
          icon={MessageCircle}
          loading={isLoading}
          onClick={() => navigate('/instagram/comment-automations')}
          description="Post & Reel triggers"
        />
        <StatCard
          title="Leads Generated"
          value={kpis.leadsGenerated ?? 0}
          icon={Users2}
          loading={isLoading}
          onClick={() => navigate('/leads')}
          description="Synced to CRM Leads"
        />
        <StatCard
          title="Pending Conversations"
          value={kpis.pendingConversations ?? 0}
          icon={Inbox}
          loading={isLoading}
          onClick={() => navigate('/instagram/inbox')}
          description="Open / unread threads"
        />
        <StatCard
          title="Automation Success Rate"
          value={kpis.automationSuccessRate ?? 0}
          suffix="%"
          icon={CheckCircle2}
          loading={isLoading}
          description="Successful vs total runs"
        />
      </div>

      {/* Middle Row: Message Activity Chart & Account Connection Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#262626] m-0">
                Message Activity Trend
              </h3>
              <p className="text-xs text-[#737373] m-0">
                Daily inbound customer messages vs outbound automated & manual replies
              </p>
            </div>
            <Button
              size="small"
              type="link"
              onClick={() => navigate('/instagram/analytics')}
            >
              Full Analytics <ArrowRight size={13} className="inline ml-1" />
            </Button>
          </div>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : (
            <InstagramBarChart data={chartData} height={210} />
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#262626] m-0">
                Account Connection Status
              </h3>
              <Button
                size="small"
                type="link"
                onClick={() => navigate('/instagram/connect')}
              >
                Manage
              </Button>
            </div>

            {isLoading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : accounts.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No Instagram accounts connected"
              >
                <Button
                  type="primary"
                  size="small"
                  onClick={() => navigate('/instagram/connect')}
                >
                  Connect Instagram
                </Button>
              </Empty>
            ) : (
              <div className="space-y-3">
                {accounts.map((acc) => (
                  <div
                    key={acc._id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#E8E2D5] bg-[#FCF8EF]/50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar
                        size={34}
                        src={acc.profilePictureUrl}
                        className="bg-[#0F172A] text-[#DEC07A] font-bold flex-shrink-0"
                      >
                        {acc.username?.charAt(0)?.toUpperCase() || 'I'}
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#262626] truncate m-0">
                          @{acc.username}
                        </p>
                        <p className="text-[11px] text-[#737373] truncate m-0">
                          {acc.accountType || 'BUSINESS'} •{' '}
                          {acc.lastSyncedAt
                            ? `Synced ${dayjs(acc.lastSyncedAt).fromNow?.() || dayjs(acc.lastSyncedAt).format('DD MMM HH:mm')}`
                            : 'Connected'}
                        </p>
                      </div>
                    </div>
                    <Tag
                      color={acc.status === 'CONNECTED' ? 'success' : 'error'}
                      className="m-0 text-[10px] font-bold"
                    >
                      {acc.status}
                    </Tag>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Performing Automations, Recent Activity, Recent Instagram Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Performing Automations */}
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#262626] m-0">
              Top Performing Automations
            </h3>
            <Button
              size="small"
              type="link"
              onClick={() => navigate('/instagram/dm-automations')}
            >
              View All
            </Button>
          </div>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : topAutomations.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No automations triggered yet"
            />
          ) : (
            <div className="space-y-2.5">
              {topAutomations.map((auto) => (
                <div
                  key={auto._id}
                  className="p-3 rounded-lg border border-[#E8E2D5] hover:border-[#CCA34A] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#262626] truncate">
                      {auto.name}
                    </span>
                    <Tag color="gold" className="m-0 text-[10px] font-bold">
                      {auto.type}
                    </Tag>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#737373]">
                    <span>Triggered: {auto.stats?.triggeredCount ?? 0}</span>
                    <span>Sent: {auto.stats?.sentCount ?? 0}</span>
                    <span className="text-emerald-700 font-semibold">
                      Leads: {auto.stats?.leadsGeneratedCount ?? 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Automation Activity */}
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#262626] m-0">
              Recent Automation Activity
            </h3>
            <Button
              size="small"
              type="link"
              onClick={() => navigate('/instagram/history')}
            >
              History
            </Button>
          </div>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : recentActivity.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No execution activity yet"
            />
          ) : (
            <div className="space-y-2.5">
              {recentActivity.slice(0, 6).map((act) => (
                <div
                  key={act._id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#F5EBD3] bg-[#F8F8F6]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#262626] truncate m-0">
                      {act.automationName || 'Automation'}
                    </p>
                    <p className="text-[11px] text-[#737373] truncate m-0">
                      @{act.customerUsername || 'user'} •{' '}
                      {dayjs(act.executedAt).format('DD MMM, HH:mm')}
                    </p>
                  </div>
                  <Tag
                    color={
                      act.messageStatus === 'SENT'
                        ? 'success'
                        : act.messageStatus === 'FAILED'
                        ? 'error'
                        : 'default'
                    }
                    className="m-0 text-[10px] font-bold"
                  >
                    {act.messageStatus}
                  </Tag>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Instagram Leads */}
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#262626] m-0">
              Recent Instagram Leads
            </h3>
            <Button
              size="small"
              type="link"
              onClick={() => navigate('/leads')}
            >
              CRM Leads
            </Button>
          </div>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : recentLeads.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No Instagram leads captured yet"
            />
          ) : (
            <div className="space-y-2.5">
              {recentLeads.map((lead) => (
                <div
                  key={lead._id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#E8E2D5]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#262626] truncate m-0">
                      {lead.name || `@${lead.instagramUsername || 'Lead'}`}
                    </p>
                    <p className="text-[11px] text-[#737373] truncate m-0">
                      {lead.phone || (lead.instagramUsername ? `@${lead.instagramUsername}` : lead.leadCode)}
                    </p>
                  </div>
                  <StatusTag status={lead.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InstagramOverviewPage;
