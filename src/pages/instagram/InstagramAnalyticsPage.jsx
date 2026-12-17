import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, DatePicker, Empty, Select, Skeleton, Tag } from 'antd';
import {
  BarChart2,
  MessageSquare,
  Send,
  MessageCircle,
  Users2,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { AccountSelector } from '../../components/instagram/AccountSelector';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import { InstagramBarChart } from '../../components/instagram/InstagramBarChart';
import instagramApi from '../../services/instagramApi';

const { RangePicker } = DatePicker;

export const InstagramAnalyticsPage = () => {
  const [accountId, setAccountId] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateRange, setDateRange] = useState([
    dayjs().subtract(29, 'day'),
    dayjs(),
  ]);

  const startDate = dateRange?.[0] ? dateRange[0].startOf('day').toISOString() : undefined;
  const endDate = dateRange?.[1] ? dateRange[1].endOf('day').toISOString() : undefined;

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['instagram-analytics', accountId, typeFilter, startDate, endDate],
    queryFn: () =>
      instagramApi.getAnalytics({
        ...(accountId ? { accountId } : {}),
        ...(typeFilter ? { type: typeFilter } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      }),
  });

  const analytics = data?.data || {};
  const summary = analytics.summary || {};
  const topAutomations = analytics.topPerformingAutomations || [];
  const keywords = analytics.mostUsedKeywords || [];
  const bestPosts = analytics.bestPerformingPosts || [];
  const bestReels = analytics.bestPerformingReels || [];
  const dailyMessages = analytics.dailyMessageActivity || [];
  const executionTrends = analytics.automationExecutionTrends || [];
  const leadTrends = analytics.leadGenerationTrends || [];
  const dmVsComment = analytics.dmVsCommentPerformance || [];
  const successVsFailure = analytics.successVsFailure || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instagram Analytics"
        subtitle="Real-time performance metrics across DM, Comment, Story automations, and CRM lead conversion."
        icon={BarChart2}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <AccountSelector value={accountId} onChange={setAccountId} />
            <Select
              value={typeFilter}
              onChange={setTypeFilter}
              className="w-36"
              options={[
                { value: '', label: 'All Types' },
                { value: 'DM', label: 'DM' },
                { value: 'COMMENT', label: 'Comment' },
                { value: 'STORY', label: 'Story' },
              ]}
            />
            <RangePicker value={dateRange} onChange={setDateRange} allowClear />
            <Button
              icon={<RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />}
              onClick={() => refetch()}
            >
              Refresh
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Failed to load analytics"
          description={error?.response?.data?.message || error?.message}
        />
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          title="Incoming Messages"
          value={summary.incomingMessages ?? 0}
          icon={MessageSquare}
          loading={isLoading}
        />
        <StatCard
          title="Automated Replies"
          value={summary.automatedReplies ?? 0}
          icon={Send}
          loading={isLoading}
        />
        <StatCard
          title="Comment Triggers"
          value={summary.commentTriggers ?? 0}
          icon={MessageCircle}
          loading={isLoading}
        />
        <StatCard
          title="DM Responses"
          value={summary.dmResponses ?? 0}
          icon={Send}
          loading={isLoading}
        />
        <StatCard
          title="Leads Generated"
          value={summary.leadsGenerated ?? 0}
          icon={Users2}
          loading={isLoading}
        />
        <StatCard
          title="Lead Conversion"
          value={summary.leadConversionRate ?? 0}
          suffix="%"
          icon={TrendingUp}
          loading={isLoading}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#262626] m-0 mb-3">
            Daily Message Activity
          </h3>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : (
            <InstagramBarChart
              data={dailyMessages}
              series={[
                { key: 'inbound', label: 'Inbound', color: '#0F172A' },
                { key: 'outbound', label: 'Outbound', color: '#B88A2E' },
              ]}
            />
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#262626] m-0 mb-3">
            Automation Execution Trends
          </h3>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : (
            <InstagramBarChart
              data={executionTrends}
              series={[
                { key: 'sent', label: 'Sent', color: '#10B981' },
                { key: 'failed', label: 'Failed', color: '#EF4444' },
              ]}
            />
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#262626] m-0 mb-3">
            Lead Generation Trend
          </h3>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : (
            <InstagramBarChart
              data={leadTrends}
              series={[{ key: 'leads', label: 'Leads', color: '#B88A2E' }]}
            />
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#262626] m-0 mb-3">
            DM vs Comment vs Story Performance
          </h3>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : dmVsComment.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No execution data" />
          ) : (
            <div className="space-y-3">
              {dmVsComment.map((row) => (
                <div
                  key={row.type}
                  className="p-3 rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] flex items-center justify-between text-xs"
                >
                  <Tag color="gold" className="font-bold m-0">
                    {row.type}
                  </Tag>
                  <div className="flex items-center gap-3">
                    <span>Sent: <strong>{row.sent ?? 0}</strong></span>
                    <span className="text-rose-600">Failed: <strong>{row.failed ?? 0}</strong></span>
                    <span>Total: <strong>{row.total ?? 0}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#262626] m-0 mb-3">
            Success vs Failure Breakdown
          </h3>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="font-semibold text-emerald-800">Sent</span>
                <strong className="text-emerald-900">{successVsFailure.sent ?? 0}</strong>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-rose-50 border border-rose-200">
                <span className="font-semibold text-rose-800">Failed</span>
                <strong className="text-rose-900">{successVsFailure.failed ?? 0}</strong>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-semibold text-slate-700">Skipped</span>
                <strong>{successVsFailure.skipped ?? 0}</strong>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                <span className="font-semibold text-amber-800">Pending</span>
                <strong>{successVsFailure.pending ?? 0}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tables: Top Automations, Keywords, Best Posts & Reels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle space-y-3">
          <h3 className="text-sm font-bold text-[#262626] m-0">
            Top Performing Automations
          </h3>
          {topAutomations.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data yet" />
          ) : (
            <div className="space-y-2">
              {topAutomations.map((a) => (
                <div
                  key={a._id}
                  className="p-2.5 rounded-lg border border-[#E8E2D5] flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-[#262626]">{a.name}</span>
                    <Tag color="gold" className="ml-2 text-[10px]">{a.type}</Tag>
                  </div>
                  <span className="text-[#525252]">
                    Sent: <strong>{a.stats?.sentCount ?? 0}</strong> • Leads:{' '}
                    <strong className="text-emerald-700">{a.stats?.leadsGeneratedCount ?? 0}</strong>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle space-y-3">
          <h3 className="text-sm font-bold text-[#262626] m-0">
            Most Used Trigger Keywords
          </h3>
          {keywords.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No keyword matches recorded yet" />
          ) : (
            <div className="flex flex-wrap gap-2">
              {keywords.map((kw, i) => (
                <Tag key={i} color="gold" className="px-3 py-1 text-xs font-semibold">
                  {kw.keyword} ({kw.count})
                </Tag>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle space-y-3">
          <h3 className="text-sm font-bold text-[#262626] m-0">Best Performing Posts</h3>
          {bestPosts.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No published posts yet" />
          ) : (
            <div className="space-y-2">
              {bestPosts.map((p) => (
                <div
                  key={p._id}
                  className="p-2.5 rounded-lg border border-[#E8E2D5] flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate font-medium">{p.caption || 'Post'}</span>
                  <span className="shrink-0 text-[#737373]">
                    {p.likesCount ?? 0} likes • {p.commentsCount ?? 0} comments
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle space-y-3">
          <h3 className="text-sm font-bold text-[#262626] m-0">Best Performing Reels</h3>
          {bestReels.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No published reels yet" />
          ) : (
            <div className="space-y-2">
              {bestReels.map((r) => (
                <div
                  key={r._id}
                  className="p-2.5 rounded-lg border border-[#E8E2D5] flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate font-medium">{r.caption || 'Reel'}</span>
                  <span className="shrink-0 text-[#737373]">
                    {r.likesCount ?? 0} likes • {r.commentsCount ?? 0} comments
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InstagramAnalyticsPage;
