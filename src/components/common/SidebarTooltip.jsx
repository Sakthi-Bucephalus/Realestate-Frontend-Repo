import React from 'react';
import { Tooltip, Popover } from 'antd';
import { NavLink } from 'react-router-dom';

/**
 * Luxury Midnight-Navy + Gold tooltip/flyout wrapper for collapsed sidebar items.
 * - For leaf items: displays a crisp floating tooltip with optional badge text.
 * - For items with `subItems`: displays an interactive hover flyout menu so users
 *   can jump directly to any submenu route without expanding the sidebar.
 */
export const SidebarTooltip = ({
  enabled = false,
  label = '',
  badge = null,
  subItems = null,
  subHeader = '',
  activePath = '',
  onNavigate,
  children,
}) => {
  if (!enabled) return children;

  const hasSubItems = Array.isArray(subItems) && subItems.length > 0;

  if (hasSubItems) {
    const flyoutContent = (
      <div className="min-w-[210px] py-1">
        <div className="px-3 pb-2 mb-1.5 border-b border-[#26344B] flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold tracking-wide text-[#DEC07A] truncate">
            {label}
          </span>
          {subHeader && (
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#1E293B] text-[#94A3B8]">
              {subHeader}
            </span>
          )}
        </div>
        <div className="space-y-0.5 max-h-[65vh] overflow-y-auto px-1">
          {subItems.map((sub) => {
            const SubIcon = sub.icon;
            const isSubActive = activePath === sub.path;
            return (
              <NavLink
                key={sub.path}
                to={sub.path}
                onClick={onNavigate}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                  isSubActive
                    ? 'bg-[#D6B46A] text-[#0F172A] font-extrabold shadow-sm'
                    : 'text-[#CBD5E1] hover:text-white hover:bg-[#1E293B]'
                }`}
              >
                {SubIcon ? (
                  <SubIcon size={13} className="shrink-0" />
                ) : (
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isSubActive ? 'bg-[#0F172A]' : 'bg-[#D6B46A]/80'
                    }`}
                  />
                )}
                <span className="truncate">{sub.label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>
    );

    return (
      <Popover
        content={flyoutContent}
        placement="rightTop"
        trigger="hover"
        mouseEnterDelay={0.08}
        mouseLeaveDelay={0.14}
        arrow={{ pointAtCenter: false }}
        overlayInnerStyle={{
          backgroundColor: '#0F172A',
          border: '1px solid rgba(214, 180, 106, 0.35)',
          borderRadius: 14,
          padding: '8px 6px',
          boxShadow: '0 18px 42px rgba(0, 0, 0, 0.45)',
        }}
        color="#0F172A"
      >
        <div>{children}</div>
      </Popover>
    );
  }

  const tooltipContent = (
    <div className="flex items-center gap-2 px-0.5">
      <span className="text-xs font-bold tracking-tight text-white whitespace-nowrap">
        {label}
      </span>
      {badge && (
        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold leading-none">
          {badge}
        </span>
      )}
    </div>
  );

  return (
    <Tooltip
      title={tooltipContent}
      placement="right"
      mouseEnterDelay={0.08}
      mouseLeaveDelay={0.05}
      color="#0F172A"
      overlayInnerStyle={{
        backgroundColor: '#0F172A',
        border: '1px solid rgba(214, 180, 106, 0.38)',
        borderRadius: 10,
        padding: '6px 12px',
        boxShadow: '0 12px 28px rgba(0, 0, 0, 0.38)',
      }}
    >
      {children}
    </Tooltip>
  );
};
