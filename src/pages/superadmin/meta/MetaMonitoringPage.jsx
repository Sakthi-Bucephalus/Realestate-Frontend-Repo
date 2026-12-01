import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import {
  Share2,
  Search,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Layers,
  FileText,
  ShieldCheck,
  SwitchCamera,
} from 'lucide-react';
import { message, Spin, Switch } from 'antd';

export const MetaMonitoringPage = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toggleLoading, setToggleLoading] = useState({});

  const fetchConnections = async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.get('/meta/overview');
      if (res.data.success) {
        setConnections(res.data.data);
      }
    } catch (err) {
      message.error('Failed to load Meta Lead Ads connections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  const handleToggleModule = async (orgId, currentStatus) => {
    try {
      setToggleLoading((prev) => ({ ...prev, [orgId]: true }));
      const newStatus = !currentStatus;

      const res = await superAdminApi.patch(`/entitlements/owner/${orgId}/facebook-toggle`, {
        enabled: newStatus,
        reason: newStatus ? 'Facebook module enabled from Meta monitoring' : 'Facebook module disabled from Meta monitoring',
      });

      if (res.data.success) {
        message.success(res.data.message);
        fetchConnections();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to toggle module');
    } finally {
      setToggleLoading((prev) => ({ ...prev, [orgId]: false }));
    }
  };

  const filtered = connections.filter((conn) =>
    (conn.organization?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (conn.facebookUserName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 m-0">Facebook Lead Ads Monitoring</h2>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Real-time multi-tenant Meta connection health, subscribed webhooks, and page synchronization metrics
          </p>
        </div>

        <button
          onClick={fetchConnections}
          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-sm"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Meta Security Guarantee Callout */}
      <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-900 shadow-sm">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
        <div>
          <span className="font-bold text-emerald-950">Meta Cryptographic Isolation Active: </span>
          <span>
            Access tokens and App Secrets are AES-256-GCM encrypted and strictly isolated from the Super Admin frontend. Connection metadata and lead counts are monitored passively with zero token exposure.
          </span>
        </div>
      </div>

      {/* Connections Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-5 py-3.5">Business & Tenant</th>
                <th className="px-4 py-3.5">Connected Profile</th>
                <th className="px-4 py-3.5">Connection Status</th>
                <th className="px-4 py-3.5">Health</th>
                <th className="px-4 py-3.5 text-center">Pages & Forms</th>
                <th className="px-4 py-3.5 text-center">Leads Imported</th>
                <th className="px-5 py-3.5 text-center">Module Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-400"><Spin /></td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400">
                    <Share2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700 m-0">No active Meta connections found</p>
                    <p className="text-xs text-slate-500 m-0 mt-1">Tenants connect their Facebook Lead Ads from the Owner CRM</p>
                  </td>
                </tr>
              ) : (
                filtered.map((conn) => {
                  const orgId = conn.organization?._id || conn.organization;
                  return (
                    <tr key={conn.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4 font-bold text-slate-900">
                        {conn.organization?.name || 'Unknown Business'}
                      </td>
                      <td className="px-4 py-4 text-slate-800 font-medium">
                        {conn.facebookUserName || 'N/A'}
                      </td>
                      <td className="px-4 py-4"><StatusBadge status={conn.status} /></td>
                      <td className="px-4 py-4"><StatusBadge status={conn.healthStatus} /></td>
                      <td className="px-4 py-4 text-center text-slate-700 font-semibold">
                        {conn.connectedPagesCount} Pages • {conn.totalFormsCount} Forms
                      </td>
                      <td className="px-4 py-4 text-center font-bold text-amber-800">
                        {conn.totalLeadsImported}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <Switch
                            checked={conn.facebookModuleEnabled}
                            loading={toggleLoading[orgId]}
                            onChange={() => handleToggleModule(orgId, conn.facebookModuleEnabled)}
                            className={conn.facebookModuleEnabled ? '!bg-amber-600' : '!bg-slate-300'}
                          />
                          <span className={`text-[10px] font-bold ${conn.facebookModuleEnabled ? 'text-amber-700' : 'text-slate-400'}`}>
                            {conn.facebookModuleEnabled ? 'ENABLED' : 'RESTRICTED'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
