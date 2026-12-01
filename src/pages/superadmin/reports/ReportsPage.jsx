import React from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { FileSpreadsheet, Download, Building2, Receipt, TrendingUp, Sparkles } from 'lucide-react';

export const ReportsPage = () => {
  const token = localStorage.getItem('levoralead_superadmin_token');
  const baseURL = superAdminApi.defaults.baseURL;

  const reports = [
    {
      title: 'Real Estate Owners Directory Report',
      description: 'Comprehensive directory of all registered business owners, contact info, subscription status, and revenue.',
      filename: 'LevoraLead_Owners_Report.csv',
      endpoint: `${baseURL}/reports/owners/export?token=${token}`,
      icon: Building2,
      topBorder: 'bg-gradient-to-r from-amber-400 to-yellow-500',
      iconBg: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/25',
      btnBg: 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md shadow-amber-500/20',
    },
    {
      title: 'Manual Subscription Payments Ledger',
      description: 'Detailed ledger of all confirmed, pending, and refunded manual SaaS subscription transactions.',
      filename: 'LevoraLead_Payments_Report.csv',
      endpoint: `${baseURL}/reports/payments/export?token=${token}`,
      icon: Receipt,
      topBorder: 'bg-gradient-to-r from-emerald-400 to-teal-500',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25',
      btnBg: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 m-0">Platform Reports & Data Export</h2>
        <p className="text-xs text-slate-500 mt-1 m-0 font-medium">
          Export standardized CSV reports compatible with Microsoft Excel, Google Sheets, and accounting software
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <div
              key={report.title}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden"
            >
              {/* Colorful Top Border Accent */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 ${report.topBorder}`} />

              <div>
                <div className="flex items-center gap-3.5 mb-4">
                  <div className={`p-3 rounded-2xl ${report.iconBg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-black text-slate-900 m-0">{report.title}</h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-6 font-medium">
                  {report.description}
                </p>
              </div>

              <a
                href={report.endpoint}
                download={report.filename}
                className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${report.btnBg}`}
              >
                <Download className="w-4 h-4" /> Download CSV Export
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};
