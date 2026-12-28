import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { InstagramAccountsTable } from '../../../components/superadmin/InstagramAccountsTable';
import { Search, RefreshCw, Instagram, CheckCircle2, AlertTriangle, Unlink } from 'lucide-react';
import { Select, message } from 'antd';

export const InstagramMonitoringPage = () => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subscriptionType, setSubscriptionType] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const fetchAccounts = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          search,
          subscriptionType,
          connectionStatus,
        });
        const res = await superAdminApi.get(`/monitoring/instagram-accounts?${params.toString()}`);
        if (res.data.success) {
          setAccounts(res.data.data || []);
          setSummary(res.data.summary || null);
          setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
        }
      } catch {
        message.error('Failed to load Instagram accounts');
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, search, subscriptionType, connectionStatus]
  );

  useEffect(() => {
    fetchAccounts(1);
  }, [subscriptionType, connectionStatus]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-pink-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Instagram Accounts Monitoring</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Monitor all connected Instagram Professional accounts, actual profile avatars, automation counts, and connection health
          </p>
        </div>

        <button
          onClick={() => fetchAccounts(pagination.page)}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 self-start sm:self-auto"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-semibold">Total Accounts</span>
            <Instagram className="w-4 h-4 text-pink-600" />
          </div>
          <span className="text-2xl font-black text-slate-900">{summary?.totalAccounts ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-semibold">Connected</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-emerald-700">{summary?.connected ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-semibold">Needs Attention</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <span className="text-2xl font-black text-rose-700">{summary?.issues ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-semibold">Disconnected</span>
            <Unlink className="w-4 h-4 text-slate-500" />
          </div>
          <span className="text-2xl font-black text-slate-700">{summary?.disconnected ?? 0}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchAccounts(1);
          }}
          className="w-full md:w-96 relative"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Owner, business, or @username..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#B88A2E]"
          />
        </form>

        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <Select
            value={subscriptionType}
            onChange={setSubscriptionType}
            className="w-40 font-semibold"
            options={[
              { value: '', label: 'All Subscriptions' },
              { value: 'paid', label: 'Paid Users' },
              { value: 'trial', label: 'Free Trial Users' },
              { value: 'expired', label: 'Expired' },
            ]}
          />
          <Select
            value={connectionStatus}
            onChange={setConnectionStatus}
            className="w-44 font-semibold"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'CONNECTED', label: 'Connected' },
              { value: 'DISCONNECTED', label: 'Disconnected' },
              { value: 'ERROR', label: 'Error' },
              { value: 'NEEDS_REAUTHORIZATION', label: 'Needs Reauth' },
            ]}
          />
        </div>
      </div>

      <InstagramAccountsTable
        accounts={accounts}
        loading={loading}
        pagination={pagination}
        onPageChange={fetchAccounts}
        onOwnerClick={(orgId) => navigate(`/superadmin/owners/${orgId}`)}
      />
    </div>
  );
};
