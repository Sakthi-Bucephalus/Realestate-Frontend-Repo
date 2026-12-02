import React, { useState } from 'react';
import {
  LayoutDashboard,
  Share2,
  Users2,
  Building2,
  CalendarCheck2,
  MapPin,
  Briefcase,
  Receipt,
  UserCheck,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldCheck,
  Crosshair,
} from 'lucide-react';
import { SmartImage } from './SmartImage';
import residentialImg from '../../../assets/landing/residential-development.jpg';
import commercialImg from '../../../assets/landing/commercial-tower.jpg';
import { FacebookOfficialIcon } from './BrandLogo';

const MODULES = [
  {
    code: 'MODULE 01',
    id: 'dashboard',
    name: 'Business Dashboard',
    headline: 'Your Entire Business. One Clear Overview.',
    icon: LayoutDashboard,
    points: [
      'Total leads & new enquiries',
      'Lead conversion overview',
      'Site visit statistics',
      'Booking overview & velocity',
      'Revenue & pending payments',
      'Team performance summary',
      'Business & zone-level analytics',
    ],
  },
  {
    code: 'MODULE 02',
    id: 'meta',
    name: 'Meta Lead Ads Integration',
    headline: 'Bring Your Meta Leads Directly Into Your Business Workflow.',
    icon: Share2,
    points: [
      'Facebook Page connection via OAuth',
      'Meta Lead Ads integration',
      'Supported instant form lead synchronization',
      'Webhook-based lead updates',
      'Connected account status visibility',
      'Clear lead source identification',
    ],
  },
  {
    code: 'MODULE 03',
    id: 'leads',
    name: 'Lead Management & CRM',
    headline: 'Every Enquiry Has a Clear Next Step.',
    icon: Users2,
    points: [
      'Automatic Meta & manual lead creation',
      'Structured lead assignment to sales staff',
      'Customer contact & requirement details',
      'Hot, Warm, Cold classification',
      'Interested, Not Interested & In Progress statuses',
      'Complete lead history, search & filters',
    ],
  },
  {
    code: 'MODULE 04',
    id: 'properties',
    name: 'Properties & Plots',
    headline: 'Manage Every Property and Plot with Confidence.',
    icon: Building2,
    points: [
      'Property & plot inventory creation',
      'Plot numbers, area & facing specifications',
      'Base pricing & booking token amounts',
      'Property images & documentation',
      'Location, address & GPS coordinates',
      'Availability status & lead association',
    ],
  },
  {
    code: 'MODULE 05',
    id: 'site-visits',
    name: 'Site Visit Management',
    headline: 'Turn Customer Interest Into Real Property Visits.',
    icon: CalendarCheck2,
    points: [
      'Site visit scheduling from leads or customers',
      'Customer & property association',
      'Employee assignment & instructions',
      'Visit statuses (Scheduled, On The Way, Checked In, Completed, Cancelled, Missed)',
      'Customer feedback & visit outcomes',
      'Post-visit follow-up scheduling',
    ],
  },
  {
    code: 'MODULE 06',
    id: 'gps',
    name: 'GPS Location & Monitoring',
    headline: 'Know Where Your Site Visits Happen.',
    icon: MapPin,
    points: [
      'Explicit GPS check-in & check-out only (no continuous background tracking)',
      '100m default property geofence verification',
      'GPS accuracy & distance from property',
      'Check-in history & check-out history',
      'Google Maps visualization & geofence circles',
      'Authorized management monitoring',
    ],
  },
  {
    code: 'MODULE 07',
    id: 'bookings',
    name: 'Bookings & Deals',
    headline: 'Move Qualified Leads Towards Successful Bookings.',
    icon: Briefcase,
    points: [
      'Structured booking creation',
      'Atomic property unit allocation',
      'Customer booking & pricing details',
      'Booking advance amount tracking',
      'Deal approval & confirmation stages',
      'Cancellation workflow & agreement tracking',
    ],
  },
  {
    code: 'MODULE 08',
    id: 'payments',
    name: 'Payment Ledger',
    headline: 'Keep Every Customer Payment Organized.',
    icon: Receipt,
    points: [
      'Booking advance payments',
      'Installment & part-payment tracking',
      'Audited payment history',
      'Outstanding balance calculation',
      'Paid vs pending amount summaries',
      'Booking-wise payment ledger records',
    ],
  },
  {
    code: 'MODULE 09',
    id: 'employees',
    name: 'Employees & HR',
    headline: 'Manage Your People. Organize Your Teams.',
    icon: UserCheck,
    points: [
      'Employee onboarding & account lifecycle',
      '7-tier organizational hierarchy',
      'Business unit & zone assignments',
      'Team-level structure',
      'Granular role-based permissions',
      'Employee activity & performance visibility',
    ],
  },
  {
    code: 'MODULE 10',
    id: 'reports',
    name: 'Reports & Analytics',
    headline: 'Make Business Decisions with Clear Performance Insights.',
    icon: BarChart3,
    points: [
      'Lead source & stage reports',
      'Conversion efficiency analytics',
      'Employee & team performance',
      'Site visit compliance & GPS verification stats',
      'Booking & payment ledger reports',
      'Business & zone-level breakdowns with CSV export',
    ],
  },
];

const renderModulePreview = (moduleId) => {
  switch (moduleId) {
    case 'dashboard':
      return (
        <div className="bg-[#0F172A] text-white rounded-2xl border border-[#202C3D] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#202C3D] pb-3">
            <span className="text-xs font-extrabold text-[#DEC07A]">Executive Operations Overview</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-[#1E293B] text-[#CBD5E1]">Role-Scoped Data</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {['Leads Pipeline', 'Site Visits', 'Active Bookings', 'Ledger Collections'].map((k) => (
              <div key={k} className="bg-[#162033] border border-[#26344B] rounded-xl p-3">
                <span className="text-[10px] text-[#94A3B8] block">{k}</span>
                <span className="text-xs font-extrabold text-white mt-1 block">Real-Time View</span>
              </div>
            ))}
          </div>
          <div className="bg-[#162033] border border-[#26344B] rounded-xl p-4 space-y-2.5">
            <span className="text-[11px] font-bold text-[#DEC07A] block">Zone &amp; Team Performance Breakdown</span>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-[#0F172A]">North Zone • Leads &amp; Visits</div>
              <div className="p-2.5 rounded-lg bg-[#0F172A]">South Zone • Bookings</div>
              <div className="p-2.5 rounded-lg bg-[#0F172A]">Central • Payment Due</div>
            </div>
          </div>
        </div>
      );

    case 'meta':
      return (
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-4 shadow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FacebookOfficialIcon className="w-5 h-5" />
              <span className="text-xs font-extrabold text-[#182230]">Facebook Page &amp; Instant Form Sync</span>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Webhook Enabled
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#FCF8EF] border border-[#F5EBD3]">
              <span className="text-[10px] text-[#737373] block">Step 1</span>
              <strong>Authorize Page OAuth</strong>
            </div>
            <div className="p-3 rounded-xl bg-[#FCF8EF] border border-[#F5EBD3]">
              <span className="text-[10px] text-[#737373] block">Step 2</span>
              <strong>Subscribe Instant Forms</strong>
            </div>
            <div className="p-3 rounded-xl bg-[#FCF8EF] border border-[#F5EBD3]">
              <span className="text-[10px] text-[#737373] block">Step 3</span>
              <strong>Auto-Sync to Leads CRM</strong>
            </div>
          </div>
        </div>
      );

    case 'leads':
      return (
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#182230]">Lead Classification &amp; History</span>
            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">Hot</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">Warm</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">Cold</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">Interested</span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">In Progress</span>
            </div>
          </div>
          <div className="space-y-2">
            {[
              { stage: 'New Enquiry', detail: 'Captured from Meta Lead Ads or Manual Entry' },
              { stage: 'Assigned & Contacted', detail: 'Call outcome & next follow-up date logged' },
              { stage: 'Site Visit Scheduled', detail: 'Linked to target property & field employee' },
            ].map((r) => (
              <div key={r.stage} className="p-3 rounded-xl bg-[#F8F8F6] border border-[#E8E2D5] flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-[#182230]">{r.stage}</span>
                <span className="text-[11px] text-[#667085]">{r.detail}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'properties':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
          <div className="sm:col-span-5 rounded-2xl overflow-hidden border border-[#E8E2D5]">
            <SmartImage
              src={residentialImg}
              alt="Residential plot and villa property inventory"
              aspectClass="aspect-[4/3] sm:h-full"
              caption="Plots, Villas & Units"
            />
          </div>
          <div className="sm:col-span-7 bg-white rounded-2xl border border-[#E8E2D5] p-4 space-y-2.5 shadow-card">
            <span className="text-xs font-extrabold text-[#182230] block">Plot &amp; Unit Inventory Matrix</span>
            {[
              { unit: 'Plot / Unit Spec', meta: 'Area • Facing • Token Advance', tag: 'Available', cls: 'bg-emerald-50 text-emerald-700' },
              { unit: 'Reserved Unit Lock', meta: 'Linked to Active Booking', tag: 'Reserved', cls: 'bg-amber-50 text-amber-800' },
              { unit: 'GPS & Geofence Pin', meta: '100m Radius Configured', tag: 'GPS Ready', cls: 'bg-[#FCF8EF] text-[#8C671D]' },
            ].map((item) => (
              <div key={item.unit} className="p-2.5 rounded-xl bg-[#F8F8F6] border border-[#E8E2D5] flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#182230] block">{item.unit}</span>
                  <span className="text-[11px] text-[#667085]">{item.meta}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.cls}`}>{item.tag}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'site-visits':
      return (
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#182230]">Scheduled Site Visit Lifecycle</span>
            <span className="text-[11px] font-bold text-[#8C671D] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Activity History Logged
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
            {['Scheduled', 'On The Way', 'Checked In', 'Completed', 'Cancelled', 'Missed'].map((st) => (
              <div key={st} className="p-2.5 rounded-lg bg-[#FCF8EF] border border-[#F5EBD3] font-bold text-[#182230] text-center">
                {st}
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#667085] m-0">
            Includes purpose, employee instructions, outcome recording, and follow-up date synchronization to the Lead CRM.
          </p>
        </div>
      );

    case 'gps':
      return (
        <div className="bg-[#0F172A] text-white rounded-2xl border border-[#202C3D] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#DEC07A] flex items-center gap-1.5">
              <Crosshair className="w-4 h-4" /> Explicit Check-In &amp; Check-Out Geofencing
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
              No Continuous Tracking
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#162033] border border-[#26344B]">
              <strong className="text-emerald-400 block mb-1">Check-In Capture</strong>
              <p className="text-[11px] text-[#CBD5E1] m-0">
                Records lat/lng, accuracy, distance from property, and server timestamp only when the employee taps Check In.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#162033] border border-[#26344B]">
              <strong className="text-blue-400 block mb-1">Check-Out Capture</strong>
              <p className="text-[11px] text-[#CBD5E1] m-0">
                Computes total visit duration, stores last known checkout coordinates, and stops GPS collection immediately.
              </p>
            </div>
          </div>
        </div>
      );

    case 'bookings':
      return (
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3 shadow-card">
          <span className="text-xs font-extrabold text-[#182230] block">Booking &amp; Unit Allocation Flow</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#F8F8F6] border border-[#E8E2D5]">
              <strong className="block text-[#8C671D]">Draft / Pending</strong>
              <span className="text-[11px] text-[#667085]">Unit locked against double booking</span>
            </div>
            <div className="p-3 rounded-xl bg-[#FCF8EF] border border-[#DEC07A]">
              <strong className="block text-[#182230]">Confirmed Deal</strong>
              <span className="text-[11px] text-[#667085]">Authorized approval &amp; agreement</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <strong className="block text-emerald-800">Completed</strong>
              <span className="text-[11px] text-emerald-700">Full settlement &amp; handover</span>
            </div>
          </div>
        </div>
      );

    case 'payments':
      return (
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3 shadow-card">
          <span className="text-xs font-extrabold text-[#182230] block">Booking-Wise Payment Ledger</span>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#FCF8EF] border border-[#F5EBD3]">
              <span className="text-[10px] text-[#737373] block">Booking Advances</span>
              <strong className="text-[#182230]">UPI / NEFT / Cheque</strong>
            </div>
            <div className="p-3 rounded-xl bg-[#FCF8EF] border border-[#F5EBD3]">
              <span className="text-[10px] text-[#737373] block">Installments</span>
              <strong className="text-[#8C671D]">Milestone Schedule</strong>
            </div>
            <div className="p-3 rounded-xl bg-[#FCF8EF] border border-[#F5EBD3]">
              <span className="text-[10px] text-[#737373] block">Pending Balance</span>
              <strong className="text-emerald-700">Auto-Calculated</strong>
            </div>
          </div>
        </div>
      );

    case 'employees':
      return (
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 space-y-3 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#182230]">7-Role Organizational Hierarchy</span>
            <ShieldCheck className="w-4 h-4 text-[#B88A2E]" />
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            {[
              'Managing Director',
              'Director',
              'Business Manager',
              'Zonal Manager',
              'Sales Manager',
              'Mediator',
              'Referral',
            ].map((role) => (
              <span key={role} className="px-2.5 py-1 rounded-lg bg-[#FCF8EF] border border-[#DEC07A] text-[#182230]">
                {role}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-[#667085] m-0">
            Configure zone, team, reporting lines, and granular module permissions per role.
          </p>
        </div>
      );

    case 'reports':
    default:
      return (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
          <div className="sm:col-span-5 rounded-2xl overflow-hidden border border-[#E8E2D5]">
            <SmartImage
              src={commercialImg}
              alt="Commercial real estate portfolio performance analytics"
              aspectClass="aspect-[4/3] sm:h-full"
              caption="Executive Business Insights"
            />
          </div>
          <div className="sm:col-span-7 bg-[#0F172A] text-white rounded-2xl p-4 space-y-2.5 border border-[#202C3D]">
            <span className="text-xs font-extrabold text-[#DEC07A] block">Audited Reporting Suite</span>
            <ul className="space-y-1.5 text-[11px] text-[#CBD5E1] m-0 p-0 list-none">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Lead Acquisition &amp; Conversion Efficiency
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Visit Compliance Score &amp; GPS Verification Trends
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Bookings, Payment Receipts &amp; CSV Exports
              </li>
            </ul>
          </div>
        </div>
      );
  }
};

export const ProductModulesShowcase = () => {
  const [selectedId, setSelectedId] = useState(MODULES[0].id);
  const activeMod = MODULES.find((m) => m.id === selectedId) || MODULES[0];
  const ActiveIcon = activeMod.icon;

  return (
    <section id="features" className="py-16 sm:py-24 bg-white border-b border-[#E8E2D5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#B88A2E] block">
            Complete Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#182230] tracking-tight m-0">
            One Platform. Every Important Business Operation.
          </h2>
          <p className="text-sm sm:text-base text-[#667085] leading-relaxed m-0">
            Explore each LevoraLead module designed for real estate developers, sales managers, and field teams.
          </p>
        </div>

        {/* Interactive Editorial Spotlight (Selector + Rich Module Canvas) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Module Navigator */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const isSelected = mod.id === selectedId;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedId(mod.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-md'
                      : 'bg-[#F8F8F6] text-[#182230] border-[#E8E2D5] hover:bg-[#FCF8EF] hover:border-[#DEC07A]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#1E293B] text-[#DEC07A]' : 'bg-white text-[#8C671D] border border-[#E8E2D5]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span
                        className={`text-[9.5px] font-extrabold uppercase tracking-wider block ${
                          isSelected ? 'text-[#DEC07A]' : 'text-[#8C671D]'
                        }`}
                      >
                        {mod.code}
                      </span>
                      <span className="text-xs font-bold truncate block">{mod.name}</span>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#DEC07A]' : 'text-[#94A3B8]'}`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Editorial Detail + Bespoke Module UI */}
          <div className="lg:col-span-8 bg-[#F7F4ED] rounded-2xl border border-[#E8E2D5] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DEC07A] text-[11px] font-extrabold text-[#8C671D]">
                  <ActiveIcon className="w-3.5 h-3.5 text-[#B88A2E]" />
                  <span>{activeMod.code} — {activeMod.name}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#182230] m-0">
                  {activeMod.headline}
                </h3>
              </div>
            </div>

            {/* Module Capability List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeMod.points.map((pt) => (
                <div
                  key={pt}
                  className="flex items-start gap-2 bg-white rounded-xl border border-[#E8E2D5] px-3.5 py-2.5 text-xs font-semibold text-[#334155]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#B88A2E] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>

            {/* Distinct Tailored UI Preview */}
            <div>{renderModulePreview(activeMod.id)}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
