import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Progress, Table, Tag, Select, DatePicker, Tooltip } from 'antd';
import {
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Clock,
  LogIn,
  LogOut,
  TrendingUp,
  Award,
  Users2,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { SiteVisitSubNav } from '../../components/gps/SiteVisitSubNav';
import { GpsVerificationBadge } from '../../components/gps/GpsVerificationBadge';
import api from '../../services/api';

const { RangePicker } = DatePicker;

export const GpsLocationOverviewPage = () => {
  const [trendMode, setTrendMode] = useState('daily'); // daily | weekly | monthly
  const [dateRange, setDateRange] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: [
      'gps-overview',
      dateRange?.[0]?.toISOString() || '',
      dateRange?.[1]?.toISOString() || '',
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange?.[0] && dateRange?.[1]) {
        params.append('startDate', dateRange[0].toISOString());
        params.append('endDate', dateRange[1].toISOString());
      }
      const res = await api.get(`/site-visits/gps/overview?${params.toString()}`);
      return res.data.data;
    },
  });

  const overview = data?.overview || {};
  const compliance = data?.complianceScore || {};
  const trends = data?.trends?.[trendMode] || [];
  const verificationBreakdown = data?.verificationBreakdown || [];
  const employeeRanking = data?.employeeRanking || [];
  const teamPerformance = data?.teamPerformance || [];
  const insights = data?.businessInsights || {};

  const maxTrendVal = Math.max(1, ...trends.map((t) => t.total || 0));

  const employeeColumns = [
    {
      title: 'Rank',
      key: 'rank',
      width: 65,
      render: (_, __, idx) => (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] font-extrabold text-xs">
          #{idx + 1}
        </span>
      ),
    },
    {
      title: 'Employee',
      key: 'name',
      render: (_, r) => (
        <div>
          <span className="font-bold text-[#182230] block">{r.name}</span>
          <span className="text-[11px] text-[#667085]">
            {r.zone} • {r.team}
          </span>
        </div>
      ),
    },
    {
      title: 'Completed',
      key: 'completed',
      render: (_, r) => (
        <span className="font-bold text-emerald-700">
          {r.completedVisits} / {r.totalVisits} ({r.completionRate}%)
        </span>
      ),
    },
    {
      title: 'GPS Verified',
      dataIndex: 'gpsVerifiedVisits',
      key: 'gpsVerifiedVisits',
      render: (val) => <span className="font-bold text-[#8C671D]">{val}</span>,
    },
    {
      title: 'Outside Geofence',
      dataIndex: 'outsideGeofenceCount',
      key: 'outsideGeofenceCount',
      render: (val) => (
        <span className={`font-semibold ${val > 0 ? 'text-orange-600' : 'text-gray-500'}`}>{val}</span>
      ),
    },
    {
      title: 'Positive Outcomes',
      dataIndex: 'positiveOutcomes',
      key: 'positiveOutcomes',
      render: (val) => <span className="font-semibold text-indigo-700">{val}</span>,
    },
    {
      title: 'Missed',
      dataIndex: 'missedVisits',
      key: 'missedVisits',
      render: (val) => (
        <span className={`font-bold ${val > 0 ? 'text-rose-600' : 'text-gray-400'}`}>{val}</span>
      ),
    },
    {
      title: 'Avg Duration',
      dataIndex: 'avgDurationMinutes',
      key: 'avgDurationMinutes',
      render: (m) => <span className="text-xs text-[#475569]">{m ? `${m}m` : '—'}</span>,
    },
  ];

  const teamColumns = [
    {
      title: 'Team / Zone',
      key: 'team',
      render: (_, r) => (
        <div>
          <span className="font-bold text-[#182230] block">{r.team}</span>
          <span className="text-[11px] text-[#667085]">{r.zone}</span>
        </div>
      ),
    },
    { title: 'Total Visits', dataIndex: 'totalVisits', key: 'totalVisits' },
    { title: 'Completed', dataIndex: 'completedVisits', key: 'completedVisits' },
    { title: 'GPS Verified', dataIndex: 'gpsVerifiedVisits', key: 'gpsVerifiedVisits' },
    {
      title: 'Completion %',
      dataIndex: 'completionRate',
      key: 'completionRate',
      render: (pct) => <Progress percent={pct} size="small" strokeColor="#B88A2E" />,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="GPS Location Overview & Field Analytics"
        subtitle="Real-time operational compliance, geofence verification trends, and field team accountability."
        extra={
          <RangePicker
            onChange={setDateRange}
            className="h-9"
            placeholder={['Start Date', 'End Date']}
          />
        }
      />

      <SiteVisitSubNav />

      {/* 8 Real-Backend Overview KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total GPS Visits"
          value={overview.totalGpsVisits || 0}
          icon={MapPin}
          description={`${overview.checkedInVisits || 0} active checked-in • ${overview.checkedOutVisits || 0} checked-out`}
          loading={isLoading}
        />
        <StatCard
          title="Today's Check-Ins / Outs"
          value={`${overview.todayCheckIns || 0} / ${overview.todayCheckOuts || 0}`}
          icon={LogIn}
          description="Explicit GPS captures recorded today"
          loading={isLoading}
        />
        <StatCard
          title="GPS Verified Check-Ins"
          value={overview.gpsVerified || 0}
          icon={CheckCircle2}
          description={`${compliance.gpsVerificationRate || 0}% of captured GPS visits`}
          loading={isLoading}
        />
        <StatCard
          title="Outside Property / Pending"
          value={`${overview.outsideProperty || 0} / ${overview.pendingGpsRecords || 0}`}
          icon={AlertTriangle}
          description={`${overview.poorAccuracy || 0} poor accuracy • ${overview.manuallyOverridden || 0} overridden`}
          alert={(overview.outsideProperty || 0) > 0}
          loading={isLoading}
        />
      </div>

      {/* Compliance Score + Business Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#182230] m-0 flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#B88A2E]" /> Visit Compliance Score
            </h3>
            <Tooltip title={compliance.formulaDescription}>
              <HelpCircle size={15} className="text-gray-400 cursor-pointer" />
            </Tooltip>
          </div>

          <div className="flex items-center gap-5">
            <Progress
              type="circle"
              percent={compliance.compliancePercentage || 0}
              size={92}
              strokeColor="#B88A2E"
              format={(p) => <span className="font-extrabold text-[#182230] text-lg">{p}%</span>}
            />
            <div className="space-y-1 text-xs flex-1">
              <div className="flex justify-between">
                <span className="text-[#667085]">Scheduled Visits</span>
                <strong className="text-[#182230]">{compliance.scheduledVisits || 0}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Completed Visits</span>
                <strong className="text-emerald-700">{compliance.completedVisits || 0}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">GPS Verified</span>
                <strong className="text-[#8C671D]">{compliance.gpsVerifiedVisits || 0}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Missed / Cancelled</span>
                <strong className="text-rose-600">
                  {compliance.missedVisits || 0} / {compliance.cancelledVisits || 0}
                </strong>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#667085] m-0 bg-[#FCF8EF] border border-[#F5EBD3] rounded-lg p-2.5">
            {compliance.formulaDescription ||
              'Compliance excludes cancelled visits from the scheduled denominator.'}
          </p>
        </div>

        {/* Trends Chart Card (Daily / Weekly / Monthly) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8E2D5] shadow-card p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-extrabold text-[#182230] m-0 flex items-center gap-2">
              <TrendingUp size={17} className="text-[#B88A2E]" /> Site Visit &amp; GPS Verification Trends
            </h3>
            <Select
              size="small"
              value={trendMode}
              onChange={setTrendMode}
              className="w-36"
            >
              <Select.Option value="daily">Daily (14 Days)</Select.Option>
              <Select.Option value="weekly">Weekly (8 Weeks)</Select.Option>
              <Select.Option value="monthly">Monthly (6 Months)</Select.Option>
            </Select>
          </div>

          <div className="flex-1 flex items-end gap-2 min-h-[180px] pt-4 pb-2 border-b border-[#F5EBD3] overflow-x-auto">
            {trends.map((t) => {
              const totalH = Math.round(((t.total || 0) / maxTrendVal) * 140);
              const verH = Math.round(((t.verified || 0) / maxTrendVal) * 140);
              return (
                <Tooltip
                  key={t.label}
                  title={`${t.label}: ${t.total} total • ${t.completed} completed • ${t.verified} GPS verified • ${t.outside} outside`}
                >
                  <div className="flex-1 min-w-[36px] flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-[#182230]">{t.total}</span>
                    <div className="w-full max-w-[28px] h-[140px] bg-[#F8F8F6] rounded-t-md flex items-end justify-center relative overflow-hidden border border-[#E8E2D5]/60">
                      <div
                        style={{ height: `${totalH}px` }}
                        className="w-full bg-[#DEC07A]/60 transition-all duration-300 relative flex items-end"
                      >
                        <div
                          style={{ height: `${verH}px` }}
                          className="w-full bg-[#10B981] transition-all duration-300"
                        />
                      </div>
                    </div>
                    <span className="text-[10px] text-[#667085] font-semibold truncate max-w-[54px]">
                      {t.label}
                    </span>
                  </div>
                </Tooltip>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#667085]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-[#DEC07A]" /> Scheduled / Total
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-[#10B981]" /> GPS Verified
              </span>
            </div>
            <div className="flex items-center gap-3 font-semibold text-[#182230]">
              <span>Follow-ups Pending: {insights.followUpsPending || 0}</span>
              <span>Positive Outcomes: {insights.positiveOutcomes || 0}</span>
              <span>Outside Rate: {insights.outsideGeofenceRate || 0}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Breakdown & Team Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-card p-5">
          <h3 className="text-sm font-extrabold text-[#182230] m-0 mb-3">
            GPS Verification Breakdown
          </h3>
          <div className="space-y-2.5">
            {verificationBreakdown.map((item) => (
              <div key={item.status} className="flex items-center justify-between text-xs">
                <GpsVerificationBadge status={item.status} compact />
                <span className="font-extrabold text-[#182230]">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8E2D5] shadow-card p-5 overflow-hidden">
          <h3 className="text-sm font-extrabold text-[#182230] m-0 mb-3 flex items-center gap-2">
            <Users2 size={16} className="text-[#B88A2E]" /> Team &amp; Zone Performance
          </h3>
          <Table
            columns={teamColumns}
            dataSource={teamPerformance}
            rowKey="team"
            pagination={false}
            size="small"
            scroll={{ x: 520 }}
          />
        </div>
      </div>

      {/* Employee Performance Ranking */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-card p-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-extrabold text-[#182230] m-0 flex items-center gap-2">
            <Award size={17} className="text-[#B88A2E]" /> Employee Field Operations Ranking
          </h3>
          <Tag color="gold" className="m-0 text-[10px] font-semibold">
            Tracks operational execution &amp; follow-ups (GPS verification is not treated as proof of sales)
          </Tag>
        </div>
        <Table
          columns={employeeColumns}
          dataSource={employeeRanking}
          rowKey="employeeId"
          loading={isLoading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 780 }}
          className="enterprise-table"
        />
      </div>
    </div>
  );
};
