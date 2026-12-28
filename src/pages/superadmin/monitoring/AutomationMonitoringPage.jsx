import React, { useState, useEffect, useCallback } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { InstagramAvatar } from '../../../components/superadmin/InstagramAccountsTable';
import { formatDateIST } from '../../../utils/assetUrl';
import {
  Search,
  RefreshCw,
  Activity,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { Select, Spin, Tag, message } from 'antd';

export const AutomationMonitoringPage = () => {
  const [automations, setAutomations] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  const fetchAutomations = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          search,
          type,
          status,
        });
        const res = await superAdminApi.get(`/monitoring/automations?${params.toString()}`);
        if (res.data.success) {
          setAutomations(res.data.data || []);
          setSummary(res.data.summary || null);
          setPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
        }
      } catch {
        message.error('Failed to load automation monitoring data');
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, search, type, status]
  );

  useEffect(() => {
    fetchAutomations(1);
  }, [type, status]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Automation Monitoring</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Track DM, Comment, and Story automations across all Owners with execution counts and error tracking
          </p>
        </div>

        <button
          onClick={() => fetchAutomations(pagination.page)}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 self-start sm:self-auto"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Total Rules</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{summary?.total ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-emerald-600 block">Active</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{summary?.active ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Inactive / Paused</span>
          <span className="text-2xl font-black text-slate-700 mt-1 block">{summary?.inactive ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <MessageSquare className="w-3 h-3" /> DM
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{summary?.dm ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <MessageCircle className="w-3 h-3" /> Comment
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{summary?.comment ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Story
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{summary?.story ?? 0}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchAutomations(1);
          }}
          className="w-full md:w-96 relative"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search automation, Owner, or @instagram..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#B88A2E]"
          />
        </form>

        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <Select
            value={type}
            onChange={setType}
            className="w-40 font-semibold"
            options={[
              { value: '', label: 'All Types' },
              { value: 'DM', label: 'DM Automation' },
              { value: 'COMMENT', label: 'Comment Automation' },
              { value: 'STORY', label: 'Story Automation' },
            ]}
          />
          <Select
            value={status}
            onChange={setStatus}
            className="w-36 font-semibold"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'PAUSED', label: 'Paused' },
              { value: 'DRAFT', label: 'Draft' },
            ]}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
              <tr>
                <th className="px-5 py-3.5">Automation Name</th>
                <th className="px-4 py-3.5">Owner / Business</th>
                <th className="px-4 py-3.5">Instagram Account</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-center">Success</th>
                <th className="px-4 py-3.5 text-center">Failed</th>
                <th className="px-4 py-3.5">Last Activity</th>
                <th className="px-5 py-3.5">Last Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={9} className="py-16 text-center"><Spin /></td></tr>
              ) : automations.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-400">
                    <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700 m-0">No automations found</p>
                  </td>
                </tr>
              ) : (
                automations.map((a) => (
                  <tr key={a._id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{a.name}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">{a.organizationName}</td>
                    <td className="px-4 py-3.5">
                      {a.instagramAccount ? (
                        <div className="flex items-center gap-2">
                          <InstagramAvatar
                            src={a.instagramAccount.profilePictureUrl}
                            username={a.instagramAccount.username}
                            name={a.instagramAccount.name}
                            size="sm"
                          />
                          <span className="font-semibold text-slate-800">@{a.instagramAccount.username}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Tag className="text-[10px] font-bold">{a.type}</Tag>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={a.status === 'ACTIVE' ? 'active' : 'deactivated'} />
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-700">{a.successCount}</td>
                    <td className="px-4 py-3.5 text-center font-bold text-rose-700">{a.failureCount}</td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-500 whitespace-nowrap">
                      {formatDateIST(a.lastActivity, true)}
                    </td>
                    <td className="px-5 py-3.5 text-[11px] text-rose-600 max-w-[200px] truncate">
                      {a.lastError || <span className="text-slate-400">None</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} Automations)</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchAutomations(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchAutomations(pagination.page + 1)}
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
