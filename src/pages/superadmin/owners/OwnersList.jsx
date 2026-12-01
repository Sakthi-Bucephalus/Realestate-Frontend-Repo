// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import superAdminApi from '../../../services/superAdminApi';
// import { StatusBadge } from '../../../components/superadmin/StatusBadge';
// import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
// import {
//   Search,
//   Filter,
//   Eye,
//   Ban,
//   CheckCircle,
//   FileSpreadsheet,
//   Building2,
//   RefreshCw,
//   ExternalLink,
//   ChevronLeft,
//   ChevronRight,
//   Receipt,
//   Sparkles,
// } from 'lucide-react';
// import { Input, Select, Spin, message } from 'antd';

// export const OwnersList = () => {
//   const [owners, setOwners] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState('');
//   const [status, setStatus] = useState('');
//   const [subscriptionStatus, setSubscriptionStatus] = useState('');
//   const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

//   // Action modal state
//   const [selectedOwner, setSelectedOwner] = useState(null);
//   const [modalAction, setModalAction] = useState(null); // 'block' | 'unblock'
//   const [actionLoading, setActionLoading] = useState(false);

//   const navigate = useNavigate();

//   const fetchOwners = async (page = 1) => {
//     try {
//       setLoading(true);
//       const params = new URLSearchParams({
//         page: String(page),
//         limit: String(pagination.limit),
//         search,
//         status,
//         subscriptionStatus,
//       });

//       const res = await superAdminApi.get(`/owners?${params.toString()}`);
//       if (res.data.success) {
//         setOwners(res.data.data);
//         setPagination(res.data.pagination);
//       }
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Failed to fetch owners list');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchOwners(1);
//   }, [status, subscriptionStatus]);

//   const handleSearchSubmit = (e) => {
//     e.preventDefault();
//     fetchOwners(1);
//   };

//   const handleStatusToggleConfirm = async (reason) => {
//     if (!selectedOwner || !modalAction) return;

//     try {
//       setActionLoading(true);
//       const res = await superAdminApi.patch(`/owners/${selectedOwner.id}/status`, {
//         action: modalAction,
//         reason,
//       });

//       if (res.data.success) {
//         message.success(res.data.message);
//         setSelectedOwner(null);
//         setModalAction(null);
//         fetchOwners(pagination.page);
//       }
//     } catch (err) {
//       message.error(err.response?.data?.message || 'Failed to update owner status');
//     } finally {
//       setActionLoading(false);
//     }
//   };

//   const handleExportCsv = () => {
//     const token = localStorage.getItem('levoralead_superadmin_token');
//     const exportUrl = `${superAdminApi.defaults.baseURL}/reports/owners/export?token=${token}`;
//     window.open(exportUrl, '_blank');
//   };

//   // Avatar gradient generator
//   const getAvatarGradient = (name = '') => {
//     const gradients = [
//       'from-amber-500 to-amber-600',
//       'from-indigo-500 to-purple-600',
//       'from-emerald-500 to-teal-600',
//       'from-blue-500 to-cyan-600',
//       'from-rose-500 to-pink-600',
//     ];
//     const charCode = name.charCodeAt(0) || 0;
//     return gradients[charCode % gradients.length];
//   };

//   return (
//     <div className="space-y-6">
//       {/* Top Header Card */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm">
//         <div>
//           <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[10px] font-bold uppercase tracking-wider mb-1.5">
//             <Building2 className="w-3 h-3 text-blue-600" /> Tenant Operations
//           </div>
//           <h2 className="text-xl font-black text-slate-900 m-0">Real Estate Owners & Businesses</h2>
//           <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
//             Manage registered SaaS tenants, business profiles, 60-day evaluation status, and account lifecycle
//           </p>
//         </div>

//         <div className="flex items-center gap-3">
//           <button
//             onClick={handleExportCsv}
//             className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-amber-700 hover:border-amber-300 text-xs font-bold flex items-center gap-2 transition-all shadow-xs"
//           >
//             <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export CSV
//           </button>

//           <button
//             onClick={() => fetchOwners(pagination.page)}
//             className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-xs"
//             title="Refresh List"
//           >
//             <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
//           </button>
//         </div>
//       </div>

//       {/* Filter Bar */}
//       <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
//         <form onSubmit={handleSearchSubmit} className="w-full md:w-96 relative">
//           <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
//           <input
//             type="text"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search by business, owner name, or email..."
//             className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
//           />
//         </form>

//         <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto flex-wrap">
//           <Select
//             value={status}
//             onChange={(val) => setStatus(val)}
//             placeholder="Account Status"
//             className="flex-1 sm:w-36 font-semibold min-w-[130px]"
//             options={[
//               { value: '', label: 'All Accounts' },
//               { value: 'active', label: 'Active Only' },
//               { value: 'suspended', label: 'Suspended Only' },
//             ]}
//           />

//           <Select
//             value={subscriptionStatus}
//             onChange={(val) => setSubscriptionStatus(val)}
//             placeholder="Subscription"
//             className="flex-1 sm:w-40 font-semibold min-w-[140px]"
//             options={[
//               { value: '', label: 'All Subscriptions' },
//               { value: 'trial', label: '60-Day Trial' },
//               { value: 'active', label: 'Paid Active' },
//               { value: 'expired', label: 'Expired' },
//             ]}
//           />
//         </div>
//       </div>

//       {/* Data Table with World-Class Aesthetics */}
//       <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
//         <div className="overflow-x-auto">
//           <table className="w-full text-left text-xs text-slate-700">
//             <thead className="bg-slate-50/90 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-black">
//               <tr>
//                 <th className="px-5 py-3.5">Business & Owner</th>
//                 <th className="px-4 py-3.5">Contact</th>
//                 <th className="px-4 py-3.5">Account Status</th>
//                 <th className="px-4 py-3.5">Subscription</th>
//                 <th className="px-4 py-3.5 text-center">Remaining</th>
//                 <th className="px-4 py-3.5 text-center">Staff</th>
//                 <th className="px-4 py-3.5">Facebook Meta</th>
//                 <th className="px-4 py-3.5 text-right">Total Revenue</th>
//                 <th className="px-5 py-3.5 text-center">Actions</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-100">
//               {loading ? (
//                 <tr>
//                   <td colSpan={9} className="py-16 text-center text-slate-400 font-bold">
//                     <Spin />
//                     <p className="mt-2 text-xs">Loading Owners Directory...</p>
//                   </td>
//                 </tr>
//               ) : owners.length === 0 ? (
//                 <tr>
//                   <td colSpan={9} className="py-16 text-center text-slate-400">
//                     <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
//                     <p className="font-bold text-slate-700 m-0">No Owner records found</p>
//                     <p className="text-xs text-slate-400 m-0 mt-1">Try modifying search or filter criteria</p>
//                   </td>
//                 </tr>
//               ) : (
//                 owners.map((owner) => (
//                   <tr key={owner.id} className="hover:bg-slate-50/90 transition-colors group">
//                     {/* Business & Owner with Colorful Gradient Avatar */}
//                     <td className="px-5 py-4">
//                       <div className="flex items-center gap-3">
//                         <div
//                           className={`w-9 h-9 rounded-xl bg-gradient-to-br ${getAvatarGradient(
//                             owner.businessName
//                           )} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs`}
//                         >
//                           {owner.businessName.charAt(0).toUpperCase()}
//                         </div>
//                         <div>
//                           <div
//                             className="font-bold text-slate-900 hover:text-amber-700 cursor-pointer transition-colors"
//                             onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
//                           >
//                             {owner.businessName}
//                           </div>
//                           <div className="text-[11px] text-amber-800 font-semibold mt-0.5">
//                             {owner.ownerName}
//                           </div>
//                         </div>
//                       </div>
//                     </td>

//                     {/* Contact */}
//                     <td className="px-4 py-4">
//                       <div className="text-slate-800 font-medium">{owner.email}</div>
//                       <div className="text-[11px] text-slate-400 font-mono">{owner.phone || 'No phone'}</div>
//                     </td>

//                     {/* Account Status */}
//                     <td className="px-4 py-4">
//                       <StatusBadge status={owner.isActive ? 'active' : 'suspended'} />
//                     </td>

//                     {/* Subscription Status */}
//                     <td className="px-4 py-4">
//                       <StatusBadge status={owner.subscriptionStatus} />
//                       <div className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-wider">
//                         {owner.planName}
//                       </div>
//                     </td>

//                     {/* Remaining Days with visual urgency */}
//                     <td className="px-4 py-4 text-center">
//                       <span
//                         className={`inline-block px-2 py-0.5 rounded-md font-bold text-xs ${
//                           owner.remainingDays <= 5
//                             ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
//                             : 'bg-slate-50 text-slate-800 border border-slate-200'
//                         }`}
//                       >
//                         {owner.remainingDays}d
//                       </span>
//                     </td>

//                     {/* Staff Count */}
//                     <td className="px-4 py-4 text-center font-bold text-slate-800">
//                       <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs">
//                         {owner.totalEmployees}
//                       </span>
//                     </td>

//                     {/* Facebook Meta Status */}
//                     <td className="px-4 py-4">
//                       <StatusBadge status={owner.facebookStatus} />
//                     </td>

//                     {/* Total Paid Revenue */}
//                     <td className="px-4 py-4 text-right font-black text-emerald-600 text-sm">
//                       ₹{(owner.totalPaidAmount || 0).toLocaleString('en-IN')}
//                     </td>

//                     {/* Actions with Vivid Buttons */}
//                     <td className="px-5 py-4">
//                       <div className="flex items-center justify-center gap-2">
//                         <button
//                           onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
//                           className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-colors shadow-xs"
//                           title="View 360 Business Details"
//                         >
//                           <Eye className="w-3.5 h-3.5" />
//                         </button>

//                         <button
//                           onClick={() => navigate(`/superadmin/payments?action=record&ownerId=${owner.id}`)}
//                           className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-colors shadow-xs"
//                           title="Record Payment"
//                         >
//                           <Receipt className="w-3.5 h-3.5" />
//                         </button>

//                         {owner.isActive ? (
//                           <button
//                             onClick={() => {
//                               setSelectedOwner(owner);
//                               setModalAction('block');
//                             }}
//                             className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-colors shadow-xs"
//                             title="Suspend Owner Account"
//                           >
//                             <Ban className="w-3.5 h-3.5" />
//                           </button>
//                         ) : (
//                           <button
//                             onClick={() => {
//                               setSelectedOwner(owner);
//                               setModalAction('unblock');
//                             }}
//                             className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-colors shadow-xs"
//                             title="Reactivate Owner Account"
//                           >
//                             <CheckCircle className="w-3.5 h-3.5" />
//                           </button>
//                         )}
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* Pagination Footer */}
//         <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
//           <span>
//             Showing page <strong className="text-slate-900">{pagination.page}</strong> of{' '}
//             <strong className="text-slate-900">{pagination.totalPages}</strong> ({pagination.total} Total Owners)
//           </span>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => fetchOwners(pagination.page - 1)}
//               disabled={pagination.page <= 1 || loading}
//               className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-xs"
//             >
//               <ChevronLeft className="w-4 h-4" />
//             </button>
//             <button
//               onClick={() => fetchOwners(pagination.page + 1)}
//               disabled={pagination.page >= pagination.totalPages || loading}
//               className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-xs"
//             >
//               <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Confirmation Modal */}
//       {selectedOwner && modalAction && (
//         <ConfirmModal
//           open={!!selectedOwner}
//           title={modalAction === 'block' ? `Suspend "${selectedOwner.businessName}"?` : `Reactivate "${selectedOwner.businessName}"?`}
//           content={
//             modalAction === 'block'
//               ? 'Suspending this business will immediately terminate all active employee and owner sessions. The tenant will be locked out until explicitly reactivated.'
//               : 'Reactivating this business will restore login access for the Owner and associated employees.'
//           }
//           confirmText={modalAction === 'block' ? 'Suspend Account' : 'Reactivate Account'}
//           isDanger={modalAction === 'block'}
//           requireReason={true}
//           loading={actionLoading}
//           onConfirm={handleStatusToggleConfirm}
//           onCancel={() => {
//             setSelectedOwner(null);
//             setModalAction(null);
//           }}
//         />
//       )}
//     </div>
//   );
// };
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { ConfirmModal } from '../../../components/superadmin/ConfirmModal';
import {
  Search,
  Eye,
  Ban,
  CheckCircle,
  FileSpreadsheet,
  Building2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Receipt,
} from 'lucide-react';
import { Select, Spin, message } from 'antd';

export const OwnersList = () => {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Action modal state
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [modalAction, setModalAction] = useState(null); // 'block' | 'unblock'
  const [actionLoading, setActionLoading] = useState(false);

  const navigate = useNavigate();

  const fetchOwners = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        search,
        status,
        subscriptionStatus,
      });

      const res = await superAdminApi.get(`/owners?${params.toString()}`);
      if (res.data.success) {
        setOwners(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to fetch owners list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners(1);
  }, [status, subscriptionStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOwners(1);
  };

  const handleStatusToggleConfirm = async (reason) => {
    if (!selectedOwner || !modalAction) return;

    try {
      setActionLoading(true);
      const res = await superAdminApi.patch(`/owners/${selectedOwner.id}/status`, {
        action: modalAction,
        reason,
      });

      if (res.data.success) {
        message.success(res.data.message);
        setSelectedOwner(null);
        setModalAction(null);
        fetchOwners(pagination.page);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update owner status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCsv = () => {
    const token = localStorage.getItem('levoralead_superadmin_token');
    const exportUrl = `${superAdminApi.defaults.baseURL}/reports/owners/export?token=${token}`;
    window.open(exportUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />
        <div className="pl-2">
          <h2 className="text-xl font-black text-slate-900 m-0">Real Estate Owners & Businesses</h2>
          <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
            Manage registered SaaS tenants, business profiles, 60-day evaluation status, and account lifecycle
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 text-xs font-bold flex items-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export CSV
          </button>

          <button
            onClick={() => fetchOwners(pagination.page)}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-all"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="w-full md:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business, owner name, or email..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
          />
        </form>

        <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto flex-wrap">
          <Select
            value={status}
            onChange={(val) => setStatus(val)}
            placeholder="Account Status"
            className="flex-1 sm:w-36 font-semibold min-w-[130px]"
            options={[
              { value: '', label: 'All Accounts' },
              { value: 'active', label: 'Active Only' },
              { value: 'suspended', label: 'Suspended Only' },
            ]}
          />

          <Select
            value={subscriptionStatus}
            onChange={(val) => setSubscriptionStatus(val)}
            placeholder="Subscription"
            className="flex-1 sm:w-40 font-semibold min-w-[140px]"
            options={[
              { value: '', label: 'All Subscriptions' },
              { value: 'trial', label: '60-Day Trial' },
              { value: 'active', label: 'Paid Active' },
              { value: 'expired', label: 'Expired' },
            ]}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-slate-200 text-[11px] font-bold">
              <tr>
                <th className="px-5 py-3.5">Business & Owner</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Account Status</th>
                <th className="px-4 py-3.5">Subscription</th>
                <th className="px-4 py-3.5 text-center">Remaining</th>
                <th className="px-4 py-3.5 text-center">Staff</th>
                <th className="px-4 py-3.5">Facebook Meta</th>
                <th className="px-4 py-3.5 text-right">Total Revenue</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-400 font-bold">
                    <Spin />
                    <p className="mt-2 text-xs">Loading Owners Directory...</p>
                  </td>
                </tr>
              ) : owners.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-400">
                    <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700 m-0">No Owner records found</p>
                    <p className="text-xs text-slate-400 m-0 mt-1">Try modifying search or filter criteria</p>
                  </td>
                </tr>
              ) : (
                owners.map((owner) => (
                  <tr key={owner.id} className="hover:bg-amber-50/40 transition-colors group">
                    {/* Business & Owner */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 font-black text-sm flex items-center justify-center shrink-0">
                          {owner.businessName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div
                            className="font-bold text-slate-900 hover:text-amber-700 cursor-pointer transition-colors"
                            onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                          >
                            {owner.businessName}
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                            {owner.ownerName}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-4 py-4">
                      <div className="text-slate-800 font-medium">{owner.email}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{owner.phone || 'No phone'}</div>
                    </td>

                    {/* Account Status */}
                    <td className="px-4 py-4">
                      <StatusBadge status={owner.isActive ? 'active' : 'suspended'} />
                    </td>

                    {/* Subscription Status */}
                    <td className="px-4 py-4">
                      <StatusBadge status={owner.subscriptionStatus} />
                      <div className="text-[10px] text-slate-500 mt-1 font-semibold">
                        {owner.planName}
                      </div>
                    </td>

                    {/* Remaining Days */}
                    <td className="px-4 py-4 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md font-bold text-xs ${
                          owner.remainingDays <= 5
                            ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
                            : 'bg-slate-50 text-slate-800 border border-slate-200'
                        }`}
                      >
                        {owner.remainingDays}d
                      </span>
                    </td>

                    {/* Staff Count */}
                    <td className="px-4 py-4 text-center font-bold text-slate-800">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs">
                        {owner.totalEmployees}
                      </span>
                    </td>

                    {/* Facebook Meta Status */}
                    <td className="px-4 py-4">
                      <StatusBadge status={owner.facebookStatus} />
                    </td>

                    {/* Total Paid Revenue */}
                    <td className="px-4 py-4 text-right font-black text-slate-900 text-sm">
                      ₹{(owner.totalPaidAmount || 0).toLocaleString('en-IN')}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => navigate(`/superadmin/owners/${owner.id}`)}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-colors"
                          title="View 360 Business Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => navigate(`/superadmin/payments?action=record&ownerId=${owner.id}`)}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                          title="Record Payment"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                        </button>

                        {owner.isActive ? (
                          <button
                            onClick={() => {
                              setSelectedOwner(owner);
                              setModalAction('block');
                            }}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition-colors"
                            title="Suspend Owner Account"
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedOwner(owner);
                              setModalAction('unblock');
                            }}
                            className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-colors"
                            title="Reactivate Owner Account"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>
            Showing page <strong className="text-slate-900">{pagination.page}</strong> of{' '}
            <strong className="text-slate-900">{pagination.totalPages}</strong> ({pagination.total} Total Owners)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchOwners(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchOwners(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {selectedOwner && modalAction && (
        <ConfirmModal
          open={!!selectedOwner}
          title={modalAction === 'block' ? `Suspend "${selectedOwner.businessName}"?` : `Reactivate "${selectedOwner.businessName}"?`}
          content={
            modalAction === 'block'
              ? 'Suspending this business will immediately terminate all active employee and owner sessions. The tenant will be locked out until explicitly reactivated.'
              : 'Reactivating this business will restore login access for the Owner and associated employees.'
          }
          confirmText={modalAction === 'block' ? 'Suspend Account' : 'Reactivate Account'}
          isDanger={modalAction === 'block'}
          requireReason={true}
          loading={actionLoading}
          onConfirm={handleStatusToggleConfirm}
          onCancel={() => {
            setSelectedOwner(null);
            setModalAction(null);
          }}
        />
      )}
    </div>
  );
};