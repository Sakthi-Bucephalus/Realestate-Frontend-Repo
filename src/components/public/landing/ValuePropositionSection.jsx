import React from 'react';
import {
  Users2,
  GitBranch,
  Building2,
  MapPin,
  Briefcase,
  Receipt,
  UserCheck,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { SmartImage } from './SmartImage';
import residentialImg from '../../../assets/landing/residential-development.jpg';

const PILLARS = [
  {
    title: 'Lead Management',
    desc: 'Centralize Meta Lead Ads, website enquiries, and manual entries with Hot, Warm, Cold, and Interested stages.',
    icon: Users2,
  },
  {
    title: 'Sales Operations',
    desc: 'Assign leads to managers and mediators, log call notes, and schedule timely customer follow-ups.',
    icon: GitBranch,
  },
  {
    title: 'Property Management',
    desc: 'Organize residential plots, villas, apartments, and commercial units with pricing and availability tracking.',
    icon: Building2,
  },
  {
    title: 'GPS Site Visit Management',
    desc: 'Schedule property visits and verify field attendance through explicit Check-In and Check-Out GPS geofences.',
    icon: MapPin,
  },
  {
    title: 'Booking Management',
    desc: 'Reserve units cleanly, prevent double bookings, track deal confirmation, and handle cancellations safely.',
    icon: Briefcase,
  },
  {
    title: 'Payment Tracking',
    desc: 'Record token advances, installments, and final settlements against each booking with clear due balances.',
    icon: Receipt,
  },
  {
    title: 'Employee Management',
    desc: 'Structure your teams across MD, Director, Business, Zonal, Sales Managers, Mediators, and Referrals.',
    icon: UserCheck,
  },
  {
    title: 'Business Analytics',
    desc: 'Track conversion pipelines, visit compliance, booking velocity, and payment receipts from real records.',
    icon: BarChart3,
  },
];

export const ValuePropositionSection = () => {
  return (
    <section id="platform" className="py-16 sm:py-24 bg-white border-b border-[#E8E2D5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Editorial Column + Property Development Visual */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#B88A2E] block mb-2">
                Unified Operating Platform
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#182230] tracking-tight leading-tight m-0">
                Everything Your Real Estate Business Needs. Connected in One Platform.
              </h2>
              <p className="text-sm sm:text-base text-[#667085] leading-relaxed mt-3 mb-0">
                Replace disconnected spreadsheets, chat threads, and manual attendance logs with one structured system built specifically for real estate developers, brokers, and sales teams.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E8E2D5] shadow-card">
              <SmartImage
                src={residentialImg}
                alt="Modern residential villa and plotted community development managed in LevoraLead"
                aspectClass="aspect-[16/10]"
                caption="Residential Plots, Villas & Commercial Inventory"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#FCF8EF] border border-[#E8E2D5] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#B88A2E] shrink-0 mt-0.5" />
              <p className="text-xs text-[#475569] leading-relaxed m-0">
                <strong className="text-[#182230]">Built for real-world accountability:</strong> Every stage from lead capture to booking payment leaves a structured trail scoped to each user&apos;s organizational role.
              </p>
            </div>
          </div>

          {/* Right 8-Pillar Operational Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-[#F8F8F6] hover:bg-white border border-[#E8E2D5] hover:border-[#DEC07A] transition-all duration-200 shadow-subtle hover:shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#0F172A] text-[#DEC07A] flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#182230] m-0 mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#667085] leading-relaxed m-0">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
