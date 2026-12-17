import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Skeleton,
  Tag,
  message,
} from 'antd';
import {
  Inbox,
  Search,
  Send,
  UserCheck,
  Bot,
  Lock,
  Unlock,
  Plus,
  Link2,
  ExternalLink,
  MessageSquarePlus,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusTag } from '../../components/common/StatusTag';
import { AccountSelector } from '../../components/instagram/AccountSelector';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import instagramApi from '../../services/instagramApi';

const { TextArea } = Input;

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'assigned_to_me', label: 'Assigned to Me' },
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
  { value: 'automated', label: 'Automated' },
];

export const UnifiedInboxPage = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [leadForm] = Form.useForm();

  const [accountId, setAccountId] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [mobilePanel, setMobilePanel] = useState('list'); // list | chat | info

  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [createLeadOpen, setCreateLeadOpen] = useState(false);
  const [linkLeadOpen, setLinkLeadOpen] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');
  const [selectedExistingLeadId, setSelectedExistingLeadId] = useState(null);

  const { data: convListRes, isLoading: loadingList } = useQuery({
    queryKey: ['instagram-conversations', accountId, filter, search],
    queryFn: () =>
      instagramApi.getConversations({
        ...(accountId ? { accountId } : {}),
        filter,
        ...(search ? { search } : {}),
        limit: 40,
      }),
    refetchInterval: 15000,
  });

  const { data: threadRes, isLoading: loadingThread } = useQuery({
    queryKey: ['instagram-thread', selectedId],
    queryFn: () => instagramApi.getConversationThread(selectedId, { limit: 50 }),
    enabled: Boolean(selectedId),
    refetchInterval: 10000,
  });

  const { data: employeesRes } = useQuery({
    queryKey: ['employees-list-ig'],
    queryFn: () => instagramApi.getEmployees(),
  });

  const { data: leadsSearchRes, isLoading: searchingLeads } = useQuery({
    queryKey: ['crm-leads-search', leadSearch],
    queryFn: () => instagramApi.getLeads({ search: leadSearch, limit: 15 }),
    enabled: linkLeadOpen,
  });

  const conversations = convListRes?.data || [];
  const employees = employeesRes?.data || [];
  const thread = threadRes?.data || {};
  const activeConv = thread.conversation || null;
  const messages = thread.messages || [];

  const sendReplyMutation = useMutation({
    mutationFn: (payload) => instagramApi.sendReply(selectedId, payload),
    onSuccess: () => {
      setReplyText('');
      queryClient.invalidateQueries({ queryKey: ['instagram-thread', selectedId] });
      queryClient.invalidateQueries({ queryKey: ['instagram-conversations'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to send reply.');
    },
  });

  const actionMutation = useMutation({
    mutationFn: (payload) => instagramApi.updateConversationAction(selectedId, payload),
    onSuccess: (res) => {
      message.success(res?.message || 'Conversation updated.');
      queryClient.invalidateQueries({ queryKey: ['instagram-thread', selectedId] });
      queryClient.invalidateQueries({ queryKey: ['instagram-conversations'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Action failed.');
    },
  });

  const leadMutation = useMutation({
    mutationFn: (payload) => instagramApi.createOrLinkLead(selectedId, payload),
    onSuccess: (res) => {
      message.success(res?.message || 'CRM Lead linked.');
      setCreateLeadOpen(false);
      setLinkLeadOpen(false);
      leadForm.resetFields();
      queryClient.invalidateQueries({ queryKey: ['instagram-thread', selectedId] });
      queryClient.invalidateQueries({ queryKey: ['instagram-conversations'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to create/link lead.');
    },
  });

  const handleSendReply = (e) => {
    e?.preventDefault();
    if (!replyText.trim() || !selectedId) return;
    sendReplyMutation.mutate({
      text: replyText.trim(),
      messageFormat: 'text_with_links',
    });
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !selectedId) return;
    actionMutation.mutate(
      { action: 'add_note', text: noteText.trim() },
      { onSuccess: () => setNoteText('') }
    );
  };

  const handleCreateLeadSubmit = async () => {
    try {
      const vals = await leadForm.validateFields();
      leadMutation.mutate(vals);
    } catch {
      // handled by AntD
    }
  };

  const windowOpen = activeConv?.messagingWindowExpiresAt
    ? dayjs(activeConv.messagingWindowExpiresAt).isAfter(dayjs())
    : true;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Unified Inbox"
        subtitle="Manage Instagram DM conversations, take over from automation, assign team members, and sync CRM leads."
        icon={Inbox}
        extra={<AccountSelector value={accountId} onChange={setAccountId} />}
      />

      {/* <InstagramSubNav />  */}

      {/* Mobile Panel Switcher */}
      <div className="flex lg:hidden items-center gap-2 bg-white p-1.5 rounded-lg border border-[#E8E2D5]">
        <Button
          size="small"
          type={mobilePanel === 'list' ? 'primary' : 'text'}
          onClick={() => setMobilePanel('list')}
          className="flex-1"
        >
          Chats ({conversations.length})
        </Button>
        <Button
          size="small"
          type={mobilePanel === 'chat' ? 'primary' : 'text'}
          disabled={!selectedId}
          onClick={() => setMobilePanel('chat')}
          className="flex-1"
        >
          Messages
        </Button>
        <Button
          size="small"
          type={mobilePanel === 'info' ? 'primary' : 'text'}
          disabled={!selectedId}
          onClick={() => setMobilePanel('info')}
          className="flex-1"
        >
          CRM Lead
        </Button>
      </div>

      {/* Three-Panel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-auto lg:h-[calc(100vh-260px)] min-h-[580px]">
        {/* LEFT PANEL: Conversation List */}
        <div
          className={`lg:col-span-3 bg-white rounded-xl border border-[#E8E2D5] shadow-subtle flex flex-col overflow-hidden ${
            mobilePanel === 'list' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="p-3 border-b border-[#E8E2D5] space-y-2">
            <Input
              size="small"
              prefix={<Search size={13} className="text-[#737373]" />}
              placeholder="Search username or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
            <Select
              size="small"
              value={filter}
              onChange={setFilter}
              options={FILTER_OPTIONS}
              className="w-full"
            />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#F5EBD3]">
            {loadingList ? (
              <div className="p-4">
                <Skeleton active paragraph={{ rows: 5 }} />
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6">
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No conversations found"
                />
              </div>
            ) : (
              conversations.map((conv) => {
                const isSelected = conv._id === selectedId;
                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => {
                      setSelectedId(conv._id);
                      setMobilePanel('chat');
                      if (conv.unreadCount > 0) {
                        instagramApi
                          .updateConversationAction(conv._id, { action: 'mark_read' })
                          .then(() =>
                            queryClient.invalidateQueries({
                              queryKey: ['instagram-conversations'],
                            })
                          )
                          .catch(() => {});
                      }
                    }}
                    className={`w-full text-left p-3 flex items-start gap-2.5 transition-colors ${
                      isSelected ? 'bg-[#FCF8EF]' : 'hover:bg-[#F8F8F6]'
                    }`}
                  >
                    <Badge count={conv.unreadCount || 0} size="small">
                      <Avatar
                        size={38}
                        src={conv.participantProfilePic}
                        className="bg-[#0F172A] text-[#DEC07A] font-bold flex-shrink-0"
                      >
                        {(conv.participantUsername || 'U').charAt(0).toUpperCase()}
                      </Avatar>
                    </Badge>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-[#262626] truncate">
                          @{conv.participantUsername || conv.participantName || 'user'}
                        </span>
                        <span className="text-[10px] text-[#737373] shrink-0">
                          {conv.lastMessageAt
                            ? dayjs(conv.lastMessageAt).format('HH:mm')
                            : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#525252] truncate m-0 mt-0.5">
                        {conv.lastMessageText || 'No messages yet'}
                      </p>
                      <div className="flex items-center gap-1 mt-1 flex-wrap">
                        {conv.humanTakeover ? (
                          <Tag color="blue" className="text-[9px] m-0">
                            Human
                          </Tag>
                        ) : (
                          <Tag color="gold" className="text-[9px] m-0">
                            Auto
                          </Tag>
                        )}
                        {conv.assignedTo && (
                          <span className="text-[10px] text-[#8C671D] truncate">
                            • {conv.assignedTo.firstName || 'Assigned'}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* CENTER PANEL: Message Thread & Composer */}
        <div
          className={`lg:col-span-6 bg-white rounded-xl border border-[#E8E2D5] shadow-subtle flex flex-col overflow-hidden ${
            mobilePanel === 'chat' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!selectedId ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <Empty description="Select a conversation from the left to view messages." />
            </div>
          ) : loadingThread ? (
            <div className="p-6">
              <Skeleton active paragraph={{ rows: 6 }} />
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="p-3.5 border-b border-[#E8E2D5] bg-[#FCF8EF]/50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Button
                    size="small"
                    icon={<ArrowLeft size={14} />}
                    className="lg:hidden"
                    onClick={() => setMobilePanel('list')}
                  />
                  <Avatar
                    size={34}
                    src={activeConv?.participantProfilePic}
                    className="bg-[#0F172A] text-[#DEC07A] font-bold"
                  >
                    {(activeConv?.participantUsername || 'U').charAt(0).toUpperCase()}
                  </Avatar>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#262626] truncate">
                      @{activeConv?.participantUsername || 'instagram_user'}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-[#737373]">
                      <Clock size={11} />
                      <span>
                        {windowOpen
                          ? '24h Messaging Window Open'
                          : '24h Window Expired'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {activeConv?.humanTakeover ? (
                    <Button
                      size="small"
                      icon={<Bot size={13} />}
                      loading={actionMutation.isPending}
                      onClick={() =>
                        actionMutation.mutate({ action: 'resume_automation' })
                      }
                    >
                      Resume Automation
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      type="primary"
                      icon={<UserCheck size={13} />}
                      loading={actionMutation.isPending}
                      onClick={() => actionMutation.mutate({ action: 'takeover' })}
                    >
                      Take Over Manually
                    </Button>
                  )}

                  {activeConv?.status === 'CLOSED' ? (
                    <Button
                      size="small"
                      icon={<Unlock size={13} />}
                      onClick={() => actionMutation.mutate({ action: 'reopen' })}
                    >
                      Reopen
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      icon={<Lock size={13} />}
                      onClick={() => actionMutation.mutate({ action: 'close' })}
                    >
                      Close
                    </Button>
                  )}
                </div>
              </div>

              {!windowOpen && (
                <Alert
                  type="warning"
                  banner
                  message="Meta's 24-hour standard messaging window has expired. Standard replies may be rejected until the customer sends a new message."
                />
              )}

              {/* Messages List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8F8F6]">
                {messages.length === 0 ? (
                  <Empty description="No messages in this thread yet." />
                ) : (
                  messages.map((msg) => {
                    const isOutbound = msg.direction === 'OUTBOUND';
                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col ${
                          isOutbound ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                            isOutbound
                              ? 'bg-[#0F172A] text-white'
                              : 'bg-white border border-[#E8E2D5] text-[#262626]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-1">
                            <Tag
                              color={
                                msg.senderType === 'AUTOMATION'
                                  ? 'gold'
                                  : msg.senderType === 'EMPLOYEE'
                                  ? 'blue'
                                  : 'default'
                              }
                              className="text-[9px] m-0 px-1.5 py-0"
                            >
                              {msg.senderType}
                            </Tag>
                            <span
                              className={`text-[10px] ${
                                isOutbound ? 'text-gray-300' : 'text-[#737373]'
                              }`}
                            >
                              {dayjs(msg.sentAt).format('DD MMM, HH:mm')}
                            </span>
                          </div>

                          <p className="m-0 whitespace-pre-wrap leading-relaxed">
                            {msg.text || `[${msg.messageType}]`}
                          </p>

                          {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {msg.attachments.map((att, idx) => (
                                <a
                                  key={idx}
                                  href={att.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] underline text-[#DEC07A]"
                                >
                                  <ExternalLink size={11} />
                                  <span>{att.title || att.type || 'Attachment'}</span>
                                </a>
                              ))}
                            </div>
                          )}

                          {Array.isArray(msg.ctaButtons) && msg.ctaButtons.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-white/15 space-y-1">
                              {msg.ctaButtons.map((b, i) => (
                                <div
                                  key={i}
                                  className="text-[11px] font-semibold text-[#DEC07A] flex items-center gap-1"
                                >
                                  <ExternalLink size={10} />
                                  <span>{b.label}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Composer */}
              <form
                onSubmit={handleSendReply}
                className="p-3 border-t border-[#E8E2D5] bg-white flex items-end gap-2"
              >
                <TextArea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type a manual reply to customer..."
                  autoSize={{ minRows: 1, maxRows: 4 }}
                  onPressEnter={(e) => {
                    if (!e.shiftKey) {
                      e.preventDefault();
                      handleSendReply();
                    }
                  }}
                />
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<Send size={14} />}
                  loading={sendReplyMutation.isPending}
                  disabled={!replyText.trim()}
                >
                  Send
                </Button>
              </form>
            </>
          )}
        </div>

        {/* RIGHT PANEL: CRM Lead & Internal Notes */}
        <div
          className={`lg:col-span-3 bg-white rounded-xl border border-[#E8E2D5] shadow-subtle flex flex-col overflow-y-auto p-4 space-y-4 ${
            mobilePanel === 'info' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!activeConv ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Customer & CRM details appear here"
            />
          ) : (
            <>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#8C671D] m-0 mb-2">
                  Assigned Employee
                </h4>
                <Select
                  size="small"
                  className="w-full"
                  placeholder="Assign to employee..."
                  value={activeConv.assignedTo?._id || activeConv.assignedTo || undefined}
                  onChange={(empId) =>
                    actionMutation.mutate({ action: 'assign', employeeId: empId })
                  }
                  options={employees.map((e) => ({
                    value: e._id,
                    label: e.fullName || `${e.firstName} ${e.lastName}`,
                  }))}
                />
              </div>

              <div className="border-t border-[#F5EBD3] pt-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#8C671D] m-0 mb-2">
                  CRM Lead Integration
                </h4>

                {activeConv.leadId ? (
                  <div className="rounded-lg border border-[#DEC07A] bg-[#FCF8EF] p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#262626] truncate">
                        {activeConv.leadId.name || 'Linked Lead'}
                      </span>
                      <StatusTag status={activeConv.leadId.status} />
                    </div>
                    {activeConv.leadId.phone && (
                      <div className="text-[#525252]">Phone: {activeConv.leadId.phone}</div>
                    )}
                    {activeConv.leadId.preferredLocation && (
                      <div className="text-[#525252]">
                        Location: {activeConv.leadId.preferredLocation}
                      </div>
                    )}
                    {activeConv.leadId.preferredPropertyType && (
                      <div className="text-[#525252]">
                        Property: {activeConv.leadId.preferredPropertyType}
                      </div>
                    )}
                    {activeConv.leadId.budgetMax && (
                      <div className="text-[#525252]">
                        Budget: ₹{Number(activeConv.leadId.budgetMax).toLocaleString()}
                      </div>
                    )}
                    <Button
                      size="small"
                      block
                      icon={<ExternalLink size={12} />}
                      onClick={() => navigate('/leads')}
                    >
                      View in CRM Leads
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-[#737373] m-0">
                      No CRM lead linked to this conversation yet.
                    </p>
                    <Button
                      size="small"
                      type="primary"
                      block
                      icon={<Plus size={13} />}
                      onClick={() => {
                        leadForm.setFieldsValue({
                          name:
                            activeConv.participantName ||
                            activeConv.participantUsername ||
                            '',
                          priority: 'Warm',
                        });
                        setCreateLeadOpen(true);
                      }}
                    >
                      Create CRM Lead
                    </Button>
                    <Button
                      size="small"
                      block
                      icon={<Link2 size={13} />}
                      onClick={() => setLinkLeadOpen(true)}
                    >
                      Link Existing Lead
                    </Button>
                  </div>
                )}
              </div>

              {/* Internal Notes */}
              <div className="border-t border-[#F5EBD3] pt-3 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#8C671D] m-0">
                  Internal Notes
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {(activeConv.internalNotes || []).length === 0 ? (
                    <p className="text-xs text-[#737373] m-0">No internal notes yet.</p>
                  ) : (
                    activeConv.internalNotes.map((n, i) => (
                      <div
                        key={i}
                        className="p-2 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5] text-xs"
                      >
                        <p className="m-0 text-[#262626]">{n.text}</p>
                        <span className="text-[10px] text-[#737373]">
                          {n.authorName || 'Team'} • {dayjs(n.createdAt).format('DD MMM, HH:mm')}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex gap-1.5">
                  <Input
                    size="small"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add internal note..."
                    onPressEnter={handleAddNote}
                  />
                  <Button
                    size="small"
                    icon={<MessageSquarePlus size={13} />}
                    loading={actionMutation.isPending}
                    onClick={handleAddNote}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create Lead Modal */}
      <Modal
        title="Create CRM Lead from Instagram"
        open={createLeadOpen}
        onCancel={() => setCreateLeadOpen(false)}
        onOk={handleCreateLeadSubmit}
        confirmLoading={leadMutation.isPending}
        destroyOnClose
      >
        <Form form={leadForm} layout="vertical" className="mt-3">
          <Form.Item name="name" label="Customer Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="phone" label="Phone Number">
              <Input placeholder="+91 9876543210" />
            </Form.Item>
            <Form.Item name="email" label="Email">
              <Input type="email" />
            </Form.Item>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="preferredLocation" label="Preferred Location">
              <Input placeholder="e.g. Whitefield" />
            </Form.Item>
            <Form.Item name="budgetMax" label="Max Budget">
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="preferredPropertyType" label="Property Type">
              <Select
                allowClear
                options={[
                  { value: 'Residential Plot', label: 'Residential Plot' },
                  { value: 'Villa', label: 'Villa' },
                  { value: 'Apartment', label: 'Apartment' },
                  { value: 'Commercial', label: 'Commercial' },
                  { value: 'Farm Land', label: 'Farm Land' },
                ]}
              />
            </Form.Item>
            <Form.Item name="priority" label="Priority">
              <Select
                options={[
                  { value: 'Hot', label: 'Hot' },
                  { value: 'Warm', label: 'Warm' },
                  { value: 'Cold', label: 'Cold' },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item name="notes" label="Notes">
            <TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Link Existing Lead Modal */}
      <Modal
        title="Link Existing CRM Lead"
        open={linkLeadOpen}
        onCancel={() => setLinkLeadOpen(false)}
        onOk={() => {
          if (!selectedExistingLeadId) {
            message.warning('Select a lead to link.');
            return;
          }
          leadMutation.mutate({ existingLeadId: selectedExistingLeadId });
        }}
        confirmLoading={leadMutation.isPending}
      >
        <div className="space-y-3 mt-2">
          <Input
            prefix={<Search size={14} className="text-[#737373]" />}
            placeholder="Search CRM leads by name, phone, or code..."
            value={leadSearch}
            onChange={(e) => setLeadSearch(e.target.value)}
          />
          <Select
            className="w-full"
            loading={searchingLeads}
            placeholder="Select matching lead..."
            value={selectedExistingLeadId}
            onChange={setSelectedExistingLeadId}
            options={(leadsSearchRes?.data || []).map((l) => ({
              value: l._id,
              label: `${l.name} (${l.phone || l.leadCode || l.status})`,
            }))}
          />
        </div>
      </Modal>
    </div>
  );
};

export default UnifiedInboxPage;
