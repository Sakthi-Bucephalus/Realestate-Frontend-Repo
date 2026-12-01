import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { History, Search, Filter, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Spin, message } from 'antd';

export const ActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });

  const fetchLogs = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        search,
      });

      const res = await superAdminApi.get(`/audit-logs?${params.toString()}`);
      if (res.data.success) {
        setLogs(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      message.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 m-0">Platform Activity & Audit Logs</h2>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Cryptographic provenance trail capturing all administrative operations, status changes, and billing actions
          </p>
        </div>
        <button onClick={() => fetchLogs(pagination.page)} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-sm">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <form onSubmit={(e) => { e.preventDefault(); fetchLogs(1); }} className="max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by action, administrator, or entity..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
          />
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-4 py-3.5">Administrator</th>
                <th className="px-4 py-3.5">Target Business</th>
                <th className="px-4 py-3.5">Details</th>
                <th className="px-5 py-3.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="py-16 text-center text-slate-400"><Spin /></td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={5} className="py-16 text-center text-slate-400 font-medium">No activity logs found</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-amber-800">{log.action}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{log.superAdminName}</td>
                    <td className="px-4 py-3.5 text-slate-700">{log.targetOrganizationId?.name || 'Platform-Wide'}</td>
                    <td className="px-4 py-3.5 text-slate-500 text-[11px]">
                      {log.details?.reason || JSON.stringify(log.details || {})}
                    </td>
                    <td className="px-5 py-3.5 text-right text-slate-400 text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)</span>
          <div className="flex items-center gap-2">
            <button onClick={() => fetchLogs(pagination.page - 1)} disabled={pagination.page <= 1 || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => fetchLogs(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
