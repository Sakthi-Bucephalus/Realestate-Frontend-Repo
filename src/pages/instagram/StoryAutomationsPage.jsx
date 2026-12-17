import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Drawer,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Skeleton,
  Space,
  Switch,
  Table,
  Tag,
  message,
} from 'antd';
import {
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  History,
  Info,
  Image as ImageIcon,
} from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { AccountSelector } from '../../components/instagram/AccountSelector';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import { CtaButtonBuilder } from '../../components/instagram/CtaButtonBuilder';
import instagramApi from '../../services/instagramApi';

const { TextArea } = Input;

const parseKeywords = (raw) =>
  String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const StoryAutomationsPage = () => {
  const queryClient = useQueryClient();
  const [form] = Form.useForm();

  const [accountId, setAccountId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [ctaButtons, setCtaButtons] = useState([]);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  const { data: accountsRes } = useQuery({
    queryKey: ['instagram-accounts', false],
    queryFn: () => instagramApi.getAccounts(false),
  });
  const accounts = accountsRes?.data || [];
  const activeAccountId = accountId || accounts[0]?._id || '';

  const { data: storiesRes, isLoading: loadingStories } = useQuery({
    queryKey: ['instagram-stories', activeAccountId],
    queryFn: () => instagramApi.getStories(activeAccountId),
    enabled: Boolean(activeAccountId),
  });

  const { data: autoRes, isLoading } = useQuery({
    queryKey: ['instagram-automations', 'STORY', accountId],
    queryFn: () =>
      instagramApi.getAutomations({
        type: 'STORY',
        ...(accountId ? { accountId } : {}),
        limit: 50,
      }),
  });

  const { data: historyRes, isLoading: loadingHistory } = useQuery({
    queryKey: ['instagram-history-story', accountId],
    queryFn: () =>
      instagramApi.getHistory({
        type: 'STORY',
        ...(accountId ? { accountId } : {}),
        limit: 25,
      }),
    enabled: historyDrawerOpen,
  });

  const stories = storiesRes?.data || [];
  const automations = autoRes?.data || [];

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id
        ? instagramApi.updateAutomation(id, payload)
        : instagramApi.createAutomation(payload),
    onSuccess: (res) => {
      message.success(res?.message || 'Story automation saved.');
      setModalOpen(false);
      setEditingItem(null);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to save Story automation.');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => instagramApi.toggleAutomation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => instagramApi.deleteAutomation(id),
    onSuccess: () => {
      message.success('Story automation deleted.');
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
    },
  });

  const openCreateModal = (storyId = 'ALL') => {
    setEditingItem(null);
    setCtaButtons([]);
    form.resetFields();
    form.setFieldsValue({
      instagramAccountId: activeAccountId || undefined,
      storyId,
      matchType: 'CONTAINS',
      keywordsText: 'interested, price, info',
      messageFormat: 'button_template',
      messageText: 'Thanks for replying to our Story! Here are the details:',
      status: 'ACTIVE',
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
      storyId: record.triggers?.storyId || 'ALL',
      matchType: record.triggers?.matchType || 'CONTAINS',
      keywordsText: (record.triggers?.keywords || []).join(', '),
      messageFormat: record.response?.messageFormat || 'button_template',
      messageText: record.response?.messageText || '',
      status: record.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const vals = await form.validateFields();
      const payload = {
        instagramAccountId: vals.instagramAccountId,
        name: vals.name.trim(),
        type: 'STORY',
        status: vals.status,
        triggers: {
          storyId: vals.storyId || 'ALL',
          matchType: vals.matchType,
          keywords: parseKeywords(vals.keywordsText),
        },
        response: {
          messageFormat: vals.messageFormat,
          messageText: vals.messageText,
          ctaButtons,
        },
        leadQualification: { enabled: true, autoCreateLead: true },
      };
      saveMutation.mutate({ id: editingItem?._id, payload });
    } catch {
      // handled by AntD form
    }
  };

  const messageFormatWatch = Form.useWatch('messageFormat', form) || 'button_template';
  const messageTextWatch = Form.useWatch('messageText', form) || '';

  const columns = [
    {
      title: 'Automation Name',
      dataIndex: 'name',
      key: 'name',
      render: (t) => <span className="text-xs font-bold text-[#262626]">{t}</span>,
    },
    {
      title: 'Target Story',
      key: 'story',
      render: (_, r) => (
        <Tag color="gold" className="text-[10px]">
          {r.triggers?.storyId === 'ALL' ? 'All Active Stories' : r.triggers?.storyId}
        </Tag>
      ),
    },
    {
      title: 'Trigger',
      key: 'trigger',
      render: (_, r) => (
        <span className="text-xs text-[#525252]">
          {r.triggers?.matchType}: {(r.triggers?.keywords || []).join(', ') || 'Any reply'}
        </span>
      ),
    },
    {
      title: 'Runs',
      key: 'runs',
      render: (_, r) => (
        <span className="text-xs font-semibold">
          {r.stats?.sentCount ?? 0} / {r.stats?.triggeredCount ?? 0}
        </span>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, r) => (
        <Switch
          size="small"
          checked={r.status === 'ACTIVE'}
          onChange={() => toggleMutation.mutate(r._id)}
        />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, r) => (
        <Space size="small">
          <Button size="small" icon={<Edit3 size={13} />} onClick={() => openEditModal(r)} />
          <Popconfirm
            title="Delete Story automation?"
            onConfirm={() => deleteMutation.mutate(r._id)}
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
        title="Story Automations"
        subtitle="Automatically respond when customers reply to or mention your Instagram Stories."
        icon={Sparkles}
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
              disabled={accounts.length === 0}
              onClick={() => openCreateModal('ALL')}
            >
              Create Story Automation
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {/* Meta Capability Notice */}
      {/* <Alert
        type="info"
        showIcon
        icon={<Info size={16} />}
        message="Supported vs. Unsupported Meta Story Capabilities"
        description={
          <div className="text-xs space-y-1 mt-1">
            <div>
              <strong>Supported:</strong> Story Replies (with optional keyword matching) and Story Mentions via Instagram Messaging webhooks.
            </div>
            <div>
              <strong>Not Supported by Meta API:</strong> Interactive Story sticker taps (Polls, Quizzes, Sliders, Countdown stickers) and automated replies to expired Stories (&gt;24 hours old) are not exposed by the Meta Graph API.
            </div>
          </div>
        }
      /> */}

      {/* Active Stories Preview Strip */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#262626] m-0">
            Active Stories ({stories.length})
          </h3>
          <span className="text-xs text-[#737373]">
            Click a story to create a story-specific reply rule
          </span>
        </div>

        {loadingStories ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : stories.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No active 24h stories found on the selected account. You can still create an 'All Active Stories' rule."
          />
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {stories.map((st) => (
              <div
                key={st.storyId}
                className="w-36 shrink-0 rounded-xl border border-[#E8E2D5] overflow-hidden bg-[#F8F8F6] flex flex-col"
              >
                <div className="h-44 bg-[#0F172A] flex items-center justify-center overflow-hidden">
                  {st.thumbnailUrl || st.mediaUrl ? (
                    <img
                      src={st.thumbnailUrl || st.mediaUrl}
                      alt="Story preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={24} className="text-[#DEC07A]" />
                  )}
                </div>
                <div className="p-2 flex-1 flex flex-col justify-between gap-2">
                  <p className="text-[11px] text-[#525252] line-clamp-2 m-0">
                    {st.caption || st.mediaType || 'Active Story'}
                  </p>
                  <Button
                    size="small"
                    type="primary"
                    block
                    onClick={() => openCreateModal(st.storyId)}
                  >
                    Automate
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Story Automations Table */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-subtle overflow-hidden">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={automations}
          loading={isLoading}
          scroll={{ x: 700 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No Story automations configured yet."
              />
            ),
          }}
        />
      </div>

      {/* Create / Edit Modal */}
      <Modal
        title={editingItem ? 'Edit Story Automation' : 'Create Story Automation'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={saveMutation.isPending}
        width={740}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="instagramAccountId"
              label="Instagram Account"
              rules={[{ required: true }]}
            >
              <Select
                options={accounts.map((a) => ({
                  value: a._id,
                  label: `@${a.username}`,
                }))}
              />
            </Form.Item>

            <Form.Item
              name="name"
              label="Automation Name"
              rules={[{ required: true, message: 'Enter a name' }]}
            >
              <Input placeholder="e.g. Story Reply Auto-DM" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="storyId" label="Target Story">
              <Select
                options={[
                  { value: 'ALL', label: 'All Active Stories' },
                  ...stories.map((s) => ({
                    value: s.storyId,
                    label: s.caption ? s.caption.slice(0, 30) : s.storyId,
                  })),
                ]}
              />
            </Form.Item>

            <Form.Item name="matchType" label="Match Condition">
              <Select
                options={[
                  { value: 'CONTAINS', label: 'Contains Keyword' },
                  { value: 'EXACT', label: 'Exact Match' },
                  { value: 'ANY', label: 'Any Story Reply' },
                ]}
              />
            </Form.Item>

            <Form.Item name="status" label="Status">
              <Select
                options={[
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'PAUSED', label: 'Paused' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item name="keywordsText" label="Keywords (comma-separated)">
            <Input placeholder="interested, price, brochure" />
          </Form.Item>

          <Form.Item name="messageFormat" label="Response Format">
            <Select
              options={[
                { value: 'button_template', label: 'Button Template' },
                { value: 'generic_template', label: 'Generic Template' },
                { value: 'text_with_links', label: 'Plain Text with Links' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="messageText"
            label="DM Response"
            rules={[{ required: true }]}
          >
            <TextArea rows={3} maxLength={1000} showCount />
          </Form.Item>

          <CtaButtonBuilder
            value={ctaButtons}
            onChange={setCtaButtons}
            messageFormat={messageFormatWatch}
            mode="messaging"
            previewText={messageTextWatch}
          />
        </Form>
      </Modal>

      {/* History Drawer */}
      <Drawer
        title="Story Automation Execution History"
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        width={480}
      >
        {loadingHistory ? (
          <Empty description="Loading..." />
        ) : (historyRes?.data || []).length === 0 ? (
          <Empty description="No Story executions recorded yet." />
        ) : (
          <div className="space-y-2.5">
            {(historyRes?.data || []).map((item) => (
              <div
                key={item._id}
                className="p-3 rounded-lg border border-[#E8E2D5] bg-[#F8F8F6]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{item.automationName}</span>
                  <Tag color={item.messageStatus === 'SENT' ? 'success' : 'error'}>
                    {item.messageStatus}
                  </Tag>
                </div>
                <p className="text-xs text-[#525252] m-0 mt-1">
                  @{item.customerUsername || 'user'} • {dayjs(item.executedAt).format('DD MMM, HH:mm')}
                </p>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default StoryAutomationsPage;
