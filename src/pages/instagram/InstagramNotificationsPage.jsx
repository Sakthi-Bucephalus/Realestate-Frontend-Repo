import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Dropdown,
  Empty,
  Pagination,
  Select,
  Skeleton,
  Tag,
  message,
} from 'antd';
import { Bell, CheckCheck, CheckCircle, ExternalLink } from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import instagramApi from '../../services/instagramApi';

export const InstagramNotificationsPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['instagram-notifications', unreadOnly, page],
    queryFn: () =>
      instagramApi.getNotifications({
        unreadOnly,
        page,
        limit: 20,
      }),
  });

  const { data: previewRes } = useQuery({
    queryKey: ['instagram-notifications-bell'],
    queryFn: () => instagramApi.getNotifications({ limit: 5 }),
    refetchInterval: 30000,
  });

  const notifications = data?.data || [];
  const unreadCount = data?.unreadCount ?? previewRes?.unreadCount ?? 0;
  const pagination = data?.pagination || { total: 0, page: 1, limit: 20 };

  const markReadMutation = useMutation({
    mutationFn: (id) => instagramApi.markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instagram-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['instagram-notifications-bell'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => instagramApi.markAllNotificationsRead(),
    onSuccess: (res) => {
      message.success(res?.message || 'All notifications marked as read.');
      queryClient.invalidateQueries({ queryKey: ['instagram-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['instagram-notifications-bell'] });
    },
  });

  const bellDropdown = (
    <div className="w-80 bg-white rounded-xl border border-[#E8E2D5] shadow-gold-lg overflow-hidden">
      <div className="px-3.5 py-2.5 bg-[#FCF8EF] border-b border-[#E8E2D5] flex items-center justify-between">
        <span className="text-xs font-bold text-[#8C671D]">
          Instagram Alerts ({unreadCount})
        </span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllMutation.mutate()}
            className="text-[11px] font-semibold text-[#B88A2E] hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>
      <div className="max-h-64 overflow-y-auto divide-y divide-[#F5EBD3]">
        {(previewRes?.data || []).length === 0 ? (
          <div className="p-4 text-center text-xs text-[#737373]">
            No Instagram notifications
          </div>
        ) : (
          (previewRes?.data || []).map((n) => (
            <div
              key={n._id}
              onClick={() => {
                if (!n.isRead) markReadMutation.mutate(n._id);
                if (n.linkUrl) navigate(n.linkUrl);
              }}
              className={`p-3 text-xs cursor-pointer hover:bg-[#FCF8EF] ${
                !n.isRead ? 'bg-[#FCF8EF]/50' : ''
              }`}
            >
              <div className="font-bold text-[#262626] truncate">{n.title}</div>
              <div className="text-[11px] text-[#737373] line-clamp-2">{n.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instagram Notifications"
        subtitle="Alerts for new Instagram leads, automation failures, token expiry, and publishing events."
        icon={Bell}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <Dropdown dropdownRender={() => bellDropdown} trigger={['click']}>
              <Button>
                <Badge count={unreadCount} size="small" offset={[6, -2]}>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Bell size={14} /> Quick Preview
                  </span>
                </Badge>
              </Button>
            </Dropdown>
            <Select
              value={unreadOnly ? 'unread' : 'all'}
              onChange={(val) => {
                setUnreadOnly(val === 'unread');
                setPage(1);
              }}
              className="w-36"
              options={[
                { value: 'all', label: 'All Alerts' },
                { value: 'unread', label: 'Unread Only' },
              ]}
            />
            <Button
              type="primary"
              icon={<CheckCheck size={14} />}
              disabled={unreadCount === 0}
              loading={markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
            >
              Mark All as Read
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Failed to load notifications"
          description={error?.response?.data?.message || error?.message}
        />
      )}

      <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-subtle overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <Skeleton active paragraph={{ rows: 5 }} />
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-10">
            <Empty description="No Instagram notifications found." />
          </div>
        ) : (
          <div className="divide-y divide-[#F5EBD3]">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  !n.isRead ? 'bg-[#FCF8EF]/60' : 'bg-white'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#B88A2E] inline-block" />
                    )}
                    <span className="text-sm font-bold text-[#262626]">{n.title}</span>
                    <Tag className="text-[10px] m-0">{n.type}</Tag>
                  </div>
                  <p className="text-xs text-[#525252] m-0">{n.message}</p>
                  <span className="text-[11px] text-[#737373] block">
                    {dayjs(n.createdAt).format('DD MMM YYYY, HH:mm')}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!n.isRead && (
                    <Button
                      size="small"
                      icon={<CheckCircle size={13} />}
                      onClick={() => markReadMutation.mutate(n._id)}
                    >
                      Mark Read
                    </Button>
                  )}
                  {n.linkUrl && (
                    <Button
                      size="small"
                      type="primary"
                      icon={<ExternalLink size={13} />}
                      onClick={() => navigate(n.linkUrl)}
                    >
                      Open
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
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
  );
};

export default InstagramNotificationsPage;
