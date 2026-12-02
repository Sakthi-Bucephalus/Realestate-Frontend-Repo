import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Webhook,
  Users2,
  UserCheck,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { FacebookOfficialIcon, MetaOfficialIcon } from './BrandLogo';

const META_FLOW_NODES = [
  { label: 'Facebook / Instagram Lead Ads', sub: 'Instant Form Campaigns', tone: 'bg-[#1877F2]/10 text-[#1877F2] border-[#1877F2]/30' },
  { label: 'Meta Integration', sub: 'Authorized OAuth & Webhook', tone: 'bg-[#0081FB]/10 text-[#0081FB] border-[#0081FB]/30' },
  { label: 'LevoraLead', sub: 'Tenant-Isolated Sync', tone: 'bg-[#0F172A] text-[#DEC07A] border-[#DEC07A]/50' },
  { label: 'Lead Management', sub: 'Structured CRM Pipeline', tone: 'bg-[#FCF8EF] text-[#8C671D] border-[#DEC07A]' },
  { label: 'Employee Assignment', sub: 'Manager Delegation', tone: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { label: 'Customer Follow-up', sub: 'Calls, Visits & Bookings', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
];

const WORKFLOW_STEPS = [
  'Run Facebook and Instagram lead generation campaigns with instant forms.',
  'Prospective buyers submit their enquiry details through supported Meta lead forms.',
  'Meta delivers lead payload notifications through the authorized integration and webhook workflow.',
  'LevoraLead synchronizes incoming lead details into your organization workspace.',
  'The enquiry immediately appears in the Leads Management module with source attribution.',
  'Authorized managers review and assign leads to the appropriate sales employees.',
  'Sales employees follow up, log notes, and guide prospects toward site visits and bookings.',
];

export const MetaIntegrationSection = () => {
  return (
    <section
      id="meta-integration"
      className="py-16 sm:py-24 bg-[#F7F4ED] border-b border-[#E8E2D5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#E8E2D5] text-xs font-extrabold text-[#182230] shadow-subtle">
            <MetaOfficialIcon className="w-4 h-4" />
            <span>Meta Lead Ads Workflow</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#182230] tracking-tight m-0">
            Your Facebook Leads. Automatically Connected to Your Sales Workflow.
          </h2>
          <p className="text-sm sm:text-base text-[#667085] leading-relaxed m-0">
            Eliminate manual CSV downloads and delayed follow-ups. Connect your authorized Facebook Pages to bring instant form enquiries straight into LevoraLead.
          </p>
        </div>

        {/* Visual Horizontal Integration Flow */}
        <div className="bg-white rounded-2xl border border-[#E8E2D5] p-5 sm:p-6 shadow-card">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-stretch">
            {META_FLOW_NODES.map((node, index) => (
              <div key={node.label} className="relative flex items-center">
                <div
                  className={`w-full h-full rounded-xl border p-3.5 flex flex-col justify-center ${node.tone}`}
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">
                    Stage 0{index + 1}
                  </span>
                  <span className="text-xs font-extrabold mt-0.5 block">{node.label}</span>
                  <span className="text-[11px] opacity-85 mt-0.5 block">{node.sub}</span>
                </div>
                {index < META_FLOW_NODES.length - 1 && (
                  <ArrowRight className="hidden lg:block w-4 h-4 text-[#B88A2E] mx-1 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Two-Column Breakdown: 7-Step Explanation + Realistic Illustrative Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 7-Step Flow */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8E2D5] p-6 sm:p-7 shadow-card space-y-4">
            <h3 className="text-lg font-extrabold text-[#182230] m-0">
              How Lead Synchronization Works
            </h3>

            <ol className="space-y-3 m-0 p-0 list-none">
              {WORKFLOW_STEPS.map((text, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#0F172A] text-[#DEC07A] text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm text-[#475569] leading-relaxed">{text}</span>
                </li>
              ))}
            </ol>

            {/* Scope Clarification: Available vs Expanding */}
            <div className="mt-4 p-3.5 rounded-xl bg-[#FCF8EF] border border-[#E8E2D5] flex items-start gap-2.5 text-xs text-[#475569]">
              <Info className="w-4 h-4 text-[#B88A2E] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#182230]">Supported Scope:</strong> Facebook Page OAuth connection, instant form selection, and webhook lead retrieval are actively supported. Additional Instagram campaign management features are expanded progressively and are not overstated. LevoraLead integrates via standard Meta APIs and is not an official Meta endorsement.
              </div>
            </div>
          </div>

          {/* Right: Illustrative Integration Console Preview */}
          <div className="lg:col-span-6 bg-[#0F172A] text-white rounded-2xl border border-[#202C3D] p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#202C3D]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1E293B] border border-[#334155] flex items-center justify-center">
                  <FacebookOfficialIcon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-white block">
                    Connect Meta Workspace Module
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">
                    Illustrative Integration Workflow Preview
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Webhook Sync Structure
              </span>
            </div>

            {/* Connection & Sync Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#162033] border border-[#26344B] space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#A7B0C0] font-semibold">Connected Account Status</span>
                  <ShieldCheck className="w-4 h-4 text-[#DEC07A]" />
                </div>
                <p className="text-xs font-bold text-white m-0">
                  Organization-Scoped OAuth Token
                </p>
                <p className="text-[11px] text-[#94A3B8] m-0">
                  Encrypted at rest; isolated per real estate organization tenant.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#162033] border border-[#26344B] space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#A7B0C0] font-semibold">Lead Synchronization</span>
                  <RefreshCw className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-xs font-bold text-white m-0">
                  Webhook + Manual Sync Ready
                </p>
                <p className="text-[11px] text-[#94A3B8] m-0">
                  Captures instant form submissions with campaign &amp; form attribution.
                </p>
              </div>
            </div>

            {/* Sample Incoming Lead Structure Card */}
            <div className="rounded-xl bg-white text-[#182230] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C671D] flex items-center gap-1.5">
                  <Webhook className="w-3.5 h-3.5 text-[#B88A2E]" />
                  Incoming Lead Payload Example (Sample Structure)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                  Source: Meta Lead Ads
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5]">
                  <span className="text-[10px] text-[#737373] block">Lead Source &amp; Form</span>
                  <strong className="text-[#182230]">Facebook Instant Form</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5]">
                  <span className="text-[10px] text-[#737373] block">Manager Assignment</span>
                  <strong className="text-[#182230] inline-flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#B88A2E]" /> Sales Executive
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5]">
                  <span className="text-[10px] text-[#737373] block">Next Action</span>
                  <strong className="text-emerald-700 inline-flex items-center gap-1">
                    <PhoneCall className="w-3.5 h-3.5" /> Follow-up &amp; Visit
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-[#A7B0C0] flex items-center gap-1.5">
                <Users2 className="w-3.5 h-3.5 text-[#DEC07A]" />
                Each organization connects and manages its own Meta Pages independently.
              </span>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D6B46A] hover:bg-[#C5A257] text-[#0F172A] text-xs font-extrabold transition-colors"
              >
                <span>Connect in Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
