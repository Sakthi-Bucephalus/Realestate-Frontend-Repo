import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  PlayCircle,
  Users2,
  Building2,
  MapPin,
  Briefcase,
  Receipt,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Crosshair,
  Layers,
} from 'lucide-react';
import { MetaOfficialIcon, FacebookOfficialIcon } from './BrandLogo';
import { useAuth } from '../../../context/AuthContext';
import { useSuperAdminAuth } from '../../../context/SuperAdminAuthContext';
import { getGetStartedTarget } from '../../../utils/authNavigation';

const HERO_TABS = [
  { id: 'overview', label: 'Operations Overview' },
  { id: 'leads', label: 'Leads & Meta Sync' },
  { id: 'gps', label: 'GPS Site Visits' },
  { id: 'bookings', label: 'Bookings & Ledger' },
];

export const HeroSection = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { isAuthenticated } = useAuth();
  const { isAuthenticated: isSuperAdminAuthenticated } = useSuperAdminAuth();
  const getStartedTarget = getGetStartedTarget({ isAuthenticated, isSuperAdminAuthenticated });

  const scrollToProcess = (e) => {
    e.preventDefault();
    const el = document.getElementById('process-map');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#0F172A] text-white pt-28 pb-16 sm:pt-36 sm:pb-24 border-b border-[#202C3D]"
    >
      {/* Subtle architectural grid & luxury gold ambient radial highlight */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #DEC07A 1px, transparent 1px), linear-gradient(to bottom, #DEC07A 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />
      <div
        className="absolute -top-32 right-0 w-[520px] h-[520px] rounded-full pointer-events-none opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #D6B46A 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Value Proposition & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E293B] border border-[#D6B46A]/40 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#DEC07A]">
              <Layers className="w-3.5 h-3.5 text-[#D6B46A]" />
              <span>Real Estate Business Operations Platform</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.13] text-white m-0">
              From First Lead to Final Booking.{' '}
              <span className="text-[#D6B46A]">
                Manage Your Entire Real Estate Business in One Place.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-xl m-0">
              Capture leads from Meta Ads, manage your sales team, organize property visits with GPS verification, close bookings, track payments, and monitor your entire real estate business from one powerful platform.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                to={getStartedTarget}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D6B46A] hover:bg-[#C5A257] text-[#0F172A] font-extrabold text-sm shadow-[0_8px_24px_rgba(214,180,106,0.28)] transition-all"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#process-map"
                onClick={scrollToProcess}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1E293B] hover:bg-[#273549] border border-[#334155] text-white font-bold text-sm transition-all"
              >
                <PlayCircle className="w-4 h-4 text-[#D6B46A]" />
                <span>Explore How It Works</span>
              </a>
            </div>

            {/* Meta Lead Ads Integration Trust Card (Accurate & Non-Misleading) */}
            <div className="p-4 rounded-2xl bg-[#162033] border border-[#26344B] flex items-start gap-3.5 max-w-xl">
              <div className="w-10 h-10 rounded-xl bg-[#0F172A] border border-[#26344B] flex items-center justify-center shrink-0">
                <MetaOfficialIcon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-white">
                    Meta Lead Ads Integration
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0F172A] border border-[#334155] text-[#DEC07A]">
                    Authorized Page &amp; Webhook Flow
                  </span>
                </div>
                <p className="text-xs text-[#A7B0C0] leading-relaxed m-0">
                  Connect your Facebook Lead Ads workflow and bring your incoming property enquiries directly into LevoraLead.
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: Interactive Product Workspace Composition */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            {/* Desktop Frame */}
            <div className="relative rounded-2xl bg-[#FFFFFF] text-[#182230] border border-[#DEC07A]/40 shadow-[0_24px_60px_rgba(0,0,0,0.5)] overflow-hidden">
              {/* Window Top Chrome */}
              <div className="bg-[#111827] px-4 py-2.5 flex items-center justify-between border-b border-[#202C3D]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-[11px] font-bold text-[#DEC07A] tracking-wide">
                    LevoraLead Workspace Preview
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-[#94A3B8] hidden sm:inline">
                  Illustrative Product Interface
                </span>
              </div>

              {/* Interactive Module Tabs */}
              <div className="bg-[#FCF8EF] px-3 py-2 border-b border-[#E8E2D5] flex items-center gap-1.5 overflow-x-auto">
                {HERO_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all ${
                        active
                          ? 'bg-[#0F172A] text-[#DEC07A] shadow-sm'
                          : 'text-[#667085] hover:text-[#182230] hover:bg-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Workspace Body */}
              <div className="p-4 sm:p-5 bg-[#F8F8F6] min-h-[340px] flex flex-col justify-between gap-4">
                {activeTab === 'overview' && (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { label: 'Lead Stages', val: 'Hot / Warm / Cold', icon: Users2, tone: 'text-[#8C671D]' },
                        { label: 'Inventory', val: 'Plots & Villas', icon: Building2, tone: 'text-indigo-700' },
                        { label: 'Site Visits', val: 'GPS Verified', icon: MapPin, tone: 'text-emerald-700' },
                        { label: 'Ledger', val: 'Advances & Dues', icon: Receipt, tone: 'text-blue-700' },
                      ].map((kpi) => {
                        const Icon = kpi.icon;
                        return (
                          <div
                            key={kpi.label}
                            className="bg-white rounded-xl border border-[#E8E2D5] p-2.5 shadow-subtle"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-bold uppercase text-[#737373]">
                                {kpi.label}
                              </span>
                              <Icon className={`w-3.5 h-3.5 ${kpi.tone}`} />
                            </div>
                            <span className="text-xs font-extrabold text-[#182230] block">
                              {kpi.val}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      {/* Pipeline Flow */}
                      <div className="sm:col-span-7 bg-white rounded-xl border border-[#E8E2D5] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#182230] flex items-center gap-1.5">
                            <BarChart3 className="w-3.5 h-3.5 text-[#B88A2E]" />
                            Sales Funnel Connected Flow
                          </span>
                          <span className="text-[10px] font-bold text-[#8C671D] bg-[#FCF8EF] px-2 py-0.5 rounded-full border border-[#F5EBD3]">
                            End-to-End CRM
                          </span>
                        </div>
                        {[
                          { stage: 'Meta Lead Capture & Assignment', width: '92%', color: 'bg-[#D6B46A]' },
                          { stage: 'Follow-ups & Property Matching', width: '74%', color: 'bg-[#0F172A]' },
                          { stage: 'GPS Verified Site Visits', width: '58%', color: 'bg-emerald-600' },
                          { stage: 'Booking Allocation & Payment Ledger', width: '44%', color: 'bg-indigo-600' },
                        ].map((row) => (
                          <div key={row.stage} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold text-[#475569]">
                              <span>{row.stage}</span>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            </div>
                            <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                              <div className={`h-full rounded-full ${row.color}`} style={{ width: row.width }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Mini GPS & Property Card */}
                      <div className="sm:col-span-5 bg-[#0F172A] text-white rounded-xl p-3.5 flex flex-col justify-between border border-[#202C3D]">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#DEC07A]">
                              Field Visit Verification
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                              100m Geofence
                            </span>
                          </div>
                          <div className="rounded-lg bg-[#1E293B] border border-[#334155] p-2.5 space-y-1.5 text-[11px]">
                            <div className="flex items-center gap-1.5 font-bold text-white">
                              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Explicit Check-In Capture</span>
                            </div>
                            <p className="text-[10px] text-[#CBD5E1] m-0">
                              Distance &amp; accuracy verified server-side against configured plot coordinates.
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-[#202C3D] flex items-center justify-between text-[10px] text-[#A7B0C0]">
                          <span className="inline-flex items-center gap-1">
                            <FacebookOfficialIcon className="w-3.5 h-3.5" /> Meta Sync Ready
                          </span>
                          <span className="text-[#DEC07A] font-bold">7 Org Roles</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'leads' && (
                  <div className="bg-white rounded-xl border border-[#E8E2D5] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#182230]">
                        Lead Management &amp; Meta Form Sync Preview
                      </span>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                        Webhook + CRM Pipeline
                      </span>
                    </div>
                    {[
                      { code: 'EF-LD-01', source: 'Meta Lead Ads', status: 'Hot', next: 'Assign & Schedule Visit' },
                      { code: 'EF-LD-02', source: 'Website Enquiry', status: 'Interested', next: 'Share Plot Brochure' },
                      { code: 'EF-LD-03', source: 'Manual Entry', status: 'In Progress', next: 'Follow-up Call Logged' },
                    ].map((row) => (
                      <div
                        key={row.code}
                        className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#F8F8F6] border border-[#E8E2D5] text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#8C671D]">{row.code}</span>
                          <span className="text-[#667085] text-[11px] ml-2">Source: {row.source}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] text-[10px] font-bold">
                            {row.status}
                          </span>
                          <span className="text-[11px] font-semibold text-[#182230]">{row.next}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'gps' && (
                  <div className="bg-[#0F172A] text-white rounded-xl p-4 space-y-3 border border-[#202C3D]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#DEC07A] flex items-center gap-1.5">
                        <Crosshair className="w-4 h-4" /> Explicit GPS Check-In / Check-Out Monitoring
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                        No Background Tracking
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="bg-[#1E293B] rounded-lg p-3 border border-[#334155] space-y-1">
                        <span className="text-[10px] uppercase font-bold text-emerald-400">On Check-In Click</span>
                        <p className="m-0 font-bold text-white">Property Geofence Verified</p>
                        <p className="m-0 text-[11px] text-[#CBD5E1]">
                          Captures latitude, longitude, accuracy, and server timestamp within configured property radius.
                        </p>
                      </div>
                      <div className="bg-[#1E293B] rounded-lg p-3 border border-[#334155] space-y-1">
                        <span className="text-[10px] uppercase font-bold text-blue-400">On Check-Out Click</span>
                        <p className="m-0 font-bold text-white">Duration &amp; Last Location Saved</p>
                        <p className="m-0 text-[11px] text-[#CBD5E1]">
                          Computes visit duration, stops GPS collection, and updates outcome readiness.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'bookings' && (
                  <div className="bg-white rounded-xl border border-[#E8E2D5] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#182230] flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#B88A2E]" />
                        Bookings &amp; Payment Ledger Workflow
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Atomic Unit Reservation
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2.5 rounded-lg bg-[#FCF8EF] border border-[#F5EBD3]">
                        <span className="text-[10px] text-[#737373] block">1. Allocation</span>
                        <strong className="text-xs text-[#182230]">Plot Reserved</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#FCF8EF] border border-[#F5EBD3]">
                        <span className="text-[10px] text-[#737373] block">2. Advances</span>
                        <strong className="text-xs text-[#8C671D]">Token &amp; Stages</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#FCF8EF] border border-[#F5EBD3]">
                        <span className="text-[10px] text-[#737373] block">3. Balances</span>
                        <strong className="text-xs text-emerald-700">Live Ledger</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Trust Strip inside Frame */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8E2D5] text-[11px] text-[#667085]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B88A2E]" />
                    Organization-isolated multi-tenant SaaS architecture
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Clock className="w-3.5 h-3.5 text-[#B88A2E]" />
                    Built for Builders, Agencies &amp; Plot Developers
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
