import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CalendarCheck2,
  BarChart3,
  LogIn,
  LogOut,
  MapPin,
  Radar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const MONITORING_ROLES = [
  'managing_director',
  'owner',
  'md',
  'director',
  'business_manager',
  'zonal_manager',
  'sales_manager',
  'admin',
];

export const SiteVisitSubNav = () => {
  const { user, isMD } = useAuth();
  const canMonitor = isMD || MONITORING_ROLES.includes(user?.role);
  const isReferrals = user?.role === 'referrals';

  const tabs = [
    { to: '/site-visits', label: 'Site Visits', icon: CalendarCheck2, end: true },
    ...(!isReferrals
      ? [
          { to: '/site-visits/gps/overview', label: 'Location Overview', icon: BarChart3 },
          { to: '/site-visits/gps/check-ins', label: 'Check-in History', icon: LogIn },
          { to: '/site-visits/gps/check-outs', label: 'Check-out History', icon: LogOut },
          { to: '/site-visits/gps/map', label: 'Location Map', icon: MapPin },
        ]
      : []),
    ...(canMonitor
      ? [{ to: '/site-visits/gps/monitoring', label: 'Live GPS Monitoring', icon: Radar }]
      : []),
  ];

  return (
    <div className="bg-white rounded-xl border border-[#E8E2D5] p-1.5 shadow-subtle flex items-center gap-1 overflow-x-auto">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#0F172A] text-[#DEC07A] shadow-sm'
                  : 'text-[#667085] hover:text-[#182230] hover:bg-[#FCF8EF]'
              }`
            }
          >
            <Icon size={14} />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </div>
  );
};
