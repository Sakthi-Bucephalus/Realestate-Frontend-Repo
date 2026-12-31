import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { ProfileAvatar } from '../../../components/common/ProfileAvatar';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { DateFilterBar } from '../../../components/superadmin/DateFilterBar';
import { formatDateIST } from '../../../utils/assetUrl';
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Shield,
  Users,
  ArrowUpDown,
} from 'lucide-react';
import { Select, Spin, Empty, Tabs, message } from 'antd';

export const UsersRolesPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('crm_users');

  const [users, setUsers] = useState([]);
  const [superAdmins, setSuperAdmins] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [orgFilter, setOrgFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [datePreset, setDatePreset] = useState('all_time');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [customError, setCustomError] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  const fetchUsers = useCallback(
    async (page = 1) => {
      if (datePreset === 'custom' && (!fromDate || !toDate)) return;
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          search,
          role: roleFilter,
          organizationId: orgFilter,
          accountStatus: statusFilter,
          datePreset,
          sortBy,
          sortOrder,
        });
        if (datePreset === 'monthly') {
          params.set('month', String(month));
          params.set('year', String(year));
        }
        if (datePreset === 'custom' && fromDate && toDate) {
          params.set('fromDate', fromDate);
          params.set('toDate', toDate);
        }

        const res = await superAdminApi.get(`/users?${params.toString()}`);
        if (res.data?.success) {
          setUsers(res.data.data || []);
          setAvailableRoles(res.data.availableRoles || []);
          setSuperAdmins(res.data.superAdmins || []);
          setPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
        }
      } catch (err) {
        message.error(err.response?.data?.message || 'Failed to load users and roles');
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, search, roleFilter, orgFilter, statusFilter, datePreset, month, year, fromDate, toDate, sortBy, sortOrder]
  );

  useEffect(() => {
    superAdminApi
      .get('/owners?limit=100')
      .then((res) => {
        if (res.data?.success) setOwners(res.data.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (datePreset !== 'custom') {
      fetchUsers(1);
    }
  }, [roleFilter, orgFilter, statusFilter, datePreset, month, year, sortBy, sortOrder]);

  const roleLabelMap = useMemo(() => {
    const map = {};
    availableRoles.forEach((r) => {
      map[r.value] = r.label;
    });
    return map;
  }, [availableRoles]);

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-xl border border-[#E8E2D5] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#182230] m-0">
            User &amp; Role Management
          </h2>
          <p className="text-xs text-[#667085] mt-1 m-0">
            Inspect all platform users, organizational roles, tenant isolation, and Super Admin accounts
          </p>
        </div>
        <button
          onClick={() => fetchUsers(pagination.page)}
          className="p-2.5 rounded-lg bg-white border border-[#E8E2D5] text-[#667085] hover:text-[#182230] self-start sm:self-auto"
          title="Refresh Users"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B88A2E]' : ''}`} />
        </button>
      </div>

      {/* Role Distribution Pills */}
      {availableRoles.length > 0 && (
        <div className="bg-white p-4 rounded-xl border border-[#E8E2D5] shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#667085] m-0 mb-2.5">
            Active Roles Across Platform
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRoleFilter('')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                roleFilter === ''
                  ? 'bg-[#0F172A] text-[#DEC07A] border-[#0F172A]'
                  : 'bg-[#F8F8F6] text-[#182230] border-[#E8E2D5] hover:border-[#DEC07A]'
              }`}
            >
              All Roles
            </button>
            {availableRoles.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRoleFilter(roleFilter === r.value ? '' : r.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  roleFilter === r.value
                    ? 'bg-[#0F172A] text-[#DEC07A] border-[#0F172A]'
                    : 'bg-[#FCF8EF] text-[#8C671D] border-[#DEC07A]/60 hover:bg-[#F5EBD3]'
                }`}
              >
                {r.label} ({r.count ?? 0})
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-[#E8E2D5] rounded-xl p-5 shadow-card">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'crm_users',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Users className="w-3.5 h-3.5" /> Organization Users ({pagination.total})
                </span>
              ),
              children: (
                <div className="space-y-4 pt-2">
                  {/* Filters */}
                  <div className="p-4 rounded-xl bg-[#F8F8F6] border border-[#E8E2D5] space-y-3">
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          fetchUsers(1);
                        }}
                        className="w-full lg:w-80 relative"
                      >
                        <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search name, email, phone, or business..."
                          className="w-full bg-white border border-[#E8E2D5] rounded-lg py-2 pl-9 pr-16 text-xs text-[#182230] focus:outline-none focus:border-[#B88A2E]"
                        />
                        <button
                          type="submit"
                          className="absolute right-1.5 top-1.5 px-2.5 py-0.5 rounded bg-[#0F172A] text-[#DEC07A] text-[11px] font-bold"
                        >
                          Search
                        </button>
                      </form>

                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Select
                          value={orgFilter}
                          onChange={setOrgFilter}
                          showSearch
                          optionFilterProp="label"
                          className="w-52 font-semibold"
                          options={[
                            { value: '', label: 'All Owners / Businesses' },
                            ...owners.map((o) => ({
                              value: o.id,
                              label: `${o.businessName} (${o.ownerName})`,
                            })),
                          ]}
                        />
                        <Select
                          value={roleFilter}
                          onChange={setRoleFilter}
                          className="w-48 font-semibold"
                          options={[
                            { value: '', label: 'All Roles' },
                            ...availableRoles.map((r) => ({ value: r.value, label: r.label })),
                          ]}
                        />
                        <Select
                          value={statusFilter}
                          onChange={setStatusFilter}
                          className="w-40 font-semibold"
                          options={[
                            { value: '', label: 'All Statuses' },
                            { value: 'active', label: 'Active' },
                            { value: 'suspended', label: 'Suspended' },
                            { value: 'deactivated', label: 'Deactivated' },
                            { value: 'blocked', label: 'Blocked' },
                          ]}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E8E2D5]">
                      <DateFilterBar
                        datePreset={datePreset}
                        onPresetChange={setDatePreset}
                        month={month}
                        year={year}
                        onMonthYearChange={(m, y) => {
                          setMonth(m);
                          setYear(y);
                        }}
                        fromDate={fromDate}
                        toDate={toDate}
                        onCustomRangeChange={(f, t) => {
                          setFromDate(f);
                          setToDate(t);
                          setCustomError('');
                        }}
                        onApplyCustomRange={() => {
                          if (!fromDate || !toDate) return setCustomError('Select both dates.');
                          if (fromDate > toDate) return setCustomError('From Date cannot exceed To Date.');
                          setCustomError('');
                          fetchUsers(1);
                        }}
                        onClear={() => {
                          setDatePreset('all_time');
                          setFromDate('');
                          setToDate('');
                          setCustomError('');
                        }}
                        customError={customError}
                      />
                    </div>
                  </div>

                  {/* Table (Desktop/Tablet) + Mobile Cards */}
                  <div className="hidden md:block overflow-x-auto rounded-xl border border-[#E8E2D5]">
                    <table className="w-full text-left text-xs text-[#182230]">
                      <thead className="bg-[#0F172A] text-[#DEC07A] uppercase text-[11px] font-bold tracking-wider">
                        <tr>
                          <th className="px-4 py-3">Photo</th>
                          <th
                            className="px-3 py-3 cursor-pointer"
                            onClick={() => {
                              setSortBy('firstName');
                              setSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'));
                            }}
                          >
                            <span className="inline-flex items-center gap-1">
                              Name <ArrowUpDown className="w-3 h-3" />
                            </span>
                          </th>
                          <th className="px-3 py-3">Business / Owner</th>
                          <th className="px-3 py-3">Email &amp; Phone</th>
                          <th className="px-3 py-3">Role</th>
                          <th className="px-3 py-3">Status</th>
                          <th
                            className="px-3 py-3 cursor-pointer"
                            onClick={() => {
                              setSortBy('createdAt');
                              setSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'));
                            }}
                          >
                            <span className="inline-flex items-center gap-1">
                              Registered <ArrowUpDown className="w-3 h-3" />
                            </span>
                          </th>
                          <th className="px-4 py-3 text-center">Owner View</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5EBD3]/60 bg-white">
                        {loading ? (
                          <tr>
                            <td colSpan={8} className="py-14 text-center"><Spin /></td>
                          </tr>
                        ) : users.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-12 text-center">
                              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No users match the selected filters" />
                            </td>
                          </tr>
                        ) : (
                          users.map((u) => {
                            const fullName = `${u.firstName || ''} ${u.lastName || ''}`.trim();
                            return (
                              <tr key={u._id} className="hover:bg-[#FCF8EF]/70 transition-colors">
                                <td className="px-4 py-3">
                                  <ProfileAvatar src={u.avatar} name={fullName || u.email} size="sm" />
                                </td>
                                <td className="px-3 py-3 font-bold text-[#182230]">
                                  {fullName}
                                  {u.employeeId && (
                                    <span className="block text-[10px] font-mono text-[#8C671D]">{u.employeeId}</span>
                                  )}
                                </td>
                                <td className="px-3 py-3 font-semibold text-[#182230]">
                                  {u.organizationId?.name || '—'}
                                </td>
                                <td className="px-3 py-3">
                                  <div className="text-[#525252]">{u.email}</div>
                                  <div className="text-[11px] font-mono text-[#737373]">{u.phone || '—'}</div>
                                </td>
                                <td className="px-3 py-3">
                                  <span className="px-2 py-0.5 rounded bg-[#FCF8EF] border border-[#DEC07A]/70 text-[#8C671D] text-[11px] font-bold">
                                    {roleLabelMap[u.role] || u.role}
                                  </span>
                                </td>
                                <td className="px-3 py-3">
                                  <StatusBadge status={u.individualBlock?.isBlocked ? 'blocked' : u.accountStatus} />
                                </td>
                                <td className="px-3 py-3 text-[11px] text-[#525252] whitespace-nowrap">
                                  {formatDateIST(u.createdAt)}
                                </td>
                                <td className="px-4 py-3 text-center">
                                  {u.organizationId?._id && (
                                    <button
                                      onClick={() => navigate(`/superadmin/owners/${u.organizationId._id}?tab=employees`)}
                                      className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] text-[#182230] hover:bg-[#FCF8EF]"
                                      title="Inspect in Owner Details"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Compact Cards */}
                  <div className="md:hidden divide-y divide-[#E8E2D5] rounded-xl border border-[#E8E2D5] bg-white overflow-hidden">
                    {loading ? (
                      <div className="py-10 text-center"><Spin /></div>
                    ) : users.length === 0 ? (
                      <div className="py-10 text-center"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No users match filters" /></div>
                    ) : (
                      users.map((u) => {
                        const fullName = `${u.firstName || ''} ${u.lastName || ''}`.trim();
                        return (
                          <div key={u._id} className="p-4 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ProfileAvatar src={u.avatar} name={fullName || u.email} size="sm" />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#182230] m-0 truncate">{fullName}</p>
                                  <p className="text-[11px] text-[#667085] m-0 truncate">{u.organizationId?.name || '—'}</p>
                                </div>
                              </div>
                              <StatusBadge status={u.individualBlock?.isBlocked ? 'blocked' : u.accountStatus} />
                            </div>
                            <div className="text-[11px] text-[#525252] flex flex-wrap items-center justify-between gap-2">
                              <span className="px-2 py-0.5 rounded bg-[#FCF8EF] border border-[#DEC07A]/70 text-[#8C671D] font-bold">
                                {roleLabelMap[u.role] || u.role}
                              </span>
                              <span>{u.email}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Pagination */}
                  <div className="flex items-center justify-between text-xs text-[#667085]">
                    <span>
                      Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> ({pagination.total} users)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => fetchUsers(pagination.page - 1)}
                        disabled={pagination.page <= 1 || loading}
                        className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => fetchUsers(pagination.page + 1)}
                        disabled={pagination.page >= pagination.totalPages || loading}
                        className="p-1.5 rounded-lg bg-white border border-[#E8E2D5] disabled:opacity-40"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'superadmins',
              label: (
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Shield className="w-3.5 h-3.5" /> Super Admin Accounts ({superAdmins.length})
                </span>
              ),
              children: (
                <div className="pt-2 overflow-x-auto rounded-xl border border-[#E8E2D5]">
                  <table className="w-full text-left text-xs text-[#182230]">
                    <thead className="bg-[#0F172A] text-[#DEC07A] uppercase text-[11px] font-bold tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Photo</th>
                        <th className="px-3 py-3">Full Name</th>
                        <th className="px-3 py-3">Email</th>
                        <th className="px-3 py-3">Phone</th>
                        <th className="px-3 py-3">Role</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Last Login</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5EBD3]/60 bg-white">
                      {superAdmins.map((sa) => (
                        <tr key={sa._id} className="hover:bg-[#FCF8EF]/70">
                          <td className="px-4 py-3">
                            <ProfileAvatar src={sa.avatar} name={sa.fullName} size="sm" />
                          </td>
                          <td className="px-3 py-3 font-bold">{sa.fullName}</td>
                          <td className="px-3 py-3 text-[#525252]">{sa.email}</td>
                          <td className="px-3 py-3 font-mono text-[11px]">{sa.phone || '—'}</td>
                          <td className="px-3 py-3">
                            <span className="px-2 py-0.5 rounded bg-[#0F172A] text-[#DEC07A] text-[10px] font-bold uppercase">
                              {sa.role}
                            </span>
                          </td>
                          <td className="px-3 py-3"><StatusBadge status={sa.accountStatus} /></td>
                          <td className="px-3 py-3 text-[11px] text-[#525252]">
                            {sa.lastLoginAt ? formatDateIST(sa.lastLoginAt, true) : 'Never'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
