import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { formatDateIST } from '../../../utils/assetUrl';
import {
  Share2,
  Search,
  RefreshCw,
  ShieldCheck,
  Eye,
  FileText,
  ChevronLeft,
  ChevronRight,
  Facebook,
  AlertTriangle,
} from 'lucide-react';
import { Select, Spin, Modal, Tabs, message } from 'antd';

export const FacebookMonitoringPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pages');
  const [pages, setPages] = useState([]);
  const [forms, setForms] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [subscriptionType, setSubscriptionType] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('');
  const [formStatus, setFormStatus] = useState('');
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const [selectedPage, setSelectedPage] = useState(null);
  const [selectedForm, setSelectedForm] = useState(null);

  const fetchFacebookData = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) return;
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          search,
          subscriptionType,
          connectionStatus,
          formStatus,
          datePreset,
        });
        if (datePreset === 'monthly') {
          params.set('month', String(month));
          params.set('year', String(year));
        }
        if (datePreset === 'custom' && fromDate && toDate) {
          params.set('fromDate', fromDate);
          params.set('toDate', toDate);
        }

        const res = await superAdminApi.get(`/monitoring/facebook?${params.toString()}`);
        if (res.data.success) {
          setPages(res.data.data?.pages || []);
          setForms(res.data.data?.forms || []);
          setSummary(res.data.summary || null);
          setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
        }
      } catch {
        message.error('Failed to load Facebook & Instant Forms monitoring data');
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, search, subscriptionType, connectionStatus, formStatus, datePreset, month, year, fromDate, toDate]
  );

  useEffect(() => {
    if (datePreset !== 'custom') fetchFacebookData(1);
  }, [subscriptionType, connectionStatus, formStatus, datePreset, month, year]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-blue-600" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Facebook Accounts & Instant Forms Monitoring</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Monitor connected Facebook Pages, Instant Forms, webhook sync health, and lead import status without token exposure
          </p>
        </div>

        <button
          onClick={() => fetchFacebookData(pagination.page)}
          className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 self-start sm:self-auto"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
        </button>
      </div>

      <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-900 shadow-sm">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
        <div>
          <span className="font-bold text-emerald-950">Meta Cryptographic Isolation Active: </span>
          <span>
            Access tokens and App Secrets are AES-256-GCM encrypted and never returned in Super Admin responses.
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Connected Accounts</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{summary?.totalConnections ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Facebook Pages</span>
          <span className="text-2xl font-black text-blue-700 mt-1 block">{summary?.totalPages ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Instant Forms</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{summary?.totalForms ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Leads Imported</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{summary?.totalLeadsImported ?? 0}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-slate-500 block">Failed Imports</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{summary?.totalFailedImports ?? 0}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchFacebookData(1);
            }}
            className="w-full md:w-96 relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Owner, business, Page name, or Form..."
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
              className="w-40 font-semibold"
              options={[
                { value: '', label: 'All Connection States' },
                { value: 'CONNECTED', label: 'Connected' },
                { value: 'DISCONNECTED', label: 'Disconnected' },
                { value: 'NEEDS_REAUTHORIZATION', label: 'Needs Reauth' },
                { value: 'ERROR', label: 'Error' },
              ]}
            />
            {activeTab === 'forms' && (
              <Select
                value={formStatus}
                onChange={setFormStatus}
                className="w-36 font-semibold"
                options={[
                  { value: '', label: 'All Form States' },
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'ARCHIVED', label: 'Archived' },
                ]}
              />
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <DateFilterBar
            datePreset={datePreset}
            onPresetChange={setDatePreset}
            month={month}
            year={year}
            onMonthYearChange={(m, y) => { setMonth(m); setYear(y); }}
            fromDate={fromDate}
            toDate={toDate}
            onCustomRangeChange={(f, t) => { setFromDate(f); setToDate(t); setCustomError(''); }}
            onApplyCustomRange={() => {
              if (!fromDate || !toDate) return setCustomError('Select both dates.');
              if (fromDate > toDate) return setCustomError('From Date cannot exceed To Date.');
              setCustomError('');
              fetchFacebookData(1);
            }}
            onClear={() => { setDatePreset('all_time'); setFromDate(''); setToDate(''); setCustomError(''); }}
            customError={customError}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'pages',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Facebook className="w-3.5 h-3.5" /> Facebook Pages ({pagination.total})
                </span>
              ),
              children: (
                <div className="border border-slate-200 rounded-2xl overflow-hidden mt-2">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
                        <tr>
                          <th className="px-5 py-3.5">Facebook Page</th>
                          <th className="px-4 py-3.5">Page ID</th>
                          <th className="px-4 py-3.5">Owner & Business</th>
                          <th className="px-4 py-3.5">Status</th>
                          <th className="px-4 py-3.5">Webhook</th>
                          <th className="px-4 py-3.5 text-center">Instant Forms</th>
                          <th className="px-4 py-3.5">Connected</th>
                          <th className="px-4 py-3.5">Last Sync</th>
                          <th className="px-5 py-3.5 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {loading ? (
                          <tr><td colSpan={9} className="py-16 text-center"><Spin /></td></tr>
                        ) : pages.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-16 text-center text-slate-400">
                              <Share2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                              <p className="font-bold text-slate-700 m-0">No connected Facebook Pages found</p>
                            </td>
                          </tr>
                        ) : (
                          pages.map((p) => (
                            <tr key={`${p.connectionId}-${p.pageId}`} className="hover:bg-amber-50/40 transition-colors">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center shrink-0">
                                    {(p.pageName || 'F').charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="font-bold text-slate-900">{p.pageName}</div>
                                    <div className="text-[11px] text-slate-500">{p.facebookUserName || p.pageCategory || 'Facebook Page'}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-mono text-[11px]">{p.pageId}</td>
                              <td className="px-4 py-3.5">
                                <div
                                  onClick={() => navigate(`/superadmin/owners/${p.organizationId}`)}
                                  className="font-bold text-slate-900 hover:text-amber-700 cursor-pointer"
                                >
                                  {p.ownerName}
                                </div>
                                <div className="text-[11px] text-slate-500">{p.organizationName}</div>
                              </td>
                              <td className="px-4 py-3.5"><StatusBadge status={p.connectionStatus} /></td>
                              <td className="px-4 py-3.5">
                                <span className={`text-[11px] font-bold ${p.isSubscribedToWebhook ? 'text-emerald-700' : 'text-slate-400'}`}>
                                  {p.isSubscribedToWebhook ? 'Subscribed' : 'Not Subscribed'}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-center font-black">{p.formsCount}</td>
                              <td className="px-4 py-3.5 text-[11px] text-slate-600">{formatDateIST(p.connectedAt)}</td>
                              <td className="px-4 py-3.5 text-[11px] text-slate-500">{formatDateIST(p.lastSyncedAt, true)}</td>
                              <td className="px-5 py-3.5 text-center">
                                <button
                                  onClick={() => setSelectedPage(p)}
                                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-700 text-[11px] font-bold inline-flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Details
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} Pages)</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => fetchFacebookData(pagination.page - 1)}
                        disabled={pagination.page <= 1 || loading}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => fetchFacebookData(pagination.page + 1)}
                        disabled={pagination.page >= pagination.totalPages || loading}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'forms',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <FileText className="w-3.5 h-3.5" /> Instant Forms &amp; Import Health ({forms.length})
                </span>
              ),
              children: (
                <div className="border border-slate-200 rounded-2xl overflow-hidden mt-2">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
                        <tr>
                          <th className="px-5 py-3.5">Form Name &amp; ID</th>
                          <th className="px-4 py-3.5">Facebook Page</th>
                          <th className="px-4 py-3.5">Owner</th>
                          <th className="px-4 py-3.5">Form Status</th>
                          <th className="px-4 py-3.5 text-center">Received</th>
                          <th className="px-4 py-3.5 text-center">Imported</th>
                          <th className="px-4 py-3.5 text-center">Failed</th>
                          <th className="px-4 py-3.5">Last Sync</th>
                          <th className="px-5 py-3.5 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {loading ? (
                          <tr><td colSpan={9} className="py-16 text-center"><Spin /></td></tr>
                        ) : forms.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-16 text-center text-slate-400">
                              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                              <p className="font-bold text-slate-700 m-0">No Instant Forms found</p>
                            </td>
                          </tr>
                        ) : (
                          forms.map((f) => (
                            <tr key={`${f.pageId}-${f.formId}`} className="hover:bg-amber-50/40 transition-colors">
                              <td className="px-5 py-3.5">
                                <div className="font-bold text-slate-900">{f.formName}</div>
                                <div className="text-[11px] font-mono text-slate-500">{f.formId}</div>
                              </td>
                              <td className="px-4 py-3.5 font-medium text-slate-800">{f.pageName}</td>
                              <td className="px-4 py-3.5">
                                <div className="font-bold text-slate-900">{f.ownerName}</div>
                                <div className="text-[11px] text-slate-500">{f.organizationName}</div>
                              </td>
                              <td className="px-4 py-3.5"><StatusBadge status={f.formStatus} /></td>
                              <td className="px-4 py-3.5 text-center font-bold">{f.totalLeadsReceived}</td>
                              <td className="px-4 py-3.5 text-center font-bold text-emerald-700">{f.successfullyImported}</td>
                              <td className="px-4 py-3.5 text-center font-bold text-rose-700">{f.failedImports}</td>
                              <td className="px-4 py-3.5 text-[11px] text-slate-500">{formatDateIST(f.lastSyncedAt, true)}</td>
                              <td className="px-5 py-3.5 text-center">
                                <button
                                  onClick={() => setSelectedForm(f)}
                                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-700 text-[11px] font-bold inline-flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Details
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Facebook Page Detail Modal */}
      <Modal
        open={!!selectedPage}
        onCancel={() => setSelectedPage(null)}
        footer={null}
        width={620}
        title={<span className="font-bold text-slate-900">Facebook Page Details</span>}
      >
        {selectedPage && (
          <div className="space-y-4 pt-2 text-xs text-slate-700">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="text-base font-black text-slate-900 m-0">{selectedPage.pageName}</h4>
                <p className="text-[11px] font-mono text-slate-500 m-0 mt-0.5">Page ID: {selectedPage.pageId}</p>
                <p className="text-xs text-slate-600 m-0 mt-1">
                  Owner: <strong>{selectedPage.ownerName}</strong> ({selectedPage.organizationName})
                </p>
              </div>
              <StatusBadge status={selectedPage.connectionStatus} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Health</span>
                <strong className="text-slate-900">{selectedPage.healthStatus}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Connected</span>
                <strong className="text-slate-900">{formatDateIST(selectedPage.connectedAt)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Last Sync</span>
                <strong className="text-slate-900">{formatDateIST(selectedPage.lastSyncedAt, true)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Total Leads</span>
                <strong className="text-emerald-700">{selectedPage.totalLeadsImported}</strong>
              </div>
            </div>

            {selectedPage.lastErrorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div><strong>Error:</strong> {selectedPage.lastErrorMessage}</div>
              </div>
            )}

            <div>
              <h5 className="text-xs font-bold text-slate-900 mb-2">Instant Forms ({selectedPage.forms?.length || 0})</h5>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {(selectedPage.forms || []).map((fm) => (
                  <div key={fm.formId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900">{fm.formName}</div>
                      <div className="text-[10px] font-mono text-slate-500">{fm.formId}</div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={fm.status || 'ACTIVE'} />
                      <div className="text-[11px] font-semibold text-slate-600 mt-1">{fm.leadsCount || 0} leads</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Instant Form Detail Modal */}
      <Modal
        open={!!selectedForm}
        onCancel={() => setSelectedForm(null)}
        footer={null}
        width={520}
        title={<span className="font-bold text-slate-900">Instant Form Import Health</span>}
      >
        {selectedForm && (
          <div className="space-y-4 pt-2 text-xs text-slate-700">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-base font-black text-slate-900 m-0">{selectedForm.formName}</h4>
              <p className="text-[11px] font-mono text-slate-500 m-0 mt-0.5">Form ID: {selectedForm.formId}</p>
              <p className="text-xs text-slate-600 m-0 mt-1">
                Page: <strong>{selectedForm.pageName}</strong> • Owner: <strong>{selectedForm.ownerName}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Received</span>
                <strong className="text-lg text-slate-900">{selectedForm.totalLeadsReceived}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-emerald-600 block">Imported</span>
                <strong className="text-lg text-emerald-700">{selectedForm.successfullyImported}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-rose-600 block">Failed</span>
                <strong className="text-lg text-rose-700">{selectedForm.failedImports}</strong>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-amber-600 block">Pending</span>
                <strong className="text-lg text-amber-700">{selectedForm.pendingImports}</strong>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="text-slate-500">Last Successful Sync:</span>
              <strong className="text-slate-900">{formatDateIST(selectedForm.lastSyncedAt, true)}</strong>
            </div>

            {selectedForm.lastError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
                <strong>Last Import Error:</strong> {selectedForm.lastError}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
