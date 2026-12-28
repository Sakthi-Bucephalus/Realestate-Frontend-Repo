import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { InstagramAvatar } from '../../../components/superadmin/InstagramAccountsTable';
import { formatDateIST } from '../../../utils/assetUrl';
import { RefreshCw, HeartPulse, ShieldCheck, AlertTriangle, Instagram, Facebook } from 'lucide-react';
import { Spin, message } from 'antd';

export const IntegrationHealthPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.get('/monitoring/health');
      if (res.data.success) {
        setData(res.data);
      }
    } catch {
      message.error('Failed to load integration health');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  if (loading && !data) {
    return (
      <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-emerald-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Platform Integration Health</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Monitor Instagram &amp; Facebook connection health, last successful syncs, permission status, and failed sync logs
          </p>
        </div>

        <button
          onClick={fetchHealth}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Instagram Healthy</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{data?.summary?.instagramHealthy ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Instagram Attention</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{data?.summary?.instagramAttention ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Facebook Healthy</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{data?.summary?.facebookHealthy ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Facebook Attention</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{data?.summary?.facebookAttention ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Failed Syncs</span>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{data?.summary?.recentFailedSyncs ?? 0}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Instagram Health */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Instagram className="w-4 h-4 text-pink-600" />
            <h3 className="text-sm font-black text-slate-900 m-0">Instagram Connection Health</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {(data?.instagramAccounts || []).length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No Instagram connections found</div>
            ) : (
              (data?.instagramAccounts || []).map((acc) => (
                <div key={acc._id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <InstagramAvatar src={acc.profilePictureUrl} username={acc.username} size="sm" />
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">@{acc.username}</div>
                      <div className="text-[11px] text-slate-500 truncate">{acc.organizationName}</div>
                      {acc.lastErrorMessage && (
                        <div className="text-[10px] text-rose-600 truncate mt-0.5">{acc.lastErrorMessage}</div>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <StatusBadge status={acc.status} />
                    <div className="text-[10px] text-slate-400">{formatDateIST(acc.lastSyncedAt, true)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Facebook Health */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Facebook className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-black text-slate-900 m-0">Facebook Page Connection Health</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {(data?.facebookConnections || []).length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No Facebook connections found</div>
            ) : (
              (data?.facebookConnections || []).map((conn) => (
                <div key={conn._id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{conn.organizationName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{conn.facebookUserName || 'Facebook User'}</div>
                    {conn.lastErrorMessage && (
                      <div className="text-[10px] text-rose-600 truncate mt-0.5">{conn.lastErrorMessage}</div>
                    )}
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <StatusBadge status={conn.healthStatus || conn.status} />
                    <div className="text-[10px] text-slate-400">{formatDateIST(conn.lastSyncedAt, true)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Failed Sync Logs */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-black text-slate-900 m-0">Recent Failed Synchronization Records</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
              <tr>
                <th className="px-5 py-3">Platform</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Event Type</th>
                <th className="px-4 py-3">Error Details</th>
                <th className="px-5 py-3 text-right">Timestamp (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.failedSyncLogs || []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    <ShieldCheck className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                    No failed sync records found
                  </td>
                </tr>
              ) : (
                (data?.failedSyncLogs || []).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-bold text-slate-900">{log.platform}</td>
                    <td className="px-4 py-3">{log.organizationName}</td>
                    <td className="px-4 py-3">{log.eventType}</td>
                    <td className="px-4 py-3 text-rose-700">{log.errorMessage || 'Unknown error'}</td>
                    <td className="px-5 py-3 text-right text-slate-500">{formatDateIST(log.receivedAt, true)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
