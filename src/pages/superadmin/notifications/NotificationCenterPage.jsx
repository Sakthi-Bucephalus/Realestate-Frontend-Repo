import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { useSuperAdminNotifications } from '../../../context/SuperAdminNotificationContext';
import { formatDateIST } from '../../../utils/assetUrl';
import {
  Bell,
  CheckCheck,
  Check,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Select, Spin, message } from 'antd';

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'payment_request', label: 'Payment Requests' },
  { value: 'payment_approved', label: 'Payment Approved' },
  { value: 'payment_rejected', label: 'Payment Rejected' },
  { value: 'registration', label: 'Owner Registrations' },
  { value: 'subscription_expiry', label: 'Subscription Expiry' },
  { value: 'account_status', label: 'Account Blocking' },
  { value: 'system_alert', label: 'System Alerts' },
];

export const NotificationCenterPage = () => {
  const navigate = useNavigate();
  const { unreadCount, markAsRead, markAllAsRead } = useSuperAdminNotifications();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [unreadOnly, setUnreadOnly] = useState('false');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });

  const fetchList = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          category,
          unreadOnly,
        });
        const res = await superAdminApi.get(`/notifications?${params.toString()}`);
        if (res.data.success) {
          setItems(res.data.data || []);
          setPagination(res.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
        }
      } catch {
        message.error('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, category, unreadOnly]
  );

  useEffect(() => {
    fetchList(1);
  }, [category, unreadOnly]);

  const handleMarkOne = async (n) => {
    if (!n.isRead) {
      await markAsRead(n._id);
      setItems((prev) => prev.map((item) => (item._id === n._id ? { ...item, isRead: true } : item)));
    }
    if (n.linkUrl) {
      navigate(n.linkUrl);
    }
  };

  const handleMarkAll = async () => {
    await markAllAsRead();
    setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
    message.success('All notifications marked as read');
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Notification Center</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Persistent real-time platform alerts, payment requests, registrations, and subscription events ({unreadCount} unread)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100 text-xs font-bold flex items-center gap-1.5"
            >
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </button>
          )}
          <button
            onClick={() => fetchList(pagination.page)}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Select
            value={category}
            onChange={setCategory}
            className="w-48 font-semibold"
            options={CATEGORY_OPTIONS}
          />
          <Select
            value={unreadOnly}
            onChange={setUnreadOnly}
            className="w-40 font-semibold"
            options={[
              { value: 'false', label: 'All Notifications' },
              { value: 'true', label: 'Unread Only' },
            ]}
          />
        </div>
        <span className="text-xs text-slate-500 font-semibold">
          {pagination.total} total notification(s)
        </span>
      </div>

      {/* Notifications List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100">
        {loading ? (
          <div className="py-16 text-center"><Spin /></div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-700 m-0">No notifications matching filter</p>
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n._id}
              onClick={() => handleMarkOne(n)}
              className={`p-4 flex items-start justify-between gap-4 cursor-pointer transition-colors hover:bg-amber-50/40 ${
                !n.isRead ? 'bg-amber-50/30 border-l-4 border-l-amber-500' : ''
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-slate-900">{n.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                    {(n.category || 'alert').replace(/_/g, ' ')}
                  </span>
                  {!n.isRead && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                      NEW
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 m-0">{n.message}</p>
                <div className="text-[11px] text-slate-400">
                  {formatDateIST(n.createdAt, true)}
                  {n.organizationId?.name ? ` • ${n.organizationId.name}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(n._id);
                      setItems((prev) => prev.map((it) => (it._id === n._id ? { ...it, isRead: true } : it)));
                    }}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                    title="Mark as read"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
                {n.linkUrl && (
                  <span className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </div>
          ))
        )}

        <div className="p-4 bg-slate-50/70 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchList(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchList(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
