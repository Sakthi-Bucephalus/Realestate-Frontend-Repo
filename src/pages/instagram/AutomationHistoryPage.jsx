import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  DatePicker,
  Empty,
  Input,
  Modal,
  Select,
  Table,
  Tag,
} from 'antd';
import { History, Search, RefreshCw, Eye } from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { AccountSelector } from '../../components/instagram/AccountSelector';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import instagramApi from '../../services/instagramApi';

const { RangePicker } = DatePicker;

export const AutomationHistoryPage = () => {
  const [searchParams] = useSearchParams();
  const [accountId, setAccountId] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const startDate = dateRange?.[0] ? dateRange[0].startOf('day').toISOString() : undefined;
  const endDate = dateRange?.[1] ? dateRange[1].endOf('day').toISOString() : undefined;

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: [
      'instagram-history',
      accountId,
      typeFilter,
      statusFilter,
      search,
      startDate,
      endDate,
      page,
    ],
    queryFn: () =>
      instagramApi.getHistory({
        ...(accountId ? { accountId } : {}),
        ...(typeFilter ? { type: typeFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(search ? { search } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
        page,
        limit: 20,
      }),
  });

  const records = data?.data || [];
  const pagination = data?.pagination || { total: 0, page: 1, limit: 20 };

  const columns = [
    {
      title: 'Automation',
      key: 'automation',
      render: (_, r) => (
        <div>
          <div className="text-xs font-bold text-[#262626]">{r.automationName}</div>
          <Tag color="gold" className="text-[10px] m-0 mt-0.5">
            {r.automationType}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Account',
      key: 'account',
      render: (_, r) => (
        <span className="text-xs">@{r.instagramAccountId?.username || '—'}</span>
      ),
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_, r) => (
        <span className="text-xs font-semibold text-[#262626]">
          @{r.customerUsername || r.customerInstagramId || 'unknown'}
        </span>
      ),
    },
    {
      title: 'Trigger',
      key: 'trigger',
      render: (_, r) => (
        <div className="text-xs text-[#525252] max-w-[200px] truncate">
          {r.triggerEvent}: {r.triggerText || r.matchedKeyword || '—'}
        </div>
      ),
    },
    {
      title: 'Message Status',
      dataIndex: 'messageStatus',
      key: 'messageStatus',
      render: (s) => (
        <Tag
          color={
            s === 'SENT'
              ? 'success'
              : s === 'FAILED'
              ? 'error'
              : s === 'PENDING'
              ? 'processing'
              : 'default'
          }
          className="text-[10px] font-bold"
        >
          {s}
        </Tag>
      ),
    },
    {
      title: 'Lead Status',
      dataIndex: 'leadCreationStatus',
      key: 'leadCreationStatus',
      render: (s) => (
        <Tag
          color={
            s === 'CREATED'
              ? 'success'
              : s === 'LINKED_EXISTING'
              ? 'blue'
              : s === 'FAILED'
              ? 'error'
              : 'default'
          }
          className="text-[10px]"
        >
          {s || 'NOT_TRIGGERED'}
        </Tag>
      ),
    },
    {
      title: 'Executed At',
      dataIndex: 'executedAt',
      key: 'executedAt',
      render: (dt) => (
        <span className="text-xs text-[#737373]">
          {dayjs(dt).format('DD MMM YYYY, HH:mm')}
        </span>
      ),
    },
    {
      title: '',
      key: 'view',
      width: 60,
      render: (_, r) => (
        <Button
          size="small"
          icon={<Eye size={13} />}
          onClick={() => setSelectedRecord(r)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automation History"
        subtitle="Audit every DM, Comment, and Story automation execution, delivery status, and error log."
        icon={History}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <AccountSelector value={accountId} onChange={setAccountId} />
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
          message="Failed to load automation history"
          description={error?.response?.data?.message || error?.message}
        />
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-4 shadow-subtle flex flex-wrap items-center gap-2.5">
        <Input
          prefix={<Search size={14} className="text-[#737373]" />}
          placeholder="Search username, automation, or trigger..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          allowClear
          className="w-full sm:w-64"
        />
        <Select
          value={typeFilter}
          onChange={(val) => {
            setTypeFilter(val);
            setPage(1);
          }}
          className="w-full sm:w-36"
          options={[
            { value: '', label: 'All Types' },
            { value: 'DM', label: 'DM' },
            { value: 'COMMENT', label: 'Comment' },
            { value: 'STORY', label: 'Story' },
          ]}
        />
        <Select
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          className="w-full sm:w-36"
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'SENT', label: 'Success (Sent)' },
            { value: 'FAILED', label: 'Failed' },
            { value: 'PENDING', label: 'Pending' },
            { value: 'SKIPPED', label: 'Skipped' },
          ]}
        />
        <RangePicker
          value={dateRange}
          onChange={(vals) => {
            setDateRange(vals);
            setPage(1);
          }}
          allowClear
        />
      </div>

      <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-subtle overflow-hidden">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={records}
          loading={isLoading}
          scroll={{ x: 900 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No automation execution records found."
              />
            ),
          }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.limit,
            total: pagination.total,
            onChange: setPage,
          }}
        />
      </div>

      {/* Execution Detail Modal */}
      <Modal
        title="Execution Record Details"
        open={Boolean(selectedRecord)}
        onCancel={() => setSelectedRecord(null)}
        footer={null}
        width={560}
      >
        {selectedRecord && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-[#F8F8F6] p-3 rounded-lg border border-[#E8E2D5]">
              <div>
                <span className="text-[#737373] block">Automation</span>
                <strong>{selectedRecord.automationName}</strong>
              </div>
              <div>
                <span className="text-[#737373] block">Type</span>
                <strong>{selectedRecord.automationType}</strong>
              </div>
              <div>
                <span className="text-[#737373] block">Customer</span>
                <strong>@{selectedRecord.customerUsername || 'unknown'}</strong>
              </div>
              <div>
                <span className="text-[#737373] block">Executed At</span>
                <strong>{dayjs(selectedRecord.executedAt).format('DD MMM YYYY, HH:mm:ss')}</strong>
              </div>
              <div>
                <span className="text-[#737373] block">Message Status</span>
                <Tag color={selectedRecord.messageStatus === 'SENT' ? 'success' : 'error'}>
                  {selectedRecord.messageStatus}
                </Tag>
              </div>
              <div>
                <span className="text-[#737373] block">Lead Creation</span>
                <strong>{selectedRecord.leadCreationStatus || 'NOT_TRIGGERED'}</strong>
              </div>
            </div>

            <div>
              <span className="text-[#737373] block mb-1">Trigger Text</span>
              <div className="p-2.5 rounded bg-white border border-[#E8E2D5]">
                {selectedRecord.triggerText || '—'}
              </div>
            </div>

            {selectedRecord.errorDetails && (
              <Alert
                type="error"
                showIcon
                message="Error Details"
                description={selectedRecord.errorDetails}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AutomationHistoryPage;
