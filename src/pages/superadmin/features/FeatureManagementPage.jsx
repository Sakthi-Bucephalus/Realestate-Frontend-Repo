import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ToggleLeft, Search, Share2, Users, FileText, CheckCircle, RefreshCw } from 'lucide-react';
import { Switch, message, Spin } from 'antd';

export const FeatureManagementPage = () => {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toggleLoading, setToggleLoading] = useState({});

  const fetchOwners = async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.get('/owners?limit=100');
      if (res.data.success) {
        setOwners(res.data.data);
      }
    } catch (err) {
      message.error('Failed to load tenants for feature management');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  const handleToggleFacebook = async (ownerId, currentStatus) => {
    try {
      setToggleLoading((prev) => ({ ...prev, [ownerId]: true }));
      const newStatus = !currentStatus;

      const res = await superAdminApi.patch(`/entitlements/owner/${ownerId}/facebook-toggle`, {
        enabled: newStatus,
        reason: newStatus ? 'Facebook module enabled from feature console' : 'Facebook module disabled from feature console',
      });

      if (res.data.success) {
        message.success(res.data.message);
        fetchOwners();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to toggle Facebook module');
    } finally {
      setToggleLoading((prev) => ({ ...prev, [ownerId]: false }));
    }
  };

  const filtered = owners.filter((o) =>
    o.businessName.toLowerCase().includes(search.toLowerCase()) ||
    o.ownerName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 m-0">Tenant Feature Entitlements</h2>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Centrally control module access per Owner with guaranteed data and webhook preservation
          </p>
        </div>

        <button
          onClick={fetchOwners}
          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-sm"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by business or owner name..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
          />
        </div>
      </div>

      {/* Entitlements Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-5 py-3.5">Business & Owner</th>
                <th className="px-4 py-3.5">Subscription</th>
                <th className="px-5 py-3.5 text-center">Facebook Lead Integration</th>
                <th className="px-4 py-3.5 text-center">Leads OS</th>
                <th className="px-4 py-3.5 text-center">Follow-ups</th>
                <th className="px-4 py-3.5 text-center">Staff Hierarchy</th>
                <th className="px-4 py-3.5 text-center">Reports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-400"><Spin /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-400 font-medium">No tenants matching criteria</td></tr>
              ) : (
                filtered.map((owner) => {
                  const isFbEnabled = owner.facebookStatus !== 'DISABLED';
                  return (
                    <tr key={owner.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">{owner.businessName}</div>
                        <div className="text-[11px] text-amber-800 font-semibold">{owner.ownerName} ({owner.email})</div>
                      </td>
                      <td className="px-4 py-4"><StatusBadge status={owner.subscriptionStatus} /></td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex flex-col items-center gap-1.5">
                          <Switch
                            checked={isFbEnabled}
                            loading={toggleLoading[owner.id]}
                            onChange={() => handleToggleFacebook(owner.id, isFbEnabled)}
                            className={isFbEnabled ? '!bg-amber-600' : '!bg-slate-300'}
                          />
                          <span className={`text-[10px] font-bold ${isFbEnabled ? 'text-amber-700' : 'text-slate-400'}`}>
                            {isFbEnabled ? 'ENABLED' : 'DISABLED'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center"><span className="text-emerald-600 font-bold">ACTIVE</span></td>
                      <td className="px-4 py-4 text-center"><span className="text-emerald-600 font-bold">ACTIVE</span></td>
                      <td className="px-4 py-4 text-center"><span className="text-emerald-600 font-bold">ACTIVE</span></td>
                      <td className="px-4 py-4 text-center"><span className="text-emerald-600 font-bold">ACTIVE</span></td>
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
