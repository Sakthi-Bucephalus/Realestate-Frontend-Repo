import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  message,
} from 'antd';
import {
  MessageSquareText,
  Plus,
  Search,
  Copy,
  Edit3,
  Trash2,
  History,
  Zap,
} from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { AccountSelector } from '../../components/instagram/AccountSelector';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import { CtaButtonBuilder } from '../../components/instagram/CtaButtonBuilder';
import instagramApi from '../../services/instagramApi';

const { TextArea } = Input;

const MATCH_TYPE_OPTIONS = [
  { value: 'CONTAINS', label: 'Contains Keyword' },
  { value: 'EXACT', label: 'Exact Match' },
  { value: 'ANY', label: 'Any Incoming DM' },
];

const MESSAGE_FORMAT_OPTIONS = [
  { value: 'button_template', label: 'Button Template (up to 3 buttons)' },
  { value: 'generic_template', label: 'Generic Card Template (up to 3 buttons)' },
  { value: 'text_with_links', label: 'Plain Text with Links' },
];

const parseKeywordList = (val) =>
  String(val || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

export const DmAutomationsPage = () => {
  const queryClient = useQueryClient();
  const [form] = Form.useForm();

  const [accountId, setAccountId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [ctaButtons, setCtaButtons] = useState([]);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  const { data: accountsRes } = useQuery({
    queryKey: ['instagram-accounts', false],
    queryFn: () => instagramApi.getAccounts(false),
  });
  const accounts = accountsRes?.data || [];

  const { data: employeesRes } = useQuery({
    queryKey: ['employees-list-ig'],
    queryFn: () => instagramApi.getEmployees(),
  });
  const employees = employeesRes?.data || [];

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['instagram-automations', 'DM', accountId, statusFilter, search, page],
    queryFn: () =>
      instagramApi.getAutomations({
        type: 'DM',
        ...(accountId ? { accountId } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(search ? { search } : {}),
        page,
        limit: 15,
      }),
  });

  const { data: historyRes, isLoading: loadingHistory } = useQuery({
    queryKey: ['instagram-history-dm', accountId],
    queryFn: () =>
      instagramApi.getHistory({
        type: 'DM',
        ...(accountId ? { accountId } : {}),
        limit: 25,
      }),
    enabled: historyDrawerOpen,
  });

  const automations = data?.data || [];
  const pagination = data?.pagination || { total: 0, page: 1, limit: 15 };

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id
        ? instagramApi.updateAutomation(id, payload)
        : instagramApi.createAutomation(payload),
    onSuccess: (res) => {
      message.success(res?.message || 'DM automation saved.');
      setModalOpen(false);
      setEditingItem(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
      queryClient.invalidateQueries({ queryKey: ['instagram-overview'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to save automation.');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => instagramApi.toggleAutomation(id),
    onSuccess: (res) => {
      message.success(res?.message || 'Automation status updated.');
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to toggle status.');
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id) => instagramApi.duplicateAutomation(id),
    onSuccess: (res) => {
      message.success(res?.message || 'Automation duplicated.');
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to duplicate.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => instagramApi.deleteAutomation(id),
    onSuccess: (res) => {
      message.success(res?.message || 'Automation deleted.');
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to delete.');
    },
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setCtaButtons([]);
    form.resetFields();
    form.setFieldsValue({
      instagramAccountId: accountId || accounts[0]?._id || undefined,
      status: 'ACTIVE',
      priority: 10,
      matchType: 'CONTAINS',
      keywordsText: 'price, brochure, location',
      exclusionKeywordsText: '',
      messageFormat: 'button_template',
      messageText: 'Hi {{name}}! Thanks for reaching out. Here are the project details:',
      humanTakeoverOnReply: false,
      preventDuplicate: true,
      cooldownMinutes: 60,
      autoCreateLead: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingItem(record);
    setCtaButtons(record.response?.ctaButtons || []);
    form.setFieldsValue({
      instagramAccountId:
        record.instagramAccountId?._id || record.instagramAccountId,
      name: record.name,
      description: record.description,
      status: record.status,
      priority: record.priority ?? 10,
      matchType: record.triggers?.matchType || 'CONTAINS',
      keywordsText: (record.triggers?.keywords || []).join(', '),
      exclusionKeywordsText: (record.triggers?.exclusionKeywords || []).join(', '),
      messageFormat: record.response?.messageFormat || 'button_template',
      messageText: record.response?.messageText || '',
      humanTakeoverOnReply: Boolean(record.settings?.humanTakeoverOnReply),
      preventDuplicate: record.settings?.preventDuplicate !== false,
      cooldownMinutes: record.settings?.cooldownMinutes ?? 60,
      autoCreateLead: record.leadQualification?.autoCreateLead !== false,
      assignToEmployeeId: record.leadQualification?.assignToEmployeeId || undefined,
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async () => {
    try {
      const vals = await form.validateFields();
      const payload = {
        instagramAccountId: vals.instagramAccountId,
        name: vals.name.trim(),
        description: vals.description?.trim() || '',
        type: 'DM',
        status: vals.status,
        priority: vals.priority ?? 10,
        triggers: {
          matchType: vals.matchType,
          keywords: parseKeywordList(vals.keywordsText),
          exclusionKeywords: parseKeywordList(vals.exclusionKeywordsText),
        },
        response: {
          messageFormat: vals.messageFormat,
          messageText: vals.messageText,
          ctaButtons,
        },
        leadQualification: {
          enabled: Boolean(vals.autoCreateLead),
          autoCreateLead: Boolean(vals.autoCreateLead),
          assignToEmployeeId: vals.assignToEmployeeId || null,
        },
        settings: {
          humanTakeoverOnReply: Boolean(vals.humanTakeoverOnReply),
          preventDuplicate: Boolean(vals.preventDuplicate),
          cooldownMinutes: vals.cooldownMinutes ?? 60,
        },
      };

      saveMutation.mutate({ id: editingItem?._id, payload });
    } catch {
      // AntD validation handles display
    }
  };

  const messageFormatWatch = Form.useWatch('messageFormat', form) || 'button_template';
  const messageTextWatch = Form.useWatch('messageText', form) || '';

  const columns = [
    {
      title: 'Automation',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <div>
          <div className="font-bold text-xs text-[#262626] flex items-center gap-1.5">
            <Zap size={13} className="text-[#B88A2E]" />
            <span>{name}</span>
          </div>
          {record.description && (
            <p className="text-[11px] text-[#737373] m-0 mt-0.5 line-clamp-1">
              {record.description}
            </p>
          )}
        </div>
      ),
    },
    {
      title: 'Account',
      key: 'account',
      render: (_, record) => (
        <span className="text-xs font-medium text-[#262626]">
          @{record.instagramAccountId?.username || 'account'}
        </span>
      ),
    },
    {
      title: 'Trigger',
      key: 'triggers',
      render: (_, record) => (
        <div className="space-y-1">
          <Tag color="gold" className="text-[10px] font-bold m-0">
            {record.triggers?.matchType || 'CONTAINS'}
          </Tag>
          <div className="flex flex-wrap gap-1">
            {(record.triggers?.keywords || []).slice(0, 3).map((kw, i) => (
              <Tag key={i} className="text-[10px] m-0">
                {kw}
              </Tag>
            ))}
            {(record.triggers?.keywords || []).length > 3 && (
              <span className="text-[10px] text-[#737373]">
                +{record.triggers.keywords.length - 3}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (p) => <span className="text-xs font-semibold">{p ?? 10}</span>,
    },
    {
      title: 'Performance',
      key: 'stats',
      render: (_, record) => (
        <div className="text-[11px] text-[#525252] space-y-0.5">
          <div>Triggered: <strong>{record.stats?.triggeredCount ?? 0}</strong></div>
          <div>Sent: <strong>{record.stats?.sentCount ?? 0}</strong></div>
        </div>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 110,
      render: (_, record) => (
        <Switch
          size="small"
          checked={record.status === 'ACTIVE'}
          checkedChildren="Active"
          unCheckedChildren="Paused"
          loading={toggleMutation.isPending}
          onChange={() => toggleMutation.mutate(record._id)}
        />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit">
            <Button
              size="small"
              icon={<Edit3 size={13} />}
              onClick={() => openEditModal(record)}
            />
          </Tooltip>
          <Tooltip title="Duplicate">
            <Button
              size="small"
              icon={<Copy size={13} />}
              loading={duplicateMutation.isPending}
              onClick={() => duplicateMutation.mutate(record._id)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete this DM automation?"
            onConfirm={() => deleteMutation.mutate(record._id)}
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<Trash2 size={13} />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="DM Automations"
        subtitle="Automatically reply to incoming Instagram Direct Messages based on keywords, priority, and takeover rules."
        icon={MessageSquareText}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <AccountSelector value={accountId} onChange={setAccountId} />
            <Button
              icon={<History size={14} />}
              onClick={() => setHistoryDrawerOpen(true)}
            >
              Execution History
            </Button>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              onClick={openCreateModal}
              disabled={accounts.length === 0}
            >
              Create DM Automation
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {accounts.length === 0 && (
        <Alert
          type="info"
          showIcon
          message="Connect an Instagram account first"
          description="You need at least one connected Instagram Business or Creator account to create DM automations."
        />
      )}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Failed to load DM automations"
          description={error?.response?.data?.message || error?.message}
          action={<Button size="small" onClick={() => refetch()}>Retry</Button>}
        />
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-4 shadow-subtle flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <Input
            prefix={<Search size={14} className="text-[#737373]" />}
            placeholder="Search automations or keywords..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            allowClear
            className="w-full sm:w-72"
          />
          <Select
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            className="w-full sm:w-40"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'PAUSED', label: 'Paused' },
              { value: 'DRAFT', label: 'Draft' },
            ]}
          />
        </div>
        <span className="text-xs text-[#737373] font-medium">
          {pagination.total} automation{pagination.total === 1 ? '' : 's'}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-subtle overflow-hidden">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={automations}
          loading={isLoading}
          scroll={{ x: 800 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No DM automations configured yet."
              />
            ),
          }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.limit,
            total: pagination.total,
            onChange: (p) => setPage(p),
          }}
        />
      </div>

      {/* Create / Edit Modal */}
      <Modal
        title={editingItem ? 'Edit DM Automation' : 'Create DM Automation'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleFormSubmit}
        confirmLoading={saveMutation.isPending}
        okText={editingItem ? 'Save Changes' : 'Create Automation'}
        width={780}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-3 space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="instagramAccountId"
              label="Instagram Account"
              rules={[{ required: true, message: 'Select an Instagram account' }]}
            >
              <Select
                placeholder="Select account"
                options={accounts.map((a) => ({
                  value: a._id,
                  label: `@${a.username}`,
                }))}
              />
            </Form.Item>

            <Form.Item
              name="name"
              label="Automation Name"
              rules={[{ required: true, message: 'Enter an automation name' }]}
            >
              <Input placeholder="e.g. Price Inquiry Auto-Reply" maxLength={120} />
            </Form.Item>
          </div>

          <Form.Item name="description" label="Description (Optional)">
            <Input placeholder="Brief note about when this automation triggers" maxLength={500} />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="matchType" label="Match Condition">
              <Select options={MATCH_TYPE_OPTIONS} />
            </Form.Item>

            <Form.Item name="priority" label="Priority (1-100)">
              <InputNumber min={1} max={100} className="w-full" />
            </Form.Item>

            <Form.Item name="status" label="Status">
              <Select
                options={[
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'PAUSED', label: 'Paused' },
                  { value: 'DRAFT', label: 'Draft' },
                ]}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="keywordsText"
              label="Trigger Keywords (comma-separated)"
            >
              <Input placeholder="price, brochure, floor plan, visit" />
            </Form.Item>

            <Form.Item
              name="exclusionKeywordsText"
              label="Exclusion Keywords (comma-separated)"
            >
              <Input placeholder="spam, unsubscribe, stop" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="messageFormat" label="Response Message Format">
              <Select options={MESSAGE_FORMAT_OPTIONS} />
            </Form.Item>

            <Form.Item name="assignToEmployeeId" label="Assign Generated Leads To">
              <Select
                allowClear
                placeholder="Use organization default / round-robin"
                options={employees.map((e) => ({
                  value: e._id,
                  label: e.fullName || `${e.firstName} ${e.lastName}`,
                }))}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="messageText"
            label="Response Message"
            rules={[{ required: true, message: 'Response message is required' }]}
          >
            <TextArea
              rows={3}
              maxLength={1000}
              showCount
              placeholder="Hi {{name}}! Thanks for messaging us..."
            />
          </Form.Item>

          <CtaButtonBuilder
            value={ctaButtons}
            onChange={setCtaButtons}
            messageFormat={messageFormatWatch}
            mode="messaging"
            previewText={messageTextWatch}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <Form.Item
              name="humanTakeoverOnReply"
              label="Human Takeover on Reply"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item
              name="autoCreateLead"
              label="Auto-Create CRM Lead"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item name="cooldownMinutes" label="Cooldown (Minutes)">
              <InputNumber min={0} max={1440} className="w-full" />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* DM Execution History Drawer */}
      <Drawer
        title="DM Automation Execution History"
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        width={520}
      >
        {loadingHistory ? (
          <Empty description="Loading history..." />
        ) : (historyRes?.data || []).length === 0 ? (
          <Empty description="No DM executions recorded yet." />
        ) : (
          <div className="space-y-3">
            {(historyRes?.data || []).map((item) => (
              <div
                key={item._id}
                className="p-3 rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#262626]">
                    {item.automationName}
                  </span>
                  <Tag
                    color={
                      item.messageStatus === 'SENT'
                        ? 'success'
                        : item.messageStatus === 'FAILED'
                        ? 'error'
                        : 'default'
                    }
                    className="m-0 text-[10px]"
                  >
                    {item.messageStatus}
                  </Tag>
                </div>
                <p className="text-xs text-[#525252] m-0">
                  @{item.customerUsername || 'unknown'} • Trigger: "{item.triggerText || '—'}"
                </p>
                <p className="text-[11px] text-[#737373] m-0">
                  {dayjs(item.executedAt).format('DD MMM YYYY, HH:mm:ss')}
                </p>
                {item.errorDetails && (
                  <p className="text-[11px] text-rose-600 m-0">{item.errorDetails}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default DmAutomationsPage;
