import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  DatePicker,
  Drawer,
  Empty,
  Input,
  Modal,
  Pagination,
  Popconfirm,
  Progress,
  Segmented,
  Select,
  Skeleton,
  Space,
  Table,
  Tabs,
  Tag,
  message,
} from 'antd';
import {
  Film,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Search,
  LayoutGrid,
  List,
  Heart,
  MessageCircle,
  Calendar,
  Send,
  Save,
  Trash2,
  Eye,
  Edit3,
  Upload,
  Clock,
} from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { AccountSelector } from '../../components/instagram/AccountSelector';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import { CtaButtonBuilder } from '../../components/instagram/CtaButtonBuilder';
import instagramApi from '../../services/instagramApi';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

const QUICK_EMOJIS = ['🏡', '✨', '📍', '🔑', '📞', '🌿', '🏢', '💎'];
const QUICK_HASHTAGS = ['#RealEstate', '#LuxuryHomes', '#PropertyInvestment', '#DreamHome', '#LevoraLead'];

const STATUS_COLOR = {
  PUBLISHED: 'success',
  SCHEDULED: 'processing',
  DRAFT: 'default',
  PROCESSING: 'warning',
  PUBLISHING: 'warning',
  UPLOADING: 'warning',
  FAILED: 'error',
};

export const PostsReelsPage = () => {
  const queryClient = useQueryClient();

  const [accountId, setAccountId] = useState('');
  const [tab, setTab] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const [page, setPage] = useState(1);

  const [composerOpen, setComposerOpen] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [jobsDrawerOpen, setJobsDrawerOpen] = useState(false);

  // Composer State
  const [editingDraftId, setEditingDraftId] = useState(null);
  const [composerAccountId, setComposerAccountId] = useState('');
  const [mediaProductType, setMediaProductType] = useState('FEED');
  const [mediaType, setMediaType] = useState('IMAGE');
  const [mediaUrl, setMediaUrl] = useState('');
  const [localFilePath, setLocalFilePath] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [locationName, setLocationName] = useState('');
  const [scheduledAt, setScheduledAt] = useState(null);
  const [ctaUsageType, setCtaUsageType] = useState('NONE');
  const [ctaButtons, setCtaButtons] = useState([]);

  const { data: accountsRes } = useQuery({
    queryKey: ['instagram-accounts', false],
    queryFn: () => instagramApi.getAccounts(false),
  });
  const accounts = accountsRes?.data || [];
  const activeAccountId = accountId || accounts[0]?._id || '';

  const startDate = dateRange?.[0] ? dateRange[0].startOf('day').toISOString() : undefined;
  const endDate = dateRange?.[1] ? dateRange[1].endOf('day').toISOString() : undefined;

  const { data: mediaRes, isLoading, refetch } = useQuery({
    queryKey: ['instagram-media', accountId, tab, search, startDate, endDate, page],
    queryFn: () =>
      instagramApi.getMedia({
        ...(accountId ? { accountId } : {}),
        tab,
        ...(search ? { search } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
        page,
        limit: 12,
      }),
  });

  const { data: jobsRes, isLoading: loadingJobs } = useQuery({
    queryKey: ['instagram-publishing-jobs'],
    queryFn: () => instagramApi.getPublishingJobs(),
    enabled: jobsDrawerOpen,
  });

  const mediaList = mediaRes?.data || [];
  const summary = mediaRes?.summary || {};
  const pagination = mediaRes?.pagination || { total: 0, page: 1, limit: 12 };

  const syncMutation = useMutation({
    mutationFn: () =>
      instagramApi.syncMedia({ accountId: activeAccountId, limit: 25 }),
    onSuccess: (res) => {
      message.success(res?.message || 'Media synced from Instagram.');
      refetch();
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to sync media.');
    },
  });

  const draftMutation = useMutation({
    mutationFn: (payload) => instagramApi.saveMediaDraft(payload),
    onSuccess: (res) => {
      message.success(res?.message || 'Draft saved.');
      setComposerOpen(false);
      refetch();
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to save draft.');
    },
  });

  const publishMutation = useMutation({
    mutationFn: (payload) => instagramApi.publishMedia(payload),
    onSuccess: (res) => {
      message.success(res?.message || 'Publishing request submitted.');
      setComposerOpen(false);
      refetch();
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to publish media.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => instagramApi.deleteMedia(id),
    onSuccess: (res) => {
      message.success(res?.message || 'Deleted.');
      refetch();
    },
    onError: (err) => {
      message.error(err?.response?.data?.message || 'Failed to delete media.');
    },
  });

  const openNewComposer = () => {
    setEditingDraftId(null);
    setComposerAccountId(activeAccountId);
    setMediaProductType('FEED');
    setMediaType('IMAGE');
    setMediaUrl('');
    setLocalFilePath('');
    setMimeType('');
    setFileSize(0);
    setUploadPct(0);
    setCaption('');
    setLocationName('');
    setScheduledAt(null);
    setCtaUsageType('NONE');
    setCtaButtons([]);
    setComposerOpen(true);
  };

  const openEditDraft = (item) => {
    setEditingDraftId(item._id);
    setComposerAccountId(item.instagramAccountId?._id || item.instagramAccountId || activeAccountId);
    setMediaProductType(item.mediaProductType || 'FEED');
    setMediaType(item.mediaType || 'IMAGE');
    setMediaUrl(item.mediaUrl || '');
    setLocalFilePath(item.localFilePath || '');
    setMimeType(item.mimeType || '');
    setFileSize(item.fileSize || 0);
    setUploadPct(0);
    setCaption(item.caption || '');
    setLocationName(item.locationName || '');
    setScheduledAt(item.scheduledAt ? dayjs(item.scheduledAt) : null);
    setCtaUsageType(item.ctaLinkConfig?.usageType || 'NONE');
    setCtaButtons(
      item.ctaLinkConfig?.url
        ? [{ label: item.ctaLinkConfig.label || 'Link', url: item.ctaLinkConfig.url, type: 'web_url', enabled: true }]
        : []
    );
    setComposerOpen(true);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedImage = ['image/jpeg', 'image/png'];
    const allowedVideo = ['video/mp4', 'video/quicktime'];
    const isImage = allowedImage.includes(file.type);
    const isVideo = allowedVideo.includes(file.type);

    if (!isImage && !isVideo) {
      message.error('Only JPEG, PNG images and MP4, MOV videos are supported.');
      return;
    }
    if (isImage && file.size > 8 * 1024 * 1024) {
      message.error('Images must be 8 MB or smaller.');
      return;
    }
    if (isVideo && file.size > 100 * 1024 * 1024) {
      message.error('Videos must be 100 MB or smaller.');
      return;
    }

    setUploading(true);
    setUploadPct(10);
    try {
      const res = await instagramApi.uploadMediaFile(file, (evt) => {
        if (evt.total) {
          setUploadPct(Math.round((evt.loaded / evt.total) * 100));
        }
      });
      const uploaded = res?.data || {};
      setMediaUrl(uploaded.publicUrl || '');
      setLocalFilePath(uploaded.relativePath || '');
      setMimeType(uploaded.mimeType || file.type);
      setFileSize(uploaded.fileSize || file.size);
      setMediaType(uploaded.mediaType || (isVideo ? 'VIDEO' : 'IMAGE'));
      if (isVideo) {
        setMediaProductType('REELS');
      }
      message.success('Media uploaded successfully.');
    } catch (err) {
      message.error(err?.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const buildPayload = (includeSchedule = false) => {
    const firstBtn = ctaButtons.find((b) => b.enabled !== false);
    return {
      ...(editingDraftId ? { mediaId: editingDraftId } : {}),
      instagramAccountId: composerAccountId || activeAccountId,
      mediaType: mediaProductType === 'REELS' ? 'REELS' : mediaType,
      mediaProductType,
      caption,
      mediaUrl: mediaUrl.trim(),
      localFilePath: localFilePath || undefined,
      mimeType: mimeType || undefined,
      fileSize: fileSize || undefined,
      locationName: locationName.trim() || undefined,
      ctaLinkConfig: {
        usageType: ctaUsageType,
        label: firstBtn?.label || '',
        url: firstBtn?.url || '',
      },
      ...(includeSchedule && scheduledAt
        ? { scheduledAt: scheduledAt.toISOString() }
        : {}),
    };
  };

  const handleSaveDraft = () => {
    if (!composerAccountId && !activeAccountId) {
      message.error('Select an Instagram account.');
      return;
    }
    draftMutation.mutate(buildPayload(false));
  };

  const handlePublishOrSchedule = (isSchedule) => {
    if (!mediaUrl.trim()) {
      message.error('Upload a media file or enter a public media URL first.');
      return;
    }
    if (isSchedule && !scheduledAt) {
      message.error('Select a future date & time to schedule.');
      return;
    }
    publishMutation.mutate(buildPayload(isSchedule));
  };

  const columns = [
    {
      title: 'Media',
      key: 'media',
      width: 280,
      render: (_, item) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-[#0F172A] overflow-hidden flex items-center justify-center shrink-0">
            {item.thumbnailUrl || item.mediaUrl ? (
              <img
                src={item.thumbnailUrl || item.mediaUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon size={18} className="text-[#DEC07A]" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#262626] line-clamp-2 m-0">
              {item.caption || 'No caption'}
            </p>
            <span className="text-[10px] text-[#737373]">
              {item.mediaProductType || item.mediaType}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => (
        <Tag color={STATUS_COLOR[s] || 'default'} className="text-[10px] font-bold">
          {s}
        </Tag>
      ),
    },
    {
      title: 'Engagement',
      key: 'engagement',
      render: (_, item) => (
        <div className="flex items-center gap-3 text-xs text-[#525252]">
          <span className="inline-flex items-center gap-1">
            <Heart size={12} /> {item.likesCount ?? 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle size={12} /> {item.commentsCount ?? 0}
          </span>
        </div>
      ),
    },
    {
      title: 'Date',
      key: 'date',
      render: (_, item) => (
        <span className="text-xs text-[#525252]">
          {item.publishedAt
            ? dayjs(item.publishedAt).format('DD MMM YYYY, HH:mm')
            : item.scheduledAt
            ? `Sched: ${dayjs(item.scheduledAt).format('DD MMM, HH:mm')}`
            : dayjs(item.createdAt).format('DD MMM YYYY')}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, item) => (
        <Space size="small">
          <Button size="small" icon={<Eye size={13} />} onClick={() => setDetailItem(item)} />
          {item.source === 'CREATED_IN_CRM' && item.status !== 'PUBLISHED' && (
            <Button size="small" icon={<Edit3 size={13} />} onClick={() => openEditDraft(item)} />
          )}
          {item.source === 'CREATED_IN_CRM' && item.status !== 'PUBLISHED' && (
            <Popconfirm
              title="Delete this draft/post?"
              onConfirm={() => deleteMutation.mutate(item._id)}
              okButtonProps={{ danger: true }}
            >
              <Button size="small" danger icon={<Trash2 size={13} />} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Posts & Reels"
        subtitle="Browse synced Instagram media, create new posts or reels, save drafts, schedule, and publish."
        icon={Film}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <AccountSelector value={accountId} onChange={setAccountId} />
            <Button
              icon={<Clock size={14} />}
              onClick={() => setJobsDrawerOpen(true)}
            >
              Publishing Jobs
            </Button>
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
              disabled={accounts.length === 0}
              onClick={openNewComposer}
            >
              Create Post / Reel
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard title="Total Posts" value={summary.totalPosts ?? 0} loading={isLoading} />
        <StatCard title="Total Reels" value={summary.totalReels ?? 0} loading={isLoading} />
        <StatCard title="Scheduled" value={summary.scheduled ?? 0} loading={isLoading} />
        <StatCard title="Published" value={summary.published ?? 0} loading={isLoading} />
        <StatCard title="Drafts" value={summary.drafts ?? 0} loading={isLoading} />
        <StatCard
          title="Failed"
          value={summary.failed ?? 0}
          loading={isLoading}
          alert={(summary.failed ?? 0) > 0}
        />
      </div>

      {/* Filters & Tabs */}
      <div className="bg-white rounded-xl border border-[#E8E2D5] p-4 shadow-subtle space-y-3">
        <Tabs
          activeKey={tab}
          onChange={(k) => {
            setTab(k);
            setPage(1);
          }}
          items={[
            { key: 'all', label: 'All' },
            { key: 'posts', label: 'Posts' },
            { key: 'reels', label: 'Reels' },
            { key: 'scheduled', label: 'Scheduled' },
            { key: 'published', label: 'Published' },
            { key: 'drafts', label: 'Drafts' },
            { key: 'failed', label: 'Failed' },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              prefix={<Search size={14} className="text-[#737373]" />}
              placeholder="Search captions..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              allowClear
              className="w-full sm:w-64"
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

          <Segmented
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'grid', icon: <LayoutGrid size={14} />, label: 'Grid' },
              { value: 'list', icon: <List size={14} />, label: 'List' },
            ]}
          />
        </div>
      </div>

      {/* Media Gallery / Table */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-6">
          <Skeleton active paragraph={{ rows: 5 }} />
        </div>
      ) : mediaList.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-10">
          <Empty description="No Posts or Reels found for the selected filters." />
        </div>
      ) : viewMode === 'list' ? (
        <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-subtle overflow-hidden">
          <Table
            rowKey="_id"
            columns={columns}
            dataSource={mediaList}
            scroll={{ x: 750 }}
            pagination={{
              current: pagination.page,
              pageSize: pagination.limit,
              total: pagination.total,
              onChange: setPage,
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mediaList.map((item) => {
              const thumb = item.thumbnailUrl || item.mediaUrl;
              return (
                <div
                  key={item._id}
                  className="bg-white rounded-xl border border-[#E8E2D5] overflow-hidden shadow-subtle flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-square bg-[#0F172A] relative flex items-center justify-center overflow-hidden">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.caption || 'Instagram media'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon size={28} className="text-[#DEC07A]" />
                      )}
                      <Tag
                        color={STATUS_COLOR[item.status] || 'default'}
                        className="absolute top-2 left-2 m-0 text-[10px] font-bold"
                      >
                        {item.status}
                      </Tag>
                      <Tag className="absolute top-2 right-2 m-0 text-[10px] font-bold bg-black/70 text-white border-0">
                        {item.mediaProductType || item.mediaType}
                      </Tag>
                    </div>
                    <div className="p-3 space-y-1.5">
                      <p className="text-xs text-[#262626] line-clamp-2 m-0">
                        {item.caption || 'No caption'}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#737373]">
                        <span className="inline-flex items-center gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Heart size={11} /> {item.likesCount ?? 0}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageCircle size={11} /> {item.commentsCount ?? 0}
                          </span>
                        </span>
                        <span>
                          {dayjs(item.publishedAt || item.scheduledAt || item.createdAt).format(
                            'DD MMM'
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-3 py-2 border-t border-[#F5EBD3] bg-[#F8F8F6] flex items-center justify-between gap-1">
                    <Button
                      size="small"
                      icon={<Eye size={12} />}
                      onClick={() => setDetailItem(item)}
                    >
                      Details
                    </Button>
                    <div className="flex items-center gap-1">
                      {item.source === 'CREATED_IN_CRM' && item.status !== 'PUBLISHED' && (
                        <>
                          <Button
                            size="small"
                            icon={<Edit3 size={12} />}
                            onClick={() => openEditDraft(item)}
                          />
                          <Popconfirm
                            title="Delete this draft?"
                            onConfirm={() => deleteMutation.mutate(item._id)}
                            okButtonProps={{ danger: true }}
                          >
                            <Button size="small" danger icon={<Trash2 size={12} />} />
                          </Popconfirm>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {pagination.total > pagination.limit && (
            <div className="flex justify-center">
              <Pagination
                current={pagination.page}
                pageSize={pagination.limit}
                total={pagination.total}
                onChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Post or Reel Modal */}
      <Modal
        title={editingDraftId ? 'Edit Draft Post / Reel' : 'Create Instagram Post / Reel'}
        open={composerOpen}
        onCancel={() => setComposerOpen(false)}
        footer={null}
        width={820}
        destroyOnClose
      >
        <div className="space-y-4 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Account</label>
              <Select
                className="w-full"
                value={composerAccountId}
                onChange={setComposerAccountId}
                options={accounts.map((a) => ({
                  value: a._id,
                  label: `@${a.username}`,
                }))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Format</label>
              <Select
                className="w-full"
                value={mediaProductType}
                onChange={(val) => {
                  setMediaProductType(val);
                  if (val === 'REELS') setMediaType('REELS');
                }}
                options={[
                  { value: 'FEED', label: 'Feed Post' },
                  { value: 'REELS', label: 'Instagram Reel' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Media Type</label>
              <Select
                className="w-full"
                value={mediaType}
                onChange={setMediaType}
                options={[
                  { value: 'IMAGE', label: 'Image' },
                  { value: 'VIDEO', label: 'Video' },
                  { value: 'REELS', label: 'Reels Video' },
                ]}
              />
            </div>
          </div>

          {/* File Upload + URL */}
          <div className="rounded-lg border border-dashed border-[#DEC07A] bg-[#FCF8EF]/50 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F172A] text-[#DEC07A] text-xs font-bold cursor-pointer">
                <Upload size={14} />
                <span>{uploading ? 'Uploading...' : 'Upload Image / Video'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,video/mp4,video/quicktime"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
              <span className="text-[11px] text-[#737373]">
                JPEG/PNG &le; 8MB • MP4/MOV &le; 100MB
              </span>
            </div>
            {uploading && <Progress percent={uploadPct} size="small" />}
            <Input
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="Or paste public HTTPS media URL..."
            />
          </div>

          {/* Caption Editor */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="text-xs font-semibold">Caption</label>
              <div className="flex flex-wrap items-center gap-1">
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setCaption((c) => `${c}${em}`)}
                    className="px-1.5 py-0.5 text-xs rounded hover:bg-[#FCF8EF]"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
            <TextArea
              rows={4}
              maxLength={2200}
              showCount
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write your Instagram caption..."
            />
            <div className="flex flex-wrap gap-1 mt-1.5">
              {QUICK_HASHTAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setCaption((c) => `${c ? `${c} ` : ''}${tag}`)}
                  className="px-2 py-0.5 rounded-full text-[11px] bg-[#F8F8F6] border border-[#E8E2D5] text-[#8C671D] hover:bg-[#FCF8EF]"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Schedule Date & Time (Optional)
              </label>
              <DatePicker
                showTime
                value={scheduledAt}
                onChange={setScheduledAt}
                className="w-full"
                placeholder="Leave blank to publish immediately"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Link Usage Strategy
              </label>
              <Select
                className="w-full"
                value={ctaUsageType}
                onChange={setCtaUsageType}
                options={[
                  { value: 'NONE', label: 'No Link Reference' },
                  { value: 'COMMENT_TO_DM', label: 'Deliver via Comment-to-DM' },
                  { value: 'BIO_LINK_REFERENCE', label: 'Reference Link in Bio' },
                  { value: 'CAPTION_TEXT', label: 'Include URL in Caption' },
                ]}
              />
            </div>
          </div>

          <CtaButtonBuilder
            value={ctaButtons}
            onChange={setCtaButtons}
            mode="organic_post"
          />

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#E8E2D5]">
            <Button
              icon={<Save size={14} />}
              loading={draftMutation.isPending}
              onClick={handleSaveDraft}
            >
              Save as Draft
            </Button>
            {scheduledAt && (
              <Button
                icon={<Calendar size={14} />}
                loading={publishMutation.isPending}
                onClick={() => handlePublishOrSchedule(true)}
              >
                Schedule Post
              </Button>
            )}
            <Button
              type="primary"
              icon={<Send size={14} />}
              loading={publishMutation.isPending}
              onClick={() => handlePublishOrSchedule(false)}
            >
              Publish Now
            </Button>
          </div>
        </div>
      </Modal>

      {/* Media Details Modal */}
      <Modal
        title="Media Details"
        open={Boolean(detailItem)}
        onCancel={() => setDetailItem(null)}
        footer={null}
        width={560}
      >
        {detailItem && (
          <div className="space-y-3">
            {(detailItem.thumbnailUrl || detailItem.mediaUrl) && (
              <img
                src={detailItem.thumbnailUrl || detailItem.mediaUrl}
                alt="Media"
                className="w-full max-h-80 object-contain rounded-lg bg-[#0F172A]"
              />
            )}
            <div className="flex items-center gap-2">
              <Tag color={STATUS_COLOR[detailItem.status] || 'default'}>
                {detailItem.status}
              </Tag>
              <Tag>{detailItem.mediaProductType || detailItem.mediaType}</Tag>
            </div>
            <p className="text-xs text-[#262626] whitespace-pre-wrap">
              {detailItem.caption || 'No caption'}
            </p>
            {detailItem.lastError && (
              <Alert type="error" message={detailItem.lastError} showIcon />
            )}
            {detailItem.permalink && (
              <a
                href={detailItem.permalink}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#8C671D] underline"
              >
                View on Instagram
              </a>
            )}
          </div>
        )}
      </Modal>

      {/* Publishing Jobs Drawer */}
      <Drawer
        title="Publishing & Scheduling Jobs"
        open={jobsDrawerOpen}
        onClose={() => setJobsDrawerOpen(false)}
        width={480}
      >
        {loadingJobs ? (
          <Skeleton active />
        ) : (jobsRes?.data || []).length === 0 ? (
          <Empty description="No publishing jobs recorded yet." />
        ) : (
          <div className="space-y-2.5">
            {(jobsRes?.data || []).map((job) => (
              <div
                key={job._id}
                className="p-3 rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{job.mediaProductType}</span>
                  <Tag color={STATUS_COLOR[job.status] || 'default'}>{job.status}</Tag>
                </div>
                {job.scheduledAt && (
                  <p className="text-[11px] text-[#525252] m-0">
                    Scheduled: {dayjs(job.scheduledAt).format('DD MMM YYYY, HH:mm')}
                  </p>
                )}
                {job.lastError && (
                  <p className="text-[11px] text-rose-600 m-0">{job.lastError}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default PostsReelsPage;
