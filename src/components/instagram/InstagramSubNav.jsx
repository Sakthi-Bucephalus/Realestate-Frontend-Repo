import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Link2,
  MessageSquareText,
  MessageCircleCode,
  Sparkles,
  Inbox,
  Film,
  History,
  BarChart2,
  Bell,
  Settings,
} from 'lucide-react';

export const INSTAGRAM_NAV_ITEMS = [
  { label: 'Overview', path: '/instagram/overview', icon: LayoutGrid },
  { label: 'Connect Instagram', path: '/instagram/connect', icon: Link2 },
  { label: 'DM Automations', path: '/instagram/dm-automations', icon: MessageSquareText },
  { label: 'Comment Automations', path: '/instagram/comment-automations', icon: MessageCircleCode },
  { label: 'Story Automations', path: '/instagram/story-automations', icon: Sparkles },
  { label: 'Unified Inbox', path: '/instagram/inbox', icon: Inbox },
  { label: 'Posts & Reels', path: '/instagram/posts-reels', icon: Film },
  { label: 'History', path: '/instagram/history', icon: History },
  { label: 'Analytics', path: '/instagram/analytics', icon: BarChart2 },
  { label: 'Notifications', path: '/instagram/notifications', icon: Bell },
  { label: 'Settings', path: '/instagram/settings', icon: Settings },
];

export const InstagramSubNav = () => {
  return (
    <div className="mb-6 -mt-2 overflow-x-auto pb-1">
      <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E8E2D5] rounded-xl shadow-subtle min-w-max">
        {INSTAGRAM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0F172A] text-[#DEC07A] shadow-sm'
                    : 'text-[#667085] hover:text-[#262626] hover:bg-[#FCF8EF]'
                }`
              }
            >
              <Icon size={13} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
};

export default InstagramSubNav;
