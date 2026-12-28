import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
import { InstagramAccountsTable } from '../../../components/superadmin/InstagramAccountsTable';
import { formatDateIST, formatCurrencyINR } from '../../../utils/assetUrl';
import {
  Building2,
  Users,
  Receipt,
  ToggleLeft,
  Share2,
  History,
  ArrowLeft,
  CheckCircle,
  Ban,
  Clock,
  DollarSign,
  Instagram,
} from 'lucide-react';
import { Tabs, Spin, message, Modal, Input, Switch } from 'antd';

const InfoRow = ({ label, children, last }) => (
  <div className={`flex justify-between gap-4 py-2 ${last ? '' : 'border-b border-slate-100'}`}>
    <span className="text-slate-500 font-medium">{label}</span>
    <span className="text-slate-800 text-right">{children}</span>
  </div>
);

const TableHead = ({ children }) => (
  <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
    <tr>{children}</tr>
  </thead>
);

export const OwnerDetail360 = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Trial Extension
  const [extendTrialModal, setExtendTrialModal] = useState(false);
  const [extendDays, setExtendDays] = useState(30);
  const [extendReason, setExtendReason] = useState('');
  const [extendLoading, setExtendLoading] = useState(false);

  // Owner block/unblock
  const [blockModal, setBlockModal] = useState(false);
  const [blockAction, setBlockAction] = useState('block');
  const [blockLoading, setBlockLoading] = useState(false);

  // Individual Employee block/unblock
  const [empTarget, setEmpTarget] = useState(null);
  const [empAction, setEmpAction] = useState(null); // 'block' | 'unblock'
  const [empLoading, setEmpLoading] = useState(false);

  const fetchOwner360 = async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.get(`/owners/${id}`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to fetch Owner details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwner360();
  }, [id]);

  const handleToggleFacebook = async (enabled) => {
    try {
      const res = await superAdminApi.patch(`/entitlements/owner/${id}/facebook-toggle`, {
        enabled,
        reason: enabled ? 'Facebook module enabled from 360 console' : 'Facebook module disabled from 360 console',
      });
      if (res.data.success) {
        message.success(res.data.message);
        fetchOwner360();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to toggle Facebook module');
    }
  };

  const handleExtendTrialSubmit = async () => {
    if (!data?.subscription) return;
    try {
      setExtendLoading(true);
      const res = await superAdminApi.post('/subscriptions/extend-trial', {
        subscriptionId: data.subscription._id,
        additionalDays: extendDays,
        reason: extendReason || `Trial extended by ${extendDays} days`,
      });
      if (res.data.success) {
        message.success(res.data.message);
        setExtendTrialModal(false);
        fetchOwner360();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to extend trial');
    } finally {
      setExtendLoading(false);
    }
  };

  const handleStatusToggleConfirm = async (reason) => {
    try {
      setBlockLoading(true);
      const res = await superAdminApi.patch(`/owners/${id}/status`, {
        action: blockAction,
        reason,
      });
      if (res.data.success) {
        message.success(res.data.message);
        setBlockModal(false);
        fetchOwner360();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setBlockLoading(false);
    }
  };

  const handleEmployeeBlockConfirm = async (reason) => {
    if (!empTarget || !empAction) return;
    try {
      setEmpLoading(true);
      const res = await superAdminApi.patch(`/owners/${id}/employees/${empTarget._id}/status`, {
        action: empAction,
        reason,
      });
      if (res.data.success) {
        message.success(res.data.message);
        setEmpTarget(null);
        setEmpAction(null);
        fetchOwner360();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Employee status update failed');
    } finally {
      setEmpLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Spin size="large" />
        <p className="mt-3 text-xs text-slate-500 font-semibold">Loading 360-degree business record...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <p className="text-base font-bold text-slate-800">Owner record not found</p>
        <button
          onClick={() => navigate('/superadmin/owners')}
          className="mt-3 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold shadow-sm transition-colors"
        >
          Return to Owners List
        </button>
      </div>
    );
  }

  const {
    organization,
    owner,
    subscription,
    entitlements,
    stats,
    instagramAccounts = [],
    metaIntegration,
    employees,
    payments,
    auditLogs,
  } = data;

  const ownerRoles = ['owner', 'managing_director', 'md'];

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-700 transition-colors font-semibold"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* 360 Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pl-2">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 font-black text-2xl flex items-center justify-center shrink-0">
              {organization.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-black text-slate-900 m-0">{organization.name}</h2>
                <StatusBadge status={organization.isActive ? 'active' : 'blocked'} />
                <StatusBadge status={subscription?.status || 'none'} />
              </div>
              <p className="text-xs text-slate-600 mt-1.5 m-0 font-medium">
                Owner: <strong className="text-slate-900">{owner.firstName} {owner.lastName}</strong> • {owner.email} • {owner.phone || 'No phone'}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-slate-600 mt-2 font-medium flex-wrap">
                <span className="bg-slate-100 px-2 py-0.5 rounded-md">
                  Registered: {formatDateIST(organization.createdAt)}
                </span>
                <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-bold">
                  Plan: {subscription?.planName || 'No Active Plan'}
                </span>
                {subscription?.expiryDateIST && (
                  <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-bold">
                    Expiry: {subscription.expiryDateIST} ({subscription.remainingDays}d left)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {subscription && (
              <button
                onClick={() => setExtendTrialModal(true)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-amber-600" /> Extend Trial
              </button>
            )}

            <button
              onClick={() => navigate(`/superadmin/payments?action=record&ownerId=${id}`)}
              className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <DollarSign className="w-3.5 h-3.5" /> Record Payment
            </button>

            {organization.isActive ? (
              <button
                onClick={() => { setBlockAction('block'); setBlockModal(true); }}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-bold flex items-center gap-1.5"
              >
                <Ban className="w-3.5 h-3.5" /> Block Owner
              </button>
            ) : (
              <button
                onClick={() => { setBlockAction('unblock'); setBlockModal(true); }}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Unblock Owner
              </button>
            )}
          </div>
        </div>

        {/* Business Activity Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Employees</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">{stats.totalEmployees}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Leads</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">{stats.totalLeads}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Properties</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">{stats.totalProperties ?? 0}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Site Visits</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">{stats.totalSiteVisits ?? 0}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">Bookings</span>
            <p className="text-xl font-black text-slate-900 m-0 mt-0.5">{stats.totalBookings ?? 0}</p>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold">IG / FB</span>
            <p className="text-sm font-black text-slate-900 m-0 mt-1">
              {stats.totalInstagramAccounts ?? 0} IG • {stats.totalFacebookPages ?? 0} FB
            </p>
          </div>
          <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200">
            <span className="text-[11px] text-amber-800 font-semibold">Total Paid</span>
            <p className="text-lg font-black text-slate-900 m-0 mt-0.5">
              {formatCurrencyINR(stats.totalPaidAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* 360 Tab Navigation */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'overview',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Building2 className="w-3.5 h-3.5" /> Overview &amp; Subscription
                </span>
              ),
              children: (
                <div className="space-y-6 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-amber-500">
                      <h4 className="text-sm font-black text-slate-900 m-0 mb-2">Business &amp; Subscription</h4>
                      <div className="text-xs">
                        <InfoRow label="Business Name"><span className="font-bold text-slate-900">{organization.name}</span></InfoRow>
                        <InfoRow label="Official Email"><span className="font-semibold">{organization.email}</span></InfoRow>
                        <InfoRow label="Phone">{organization.phone || 'N/A'}</InfoRow>
                        <InfoRow label="Subscription Status"><StatusBadge status={subscription?.status || 'none'} /></InfoRow>
                        <InfoRow label="Subscription Start">{formatDateIST(subscription?.subscriptionStartDate || subscription?.trialStartDate)}</InfoRow>
                        <InfoRow label="Subscription Expiry" last>{formatDateIST(subscription?.expiryDate)}</InfoRow>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-slate-800">
                      <h4 className="text-sm font-black text-slate-900 m-0 mb-2">Owner Credentials</h4>
                      <div className="text-xs">
                        <InfoRow label="Owner Name"><span className="font-bold text-slate-900">{owner.firstName} {owner.lastName}</span></InfoRow>
                        <InfoRow label="Login Email"><span className="font-semibold">{owner.email}</span></InfoRow>
                        <InfoRow label="Assigned Role"><span className="capitalize font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{owner.role}</span></InfoRow>
                        <InfoRow label="Account Status"><StatusBadge status={owner.accountStatus} /></InfoRow>
                        <InfoRow label="Email Verified"><span className="font-bold text-emerald-600">{owner.isEmailVerified ? 'Yes' : 'No'}</span></InfoRow>
                        <InfoRow label="Last Login" last>{owner.lastLoginAt ? formatDateIST(owner.lastLoginAt, true) : 'Never'}</InfoRow>
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'instagram',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Instagram className="w-3.5 h-3.5" /> Instagram Accounts ({instagramAccounts.length})
                </span>
              ),
              children: (
                <div className="pt-4">
                  <InstagramAccountsTable
                    accounts={instagramAccounts}
                    emptyTitle="No Instagram accounts connected by this Owner"
                  />
                </div>
              ),
            },
            {
              key: 'meta',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Share2 className="w-3.5 h-3.5" /> Facebook &amp; Instant Forms
                </span>
              ),
              children: (
                <div className="pt-4">
                  {metaIntegration ? (
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 m-0">Connected Account: {metaIntegration.facebookUserName || 'Active Profile'}</h4>
                          <p className="text-xs text-slate-500 mt-0.5 m-0">Imported {metaIntegration.totalLeadsImported} Total Leads • Last Sync: {formatDateIST(metaIntegration.lastSyncAt, true)}</p>
                        </div>
                        <StatusBadge status={metaIntegration.status} />
                      </div>

                      <div className="border-t border-slate-200 pt-3">
                        <h5 className="text-xs font-bold text-slate-900 mb-2">Connected Pages &amp; Forms</h5>
                        <div className="space-y-2">
                          {(metaIntegration.pages || []).map((page) => (
                            <div key={page.pageId} className="p-3 rounded-lg bg-white border border-slate-200">
                              <div className="flex justify-between text-xs font-semibold text-slate-800">
                                <span>{page.pageName} (ID: {page.pageId})</span>
                                <span className={page.isSubscribedToWebhook ? 'text-emerald-600' : 'text-slate-400'}>
                                  {page.isSubscribedToWebhook ? 'Webhook Subscribed' : 'Not Subscribed'}
                                </span>
                              </div>
                              {page.forms?.length > 0 && (
                                <div className="mt-2 text-[11px] text-slate-500 space-y-1">
                                  {page.forms.map((form) => (
                                    <div key={form.formId} className="flex justify-between">
                                      <span>• {form.formName} ({form.formId})</span>
                                      <span className="text-slate-700 font-medium">{form.leadsCount} leads</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
                      <Share2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700 m-0">No Facebook Account Connected</p>
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'employees',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Users className="w-3.5 h-3.5" /> Employees &amp; Access ({employees.length})
                </span>
              ),
              children: (
                <div className="pt-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <TableHead>
                        <th className="px-4 py-3">Staff Name</th>
                        <th className="px-4 py-3">Email &amp; Phone</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Department</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Last Active</th>
                        <th className="px-4 py-3 text-center">Super Admin Control</th>
                      </TableHead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {employees.map((emp) => {
                          const isOwnerRow = ownerRoles.includes(emp.role);
                          const isEmpBlocked = emp.individualBlock?.isBlocked || !emp.isActive;
                          return (
                            <tr key={emp._id} className="hover:bg-amber-50/40 transition-colors">
                              <td className="px-4 py-3 font-semibold text-slate-900">{emp.firstName} {emp.lastName}</td>
                              <td className="px-4 py-3">{emp.email}<br /><span className="text-[10px] text-slate-500">{emp.phone}</span></td>
                              <td className="px-4 py-3 font-bold text-slate-800 text-[11px] capitalize">{emp.role.replace('_', ' ')}</td>
                              <td className="px-4 py-3 text-slate-600">{emp.department} • {emp.designation}</td>
                              <td className="px-4 py-3">
                                <StatusBadge status={emp.individualBlock?.isBlocked ? 'blocked' : emp.accountStatus} />
                              </td>
                              <td className="px-4 py-3 text-slate-500 text-[11px]">
                                {emp.lastLoginAt ? formatDateIST(emp.lastLoginAt) : 'Never'}
                              </td>
                              <td className="px-4 py-3 text-center">
                                {isOwnerRow ? (
                                  <span className="text-[10px] font-bold text-slate-400">Owner Account</span>
                                ) : isEmpBlocked ? (
                                  <button
                                    onClick={() => { setEmpTarget(emp); setEmpAction('unblock'); }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold inline-flex items-center gap-1"
                                  >
                                    <CheckCircle className="w-3 h-3" /> Unblock
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => { setEmpTarget(emp); setEmpAction('block'); }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-[11px] font-bold inline-flex items-center gap-1"
                                  >
                                    <Ban className="w-3 h-3" /> Block
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
            {
              key: 'payments',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Receipt className="w-3.5 h-3.5" /> Payment History ({payments.length})
                </span>
              ),
              children: (
                <div className="pt-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <TableHead>
                        <th className="px-4 py-3">Reference</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Method &amp; UTR</th>
                        <th className="px-4 py-3">Date (IST)</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                      </TableHead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {payments.length === 0 ? (
                          <tr><td colSpan={6} className="py-8 text-center text-slate-400">No payment entries recorded</td></tr>
                        ) : (
                          payments.map((p) => (
                            <tr key={p._id} className="hover:bg-amber-50/40 transition-colors">
                              <td className="px-4 py-3 font-mono font-bold text-slate-900">{p.paymentReference}</td>
                              <td className="px-4 py-3 capitalize">{p.category.replace('_', ' ')}</td>
                              <td className="px-4 py-3">{p.paymentMethod} {p.transactionReference ? `(${p.transactionReference})` : ''}</td>
                              <td className="px-4 py-3">{formatDateIST(p.paymentDate, true)}</td>
                              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                              <td className="px-4 py-3 text-right font-black text-slate-900">{formatCurrencyINR(p.amount)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
            {
              key: 'features',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <ToggleLeft className="w-3.5 h-3.5" /> Module Access
                </span>
              ),
              children: (
                <div className="pt-4 space-y-4">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 m-0">Facebook Lead Integration Module</h4>
                        <p className="text-xs text-slate-500 mt-1 m-0">
                          Enables Meta Lead Ads synchronization, Facebook page connections, and leadform ingest.
                        </p>
                      </div>
                      <Switch
                        checked={entitlements?.facebookModuleEnabled}
                        onChange={handleToggleFacebook}
                      />
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'audit',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <History className="w-3.5 h-3.5" /> Audit History ({auditLogs.length})
                </span>
              ),
              children: (
                <div className="pt-4 space-y-2">
                  {auditLogs.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">No administrative actions logged yet</div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log._id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 border-l-4 border-l-amber-500 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{log.action}</span>
                          <span className="text-slate-600 ml-2">by {log.superAdminName}</span>
                          {log.details?.reason && <p className="text-[11px] text-slate-500 m-0 mt-0.5">Reason: {log.details.reason}</p>}
                        </div>
                        <span className="text-slate-400 text-[11px]">{formatDateIST(log.timestamp, true)}</span>
                      </div>
                    ))
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Extend Trial Modal */}
      <Modal
        open={extendTrialModal}
        onCancel={() => setExtendTrialModal(false)}
        onOk={handleExtendTrialSubmit}
        confirmLoading={extendLoading}
        title={<span className="text-slate-900 font-bold">Extend Free Trial</span>}
        okText="Extend Trial"
      >
        <div className="space-y-3 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Days</label>
            <Input type="number" value={extendDays} onChange={(e) => setExtendDays(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Extension Reason</label>
            <Input.TextArea rows={2} value={extendReason} onChange={(e) => setExtendReason(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* Block / Unblock Owner Modal */}
      <ConfirmModal
        open={blockModal}
        title={blockAction === 'block' ? `Block "${organization.name}"?` : `Unblock "${organization.name}"?`}
        content={
          blockAction === 'block'
            ? 'Blocking this Owner will restrict access for the Owner and all employees under them while preserving all CRM and Meta records.'
            : 'Unblocking this Owner will restore access for the Owner and non-blocked employees.'
        }
        confirmText={blockAction === 'block' ? 'Block Owner' : 'Unblock Owner'}
        isDanger={blockAction === 'block'}
        requireReason={true}
        loading={blockLoading}
        onConfirm={handleStatusToggleConfirm}
        onCancel={() => setBlockModal(false)}
      />

      {/* Block / Unblock Individual Employee Modal */}
      {empTarget && empAction && (
        <ConfirmModal
          open={!!empTarget}
          title={
            empAction === 'block'
              ? `Block Employee "${empTarget.firstName} ${empTarget.lastName}"?`
              : `Unblock Employee "${empTarget.firstName} ${empTarget.lastName}"?`
          }
          content={
            empAction === 'block'
              ? 'Blocking this employee restricts only this employee without affecting other employees or the Owner.'
              : 'Unblocking restores this employee’s individual access (subject to Owner account status).'
          }
          confirmText={empAction === 'block' ? 'Block Employee' : 'Unblock Employee'}
          isDanger={empAction === 'block'}
          requireReason={true}
          loading={empLoading}
          onConfirm={handleEmployeeBlockConfirm}
          onCancel={() => { setEmpTarget(null); setEmpAction(null); }}
        />
      )}
    </div>
  );
};
