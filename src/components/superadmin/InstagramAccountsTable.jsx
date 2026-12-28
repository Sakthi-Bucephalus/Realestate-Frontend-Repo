import React, { useState } from 'react';
import { Modal, Spin, Tag } from 'antd';
import {
  Eye,
  Instagram,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import superAdminApi from '../../services/superAdminApi';
import { formatDateIST } from '../../utils/assetUrl';

export const InstagramAvatar = ({ src, username = '', name = '', size = 'md' }) => {
  const [imgError, setImgError] = useState(false);
  const sizeClass =
    size === 'lg' ? 'w-14 h-14 text-lg' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';

  const initials = (username || name || 'IG').replace(/^@/, '').charAt(0).toUpperCase();

  return (
    <div
      className={`p-[2px] rounded-full bg-gradient-to-tr from-[#fdf497] via-[#d6249f] to-[#285AEB] shrink-0 inline-flex items-center justify-center`}
    >
      <div
        className={`${sizeClass} rounded-full bg-slate-900 text-white font-bold flex items-center justify-center overflow-hidden border-2 border-white`}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={username ? `@${username}` : 'Instagram profile'}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
    </div>
  );
};

export const InstagramAccountsTable = ({
  accounts = [],
  loading = false,
  pagination = null,
  onPageChange = null,
  emptyTitle = 'No connected Instagram accounts found',
  emptySubtitle = 'Accounts connected by Owners will appear here with their profile pictures.',
  onOwnerClick = null,
}) => {
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [accountDetail, setAccountDetail] = useState(null);

  const openDetails = async (acc) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setAccountDetail({ account: acc, summary: acc.automations, automations: [], recentExecutions: [] });
    try {
      const res = await superAdminApi.get(`/monitoring/instagram-accounts/${acc._id}`);
      if (res.data.success) {
        setAccountDetail(res.data.data);
      }
    } catch {
      // Fallback to row data if detail fetch fails
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
              <tr>
                <th className="px-5 py-3.5">Profile</th>
                <th className="px-4 py-3.5">Instagram Account</th>
                <th className="px-4 py-3.5">Instagram ID</th>
                <th className="px-4 py-3.5">Owner</th>
                <th className="px-4 py-3.5">Subscription</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-center">Automations</th>
                <th className="px-4 py-3.5 text-center">Active</th>
                <th className="px-4 py-3.5 text-center">Inactive</th>
                <th className="px-4 py-3.5">Connected Date</th>
                <th className="px-4 py-3.5">Last Activity</th>
                <th className="px-5 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={12} className="py-16 text-center text-slate-400 font-bold">
                    <Spin />
                    <p className="mt-2 text-xs">Loading Instagram Accounts...</p>
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-16 text-center text-slate-400">
                    <Instagram className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700 m-0">{emptyTitle}</p>
                    <p className="text-xs text-slate-400 m-0 mt-1">{emptySubtitle}</p>
                  </td>
                </tr>
              ) : (
                accounts.map((acc) => (
                  <tr key={acc._id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => openDetails(acc)}
                        className="focus:outline-none"
                        title={`Inspect @${acc.username}`}
                      >
                        <InstagramAvatar
                          src={acc.profilePictureUrl}
                          username={acc.username}
                          name={acc.name}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => openDetails(acc)}
                        className="text-left group focus:outline-none"
                      >
                        <div className="font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                          @{acc.username}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium truncate max-w-[160px]">
                          {acc.name || acc.accountType || 'Professional Account'}
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600">
                      {acc.instagramUserId}
                    </td>
                    <td className="px-4 py-3.5">
                      <div
                        className={`font-bold text-slate-900 ${
                          onOwnerClick ? 'hover:text-amber-700 cursor-pointer' : ''
                        }`}
                        onClick={() => onOwnerClick && onOwnerClick(acc.organizationId)}
                      >
                        {acc.ownerName || 'Owner'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[160px]">
                        {acc.organizationName}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          acc.subscriptionType === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : acc.subscriptionType === 'Free Trial'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {acc.subscriptionType || 'Trial'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={acc.status} />
                    </td>
                    <td className="px-4 py-3.5 text-center font-black text-slate-900">
                      {acc.automations?.total ?? 0}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold">
                        {acc.automations?.active ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-bold">
                        {acc.automations?.inactive ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-600 whitespace-nowrap">
                      {formatDateIST(acc.connectedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-500 whitespace-nowrap">
                      {formatDateIST(acc.lastActivity || acc.lastSyncedAt, true)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => openDetails(acc)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-800 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination && onPageChange && (
          <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>
              Page <strong className="text-slate-900">{pagination.page}</strong> of{' '}
              <strong className="text-slate-900">{pagination.totalPages}</strong> ({pagination.total} Accounts)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page <= 1 || loading}
                className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages || loading}
                className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Instagram Account Detail Modal */}
      <Modal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={680}
        centered
        title={<span className="text-slate-900 font-bold">Instagram Account Details</span>}
      >
        {detailLoading && !accountDetail?.account ? (
          <div className="py-12 text-center">
            <Spin />
          </div>
        ) : accountDetail?.account ? (
          <div className="space-y-5 pt-2 text-xs text-slate-700">
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-3.5 min-w-0">
                <InstagramAvatar
                  src={accountDetail.account.profilePictureUrl}
                  username={accountDetail.account.username}
                  name={accountDetail.account.name}
                  size="lg"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-black text-slate-900 m-0">
                      @{accountDetail.account.username}
                    </h4>
                    <StatusBadge status={accountDetail.account.status} />
                  </div>
                  <p className="text-xs text-slate-600 m-0 mt-0.5 font-medium">
                    {accountDetail.account.name || 'Instagram Professional Account'} • ID:{' '}
                    <span className="font-mono">{accountDetail.account.instagramUserId}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 m-0 mt-1">
                    Owner: <strong>{accountDetail.account.ownerName}</strong> ({accountDetail.account.organizationName})
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[11px] text-slate-500 block">Connected Date</span>
                <strong className="text-slate-900">{formatDateIST(accountDetail.account.connectedAt)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[11px] text-slate-500 block">Last Sync</span>
                <strong className="text-slate-900">{formatDateIST(accountDetail.account.lastSyncedAt, true)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[11px] text-slate-500 block">Permissions</span>
                <span className="inline-flex items-center gap-1 font-bold text-slate-900 mt-0.5">
                  {accountDetail.account.permissionsStatus === 'GRANTED' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  {accountDetail.account.permissionsStatus || 'GRANTED'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[11px] text-slate-500 block">Webhooks</span>
                <strong className="text-slate-900">
                  {accountDetail.account.webhookSubscriptionStatus || 'N/A'}
                </strong>
              </div>
            </div>

            {/* Automation Metrics */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h5 className="text-xs font-bold text-slate-900 m-0 mb-3">Automation Summary</h5>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Total</span>
                  <strong className="text-base text-slate-900">{accountDetail.summary?.total || 0}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] text-emerald-600 block">Active</span>
                  <strong className="text-base text-emerald-700">{accountDetail.summary?.active || 0}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Inactive</span>
                  <strong className="text-base text-slate-700">{accountDetail.summary?.inactive || 0}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                    <MessageSquare className="w-3 h-3" /> DM
                  </span>
                  <strong className="text-base text-slate-900">{accountDetail.summary?.dm || 0}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                    <MessageCircle className="w-3 h-3" /> Comment
                  </span>
                  <strong className="text-base text-slate-900">{accountDetail.summary?.comment || 0}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                    <Sparkles className="w-3 h-3" /> Story
                  </span>
                  <strong className="text-base text-slate-900">{accountDetail.summary?.story || 0}</strong>
                </div>
              </div>
            </div>

            {accountDetail.account.lastErrorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
                <strong>Last Connection Error:</strong> {accountDetail.account.lastErrorMessage}
              </div>
            )}

            {accountDetail.automations?.length > 0 && (
              <div>
                <h5 className="text-xs font-bold text-slate-900 mb-2">Configured Automations</h5>
                <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {accountDetail.automations.map((auto) => (
                    <div key={auto._id} className="px-3.5 py-2.5 flex items-center justify-between bg-white">
                      <div>
                        <span className="font-bold text-slate-900">{auto.name}</span>
                        <Tag className="ml-2 text-[10px] font-bold">{auto.type}</Tag>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className="text-slate-500">Sent: {auto.stats?.sentCount || 0}</span>
                        <StatusBadge status={auto.status === 'ACTIVE' ? 'active' : 'deactivated'} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </>
  );
};
