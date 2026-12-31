import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Empty,
  Input,
  Pagination,
  Popconfirm,
  Select,
  Skeleton,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  message,
} from 'antd';
import {
  MessageCircleCode,
  Search,
  RefreshCw,
  Save,
  Plus,
  Trash2,
  Film,
  Image as ImageIcon,
  Layers,
  ExternalLink,
  Edit3,
  Zap,
} from 'lucide-react';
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

export const CommentAutomationsPage = () => {
  const queryClient = useQueryClient();

  const [accountId, setAccountId] = useState('');
  const [mediaTab, setMediaTab] = useState('all'); // all | posts | reels
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaPage, setMediaPage] = useState(1);

  const [selectedMedia, setSelectedMedia] = useState(null); // null => ALL media
  const [selectedAutomationId, setSelectedAutomationId] = useState(null);
  const [sampleComment, setSampleComment] = useState('Interested! Please send price & brochure.');

  // Data Table Filters
  const [ruleSearch, setRuleSearch] = useState('');
  const [ruleStatusFilter, setRuleStatusFilter] = useState('ALL');

  // Form State
  const [name, setName] = useState('Comment-to-DM Lead Capture');
  const [status, setStatus] = useState('ACTIVE');
  const [matchType, setMatchType] = useState('CONTAINS');
  const [keywordsText, setKeywordsText] = useState('price, brochure, details, interested');
  const [exclusionText, setExclusionText] = useState('');
  const [messageFormat, setMessageFormat] = useState('button_template');
  const [messageText, setMessageText] = useState(
    'Hi {{name}}! Thanks for commenting on our post. Here are the project details:'
  );
  const [publicReplyEnabled, setPublicReplyEnabled] = useState(true);
  const [publicReplyText, setPublicReplyText] = useState(
    'Check your DM! We just sent you the details.'
  );
  const [ctaButtons, setCtaButtons] = useState([]);

  const { data: accountsRes } = useQuery({
    queryKey: ['instagram-accounts', false],
    queryFn: () => instagramApi.getAccounts(false),
  });
  const accounts = accountsRes?.data || [];
  const activeAccountId = accountId || accounts[0]?._id || '';

  // Left Column: Media Gallery
  const {
    data: mediaRes,
    isLoading: loadingMedia,
    refetch: refetchMedia,
  } = useQuery({
    queryKey: ['instagram-media-comment', activeAccountId, mediaTab, mediaSearch, mediaPage],
    queryFn: () =>
      instagramApi.getMedia({
        ...(activeAccountId ? { accountId: activeAccountId } : {}),
        tab: mediaTab,
        ...(mediaSearch ? { search: mediaSearch } : {}),
        page: mediaPage,
        limit: 8,
      }),
    enabled: Boolean(activeAccountId),
  });

  // Existing Comment Automations
  const { data: autoRes, isLoading: loadingAutos } = useQuery({
    queryKey: ['instagram-automations', 'COMMENT', activeAccountId],
    queryFn: () =>
      instagramApi.getAutomations({
        type: 'COMMENT',
        ...(activeAccountId ? { accountId: activeAccountId } : {}),
        limit: 50,
      }),
  });

  const mediaList = mediaRes?.data || [];
  const mediaPagination = mediaRes?.pagination || { total: 0, page: 1, limit: 8 };
  const automations = autoRes?.data || [];

  const syncMutation = useMutation({
    mutationFn: () =>
      instagramApi.syncMedia({ accountId: activeAccountId, limit: 25 }),
    onSuccess: (res) => {
      message.success(res?.message || 'Synced Instagram media.');
      refetchMedia();
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to sync media.');
    },
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id
        ? instagramApi.updateAutomation(id, payload)
        : instagramApi.createAutomation(payload),
    onSuccess: (res) => {
      message.success(res?.message || 'Comment automation saved.');
      setSelectedAutomationId(res?.data?._id || null);
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
      queryClient.invalidateQueries({ queryKey: ['instagram-overview'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to save automation.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => instagramApi.deleteAutomation(id),
    onSuccess: (_, deletedId) => {
      message.success('Automation deleted successfully.');
      if (selectedAutomationId === deletedId) {
        handleNewAutomation();
      }
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
      queryClient.invalidateQueries({ queryKey: ['instagram-overview'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to delete automation.');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status: nextStatus }) =>
      instagramApi.toggleAutomation(id, nextStatus),
    onSuccess: (res, vars) => {
      message.success(
        vars.status === 'ACTIVE'
          ? 'Automation set to Active.'
          : 'Automation set to Inactive (Paused).'
      );
      if (selectedAutomationId === vars.id) {
        setStatus(res?.data?.status || vars.status);
      }
      queryClient.invalidateQueries({ queryKey: ['instagram-automations'] });
      queryClient.invalidateQueries({ queryKey: ['instagram-overview'] });
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to update automation status.');
    },
  });

  const filteredAutomations = useMemo(() => {
    const q = ruleSearch.trim().toLowerCase();
    return automations.filter((item) => {
      if (ruleStatusFilter !== 'ALL' && item.status !== ruleStatusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.name,
        item.triggers?.mediaCaption,
        item.response?.messageText,
        ...(item.triggers?.keywords || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [automations, ruleSearch, ruleStatusFilter]);

  const activeRuleCount = useMemo(
    () => automations.filter((a) => a.status === 'ACTIVE').length,
    [automations]
  );
  const inactiveRuleCount = useMemo(
    () => automations.filter((a) => a.status !== 'ACTIVE').length,
    [automations]
  );

  const automationColumns = [
    {
      title: 'Automation Rule',
      key: 'name',
      width: 220,
      render: (_, record) => (
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => {
              loadAutomationIntoForm(record);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-left text-xs font-bold text-[#182230] hover:text-[#8C671D] transition-colors line-clamp-1 p-0 bg-transparent border-0 cursor-pointer"
          >
            {record.name}
          </button>
          <p className="text-[11px] text-[#737373] line-clamp-1 m-0 mt-0.5">
            {record.response?.messageText || '—'}
          </p>
        </div>
      ),
    },
    {
      title: 'Post / Reel Target',
      key: 'target',
      width: 230,
      render: (_, record) => {
        const isAll = !record.triggers?.mediaId || record.triggers.mediaId === 'ALL';
        if (isAll) {
          return (
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-[#FCF8EF] border border-[#DEC07A]/60 flex items-center justify-center shrink-0">
                <Layers size={16} className="text-[#8C671D]" />
              </div>
              <div className="min-w-0">
                <Tag color="gold" className="m-0 text-[10px] font-bold">
                  ALL POSTS &amp; REELS
                </Tag>
              </div>
            </div>
          );
        }
        return (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#0F172A] overflow-hidden flex items-center justify-center shrink-0 border border-[#E8E2D5]">
              {record.triggers?.mediaThumbnailUrl ? (
                <img
                  src={record.triggers.mediaThumbnailUrl}
                  alt="Target media"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Film size={15} className="text-[#DEC07A]" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#262626] line-clamp-1 m-0">
                {record.triggers?.mediaCaption || 'Selected Media'}
              </p>
              <Tag
                color={record.triggers?.mediaType === 'REELS' ? 'purple' : 'blue'}
                className="m-0 mt-0.5 text-[9px] font-bold"
              >
                {record.triggers?.mediaType || 'POST'}
              </Tag>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Trigger & Keywords',
      key: 'triggers',
      width: 210,
      render: (_, record) => {
        const kws = record.triggers?.keywords || [];
        return (
          <div className="space-y-1">
            <Tag className="m-0 text-[9px] font-bold uppercase bg-[#F8F8F6] border-[#E8E2D5] text-[#525252]">
              {record.triggers?.matchType || 'CONTAINS'}
            </Tag>
            <div className="flex flex-wrap gap-1">
              {kws.length === 0 ? (
                <span className="text-[11px] text-[#94A3B8]">Any comment</span>
              ) : (
                kws.slice(0, 3).map((kw) => (
                  <Tag key={kw} color="default" className="m-0 text-[10px]">
                    {kw}
                  </Tag>
                ))
              )}
              {kws.length > 3 && (
                <Tag className="m-0 text-[10px]">+{kws.length - 3}</Tag>
              )}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Stats',
      key: 'stats',
      width: 145,
      render: (_, record) => (
        <div className="text-[11px] text-[#525252] space-y-0.5">
          <div>
            Triggered: <strong className="text-[#182230]">{record.stats?.triggeredCount ?? 0}</strong>
          </div>
          <div>
            DMs Sent: <strong className="text-emerald-700">{record.stats?.sentCount ?? 0}</strong>
          </div>
          <div>
            Leads: <strong className="text-[#8C671D]">{record.stats?.leadsGeneratedCount ?? 0}</strong>
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      render: (_, record) => {
        const isActive = record.status === 'ACTIVE';
        const isUpdating =
          toggleStatusMutation.isPending &&
          toggleStatusMutation.variables?.id === record._id;
        return (
          <div className="flex items-center gap-2">
            <Switch
              size="small"
              checked={isActive}
              loading={isUpdating}
              onChange={(checked) =>
                toggleStatusMutation.mutate({
                  id: record._id,
                  status: checked ? 'ACTIVE' : 'PAUSED',
                })
              }
            />
            <Tag
              color={isActive ? 'success' : record.status === 'DRAFT' ? 'default' : 'warning'}
              className="m-0 text-[10px] font-bold"
            >
              {isActive ? 'ACTIVE' : record.status === 'DRAFT' ? 'DRAFT' : 'INACTIVE'}
            </Tag>
          </div>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 110,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit Automation">
            <Button
              size="small"
              icon={<Edit3 size={13} />}
              onClick={() => {
                loadAutomationIntoForm(record);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete this automation?"
            description="This will permanently remove this Post / Reel automation rule."
            onConfirm={() => deleteMutation.mutate(record._id)}
            okText="Delete"
            okButtonProps={{ danger: true, loading: deleteMutation.isPending }}
            cancelText="Cancel"
          >
            <Tooltip title="Delete Automation">
              <Button size="small" danger icon={<Trash2 size={13} />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const loadAutomationIntoForm = (auto) => {
    setSelectedAutomationId(auto._id);
    setName(auto.name || '');
    setStatus(auto.status || 'ACTIVE');
    setMatchType(auto.triggers?.matchType || 'CONTAINS');
    setKeywordsText((auto.triggers?.keywords || []).join(', '));
    setExclusionText((auto.triggers?.exclusionKeywords || []).join(', '));
    setMessageFormat(auto.response?.messageFormat || 'button_template');
    setMessageText(auto.response?.messageText || '');
    setPublicReplyEnabled(Boolean(auto.response?.publicReplyEnabled));
    setPublicReplyText(auto.response?.publicReplyText || '');
    setCtaButtons(auto.response?.ctaButtons || []);
    if (auto.triggers?.mediaId && auto.triggers.mediaId !== 'ALL') {
      const found = mediaList.find(
        (m) => m.igMediaId === auto.triggers.mediaId || m._id === auto.triggers.mediaId
      );
      if (found) setSelectedMedia(found);
    } else {
      setSelectedMedia(null);
    }
  };

  const handleNewAutomation = () => {
    setSelectedAutomationId(null);
    setName(
      selectedMedia
        ? `Comment Reply - ${(selectedMedia.caption || 'Post').slice(0, 28)}`
        : 'Comment-to-DM Lead Capture'
    );
    setStatus('ACTIVE');
    setMatchType('CONTAINS');
    setKeywordsText('price, brochure, details');
    setExclusionText('');
    setMessageFormat('button_template');
    setMessageText('Hi {{name}}! Thanks for commenting. Here are the project details:');
    setPublicReplyEnabled(true);
    setPublicReplyText('Check your DM! We just sent you the details.');
    setCtaButtons([]);
  };

  const handleSave = () => {
    if (!activeAccountId) {
      message.error('Please select or connect an Instagram account first.');
      return;
    }
    if (!name.trim()) {
      message.error('Automation name is required.');
      return;
    }
    if (!messageText.trim()) {
      message.error('Private DM response text is required.');
      return;
    }

    const payload = {
      instagramAccountId: activeAccountId,
      name: name.trim(),
      type: 'COMMENT',
      status,
      triggers: {
        matchType,
        keywords: parseKeywords(keywordsText),
        exclusionKeywords: parseKeywords(exclusionText),
        mediaId: selectedMedia?.igMediaId || 'ALL',
        mediaCaption: selectedMedia?.caption || '',
        mediaThumbnailUrl: selectedMedia?.thumbnailUrl || selectedMedia?.mediaUrl || '',
        mediaType: selectedMedia?.mediaType || 'ALL',
      },
      response: {
        messageFormat,
        messageText: messageText.trim(),
        publicReplyEnabled,
        publicReplyText: publicReplyEnabled ? publicReplyText.trim() : '',
        ctaButtons,
      },
      leadQualification: {
        enabled: true,
        autoCreateLead: true,
      },
    };

    saveMutation.mutate({ id: selectedAutomationId, payload });
  };

  const doesSampleMatch = useMemo(() => {
    if (matchType === 'ANY') return true;
    const kws = parseKeywords(keywordsText).map((k) => k.toLowerCase());
    const txt = sampleComment.toLowerCase();
    if (kws.length === 0) return false;
    return matchType === 'EXACT'
      ? kws.some((k) => k === txt.trim())
      : kws.some((k) => txt.includes(k));
  }, [matchType, keywordsText, sampleComment]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comment Automations"
        subtitle="Trigger private DMs and optional public replies when users comment on your Posts or Reels."
        icon={MessageCircleCode}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <AccountSelector
              value={activeAccountId}
              onChange={(val) => {
                setAccountId(val);
                setSelectedMedia(null);
              }}
              allowAll={false}
            />
            <Button
              icon={<RefreshCw size={14} className={syncMutation.isPending ? 'animate-spin' : ''} />}
              loading={syncMutation.isPending}
              disabled={!activeAccountId}
              onClick={() => syncMutation.mutate()}
            >
              Sync Media
            </Button>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              onClick={handleNewAutomation}
            >
              New Rule
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {/* <Alert
        type="info"
        showIcon
        message="Meta Private-Reply Policy"
        description="Meta allows one Private Reply DM per eligible comment within 7 days of the comment. Once the user replies in DM, the standard 24-hour messaging window opens."
      /> */}

      {/* Three-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Media Gallery */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E8E2D5] p-4 shadow-subtle space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#262626] m-0">
              Posts & Reels Gallery
            </h3>
            <Button
              size="small"
              type={!selectedMedia ? 'primary' : 'default'}
              onClick={() => setSelectedMedia(null)}
            >
              All Media
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Input
              size="small"
              prefix={<Search size={13} className="text-[#737373]" />}
              placeholder="Search captions..."
              value={mediaSearch}
              onChange={(e) => {
                setMediaSearch(e.target.value);
                setMediaPage(1);
              }}
              allowClear
            />
            <Select
              size="small"
              value={mediaTab}
              onChange={(val) => {
                setMediaTab(val);
                setMediaPage(1);
              }}
              className="w-28 shrink-0"
              options={[
                { value: 'all', label: 'All' },
                { value: 'posts', label: 'Posts' },
                { value: 'reels', label: 'Reels' },
              ]}
            />
          </div>

          {loadingMedia ? (
            <Skeleton active paragraph={{ rows: 5 }} />
          ) : mediaList.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No synced media found. Click Sync Media above."
            />
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {mediaList.map((m) => {
                const isSelected = selectedMedia?._id === m._id;
                const thumb = m.thumbnailUrl || m.mediaUrl;
                return (
                  <button
                    key={m._id}
                    type="button"
                    onClick={() => setSelectedMedia(m)}
                    className={`text-left rounded-lg border overflow-hidden transition-all ${
                      isSelected
                        ? 'border-[#B88A2E] ring-2 ring-[#DEC07A]/60 bg-[#FCF8EF]'
                        : 'border-[#E8E2D5] hover:border-[#CCA34A] bg-white'
                    }`}
                  >
                    <div className="aspect-square bg-[#0F172A] relative flex items-center justify-center overflow-hidden">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={m.caption || 'Instagram media'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon size={24} className="text-[#DEC07A]" />
                      )}
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/65 text-white text-[10px] font-bold flex items-center gap-1">
                        {m.mediaProductType === 'REELS' || m.mediaType === 'REELS' ? (
                          <Film size={10} />
                        ) : (
                          <Layers size={10} />
                        )}
                        {m.mediaProductType || m.mediaType}
                      </span>
                    </div>
                    <div className="p-2">
                      <p className="text-[11px] text-[#262626] font-medium line-clamp-2 m-0">
                        {m.caption || 'No caption'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {mediaPagination.total > mediaPagination.limit && (
            <div className="flex justify-center pt-1">
              <Pagination
                size="small"
                current={mediaPage}
                pageSize={mediaPagination.limit}
                total={mediaPagination.total}
                onChange={(p) => setMediaPage(p)}
                showSizeChanger={false}
              />
            </div>
          )}
        </div>

        {/* CENTER COLUMN: Automation Configuration */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E8E2D5] p-5 shadow-subtle space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F5EBD3]">
            <div>
              <h3 className="text-sm font-bold text-[#262626] m-0">
                {selectedAutomationId ? 'Edit Comment Rule' : 'Configure Comment Rule'}
              </h3>
              <p className="text-[11px] text-[#737373] m-0">
                Target:{' '}
                <strong>
                  {selectedMedia
                    ? `Selected ${selectedMedia.mediaProductType || 'Post'}`
                    : 'All Posts & Reels'}
                </strong>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={status === 'ACTIVE'}
                checkedChildren="Active"
                unCheckedChildren="Paused"
                onChange={(c) => setStatus(c ? 'ACTIVE' : 'PAUSED')}
              />
              {selectedAutomationId && (
                <Popconfirm
                  title="Delete this comment automation?"
                  onConfirm={() => deleteMutation.mutate(selectedAutomationId)}
                  okButtonProps={{ danger: true }}
                >
                  <Button size="small" danger icon={<Trash2 size={13} />} />
                </Popconfirm>
              )}
            </div>
          </div>

          {/* Saved Comment Rules Switcher */}
          {!loadingAutos && automations.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#737373] mb-1">
                Load Existing Comment Rule
              </label>
              <Select
                allowClear
                placeholder="Select a saved rule to edit..."
                value={selectedAutomationId}
                onChange={(val) => {
                  if (!val) {
                    handleNewAutomation();
                  } else {
                    const found = automations.find((a) => a._id === val);
                    if (found) loadAutomationIntoForm(found);
                  }
                }}
                className="w-full"
                options={automations.map((a) => ({
                  value: a._id,
                  label: `${a.name} (${a.status})`,
                }))}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              Automation Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Reel Brochure Auto-DM"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                Keyword Condition
              </label>
              <Select
                value={matchType}
                onChange={setMatchType}
                className="w-full"
                options={[
                  { value: 'CONTAINS', label: 'Contains Keyword' },
                  { value: 'EXACT', label: 'Exact Match' },
                  { value: 'ANY', label: 'Any Comment' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                DM Format
              </label>
              <Select
                value={messageFormat}
                onChange={setMessageFormat}
                className="w-full"
                options={[
                  { value: 'button_template', label: 'Button Template' },
                  { value: 'generic_template', label: 'Generic Template' },
                  { value: 'text_with_links', label: 'Text with Links' },
                ]}
              />
            </div>
          </div>

          {matchType !== 'ANY' && (
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                Trigger Keywords (comma-separated)
              </label>
              <Input
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="price, brochure, link, info"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              Exclusion Keywords (optional)
            </label>
            <Input
              value={exclusionText}
              onChange={(e) => setExclusionText(e.target.value)}
              placeholder="spam, bot"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              Private DM Response
            </label>
            <TextArea
              rows={3}
              maxLength={1000}
              showCount
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
            />
          </div>

          <div className="rounded-lg border border-[#E8E2D5] p-3 bg-[#F8F8F6] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#262626]">
                Public Comment Reply
              </span>
              <Switch
                size="small"
                checked={publicReplyEnabled}
                onChange={setPublicReplyEnabled}
              />
            </div>
            {publicReplyEnabled && (
              <Input
                value={publicReplyText}
                onChange={(e) => setPublicReplyText(e.target.value)}
                maxLength={500}
                placeholder="Check your DM! We sent the details."
              />
            )}
          </div>

          <CtaButtonBuilder
            value={ctaButtons}
            onChange={setCtaButtons}
            messageFormat={messageFormat}
            mode="messaging"
            previewText={messageText}
          />

          <Button
            type="primary"
            block
            size="large"
            icon={<Save size={15} />}
            loading={saveMutation.isPending}
            onClick={handleSave}
          >
            Save Automation
          </Button>
        </div>

        {/* RIGHT COLUMN: Live Preview */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-[#E8E2D5] p-4 shadow-subtle space-y-4">
          <h3 className="text-sm font-bold text-[#262626] m-0">
            Interactive Preview
          </h3>

          {/* Selected Media Card */}
          <div className="rounded-lg border border-[#E8E2D5] overflow-hidden bg-[#F8F8F6]">
            {selectedMedia ? (
              <>
                <div className="aspect-video bg-[#0F172A] flex items-center justify-center overflow-hidden">
                  {selectedMedia.thumbnailUrl || selectedMedia.mediaUrl ? (
                    <img
                      src={selectedMedia.thumbnailUrl || selectedMedia.mediaUrl}
                      alt="Selected media"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={24} className="text-[#DEC07A]" />
                  )}
                </div>
                <div className="p-2.5 text-xs text-[#525252] line-clamp-3">
                  {selectedMedia.caption || 'No caption'}
                </div>
              </>
            ) : (
              <div className="p-4 text-center text-xs text-[#737373]">
                Applies to <strong>All Posts & Reels</strong> on this account.
              </div>
            )}
          </div>

          {/* Example Customer Comment */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737373]">
              Test Customer Comment
            </label>
            <Input
              size="small"
              value={sampleComment}
              onChange={(e) => setSampleComment(e.target.value)}
            />
            <div>
              <Tag color={doesSampleMatch ? 'success' : 'default'} className="text-[10px]">
                {doesSampleMatch ? 'Matches Trigger' : 'Does Not Match Trigger'}
              </Tag>
            </div>
          </div>

          {/* Public Reply Preview */}
          {publicReplyEnabled && doesSampleMatch && (
            <div className="rounded-lg border border-[#E8E2D5] p-2.5 bg-[#FCF8EF]/50 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#8C671D]">
                Public Comment Reply
              </span>
              <p className="text-xs text-[#262626] m-0">{publicReplyText}</p>
            </div>
          )}

          {/* Private DM + CTA Preview */}
          {doesSampleMatch && (
            <div className="rounded-xl border border-[#E8E2D5] bg-[#F8F8F6] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0F172A] text-[#DEC07A] text-[10px] font-bold uppercase">
                Private Reply DM Preview
              </div>
              <div className="p-3 text-xs text-[#262626] whitespace-pre-wrap">
                {messageText}
              </div>
              {ctaButtons.filter((b) => b.enabled !== false).length > 0 && (
                <div className="border-t border-[#E8E2D5] bg-white divide-y divide-[#E8E2D5]">
                  {ctaButtons
                    .filter((b) => b.enabled !== false)
                    .slice(0, messageFormat === 'text_with_links' ? 4 : 3)
                    .map((btn, i) => (
                      <div
                        key={i}
                        className="px-3 py-2 text-center text-xs font-semibold text-[#8C671D] flex items-center justify-center gap-1"
                      >
                        <span>{btn.label}</span>
                        <ExternalLink size={11} />
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Configured Posts & Reels Automations Data Table */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-subtle overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E8E2D5] bg-[#FCF8EF]/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F172A] flex items-center justify-center shrink-0">
              <Zap size={17} className="text-[#DEC07A]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#182230] m-0">
                Posts &amp; Reels Automations
              </h3>
              <p className="text-[11px] text-[#737373] m-0">
                Manage, activate/deactivate, edit, or delete all configured post and reel comment automations.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Tag color="default" className="m-0 text-[11px] font-bold px-2.5 py-0.5">
              Total: {automations.length}
            </Tag>
            <Tag color="success" className="m-0 text-[11px] font-bold px-2.5 py-0.5">
              Active: {activeRuleCount}
            </Tag>
            <Tag color="warning" className="m-0 text-[11px] font-bold px-2.5 py-0.5">
              Inactive: {inactiveRuleCount}
            </Tag>
          </div>
        </div>

        <div className="px-5 py-3 border-b border-[#F0EAE0] flex flex-wrap items-center justify-between gap-3">
          <Input
            prefix={<Search size={14} className="text-[#737373]" />}
            placeholder="Search rule name, caption, keyword..."
            value={ruleSearch}
            onChange={(e) => setRuleSearch(e.target.value)}
            allowClear
            className="w-full sm:w-72"
          />
          <Select
            value={ruleStatusFilter}
            onChange={setRuleStatusFilter}
            className="w-44"
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'PAUSED', label: 'Inactive (Paused)' },
              { value: 'DRAFT', label: 'Draft' },
            ]}
          />
        </div>

        <Table
          rowKey="_id"
          loading={loadingAutos}
          columns={automationColumns}
          dataSource={filteredAutomations}
          scroll={{ x: 960 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '20', '50'],
            showTotal: (total) => `${total} automation${total === 1 ? '' : 's'}`,
          }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No Post or Reel automations configured yet. Create one above."
              />
            ),
          }}
          rowClassName={(record) =>
            record._id === selectedAutomationId
              ? 'bg-[#FCF8EF]'
              : record.status !== 'ACTIVE'
                ? 'opacity-80'
                : ''
          }
        />
      </div>
    </div>
  );
};

export default CommentAutomationsPage;
