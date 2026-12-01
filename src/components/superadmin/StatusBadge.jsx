import React from 'react';

export const StatusBadge = ({ status, type = 'status' }) => {
  const normalized = (status || '').toLowerCase();

  const styles = {
    // Account / General Statuses
    active: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300/80 shadow-xs',
      dot: 'bg-emerald-500 animate-pulse',
    },
    trial: {
      bg: 'bg-amber-50 text-amber-900 border-amber-300/80 shadow-xs',
      dot: 'bg-amber-500 animate-pulse',
    },
    expired: {
      bg: 'bg-rose-50 text-rose-800 border-rose-300/80 shadow-xs',
      dot: 'bg-rose-500',
    },
    suspended: {
      bg: 'bg-rose-50 text-rose-800 border-rose-300/80 shadow-xs',
      dot: 'bg-rose-500',
    },
    deactivated: {
      bg: 'bg-slate-100 text-slate-700 border-slate-300 shadow-xs',
      dot: 'bg-slate-400',
    },
    blocked: {
      bg: 'bg-rose-50 text-rose-800 border-rose-300 shadow-xs',
      dot: 'bg-rose-500',
    },
    pending_verification: {
      bg: 'bg-sky-50 text-sky-800 border-sky-300 shadow-xs',
      dot: 'bg-sky-500 animate-pulse',
    },
    payment_pending: {
      bg: 'bg-amber-50 text-amber-900 border-amber-300 shadow-xs',
      dot: 'bg-amber-500 animate-pulse',
    },
    cancelled: {
      bg: 'bg-slate-100 text-slate-700 border-slate-300 shadow-xs',
      dot: 'bg-slate-400',
    },

    // Payment Statuses
    confirmed: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs',
      dot: 'bg-emerald-500',
    },
    pending: {
      bg: 'bg-amber-50 text-amber-900 border-amber-300 shadow-xs',
      dot: 'bg-amber-500 animate-pulse',
    },
    failed: {
      bg: 'bg-rose-50 text-rose-800 border-rose-300 shadow-xs',
      dot: 'bg-rose-500',
    },
    refunded: {
      bg: 'bg-purple-50 text-purple-800 border-purple-300 shadow-xs',
      dot: 'bg-purple-500',
    },

    // Meta Integration Statuses
    connected: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs',
      dot: 'bg-emerald-500 animate-pulse',
    },
    disconnected: {
      bg: 'bg-slate-100 text-slate-700 border-slate-300 shadow-xs',
      dot: 'bg-slate-400',
    },
    healthy: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs',
      dot: 'bg-emerald-500',
    },
    needs_reauthorization: {
      bg: 'bg-orange-50 text-orange-900 border-orange-300 shadow-xs',
      dot: 'bg-orange-500 animate-pulse',
    },
    error: {
      bg: 'bg-rose-50 text-rose-800 border-rose-300 shadow-xs',
      dot: 'bg-rose-500',
    },

    // Ticket Statuses
    open: {
      bg: 'bg-blue-50 text-blue-800 border-blue-300 shadow-xs',
      dot: 'bg-blue-500 animate-pulse',
    },
    in_progress: {
      bg: 'bg-amber-50 text-amber-900 border-amber-300 shadow-xs',
      dot: 'bg-amber-500 animate-pulse',
    },
    resolved: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs',
      dot: 'bg-emerald-500',
    },
    closed: {
      bg: 'bg-slate-100 text-slate-700 border-slate-300 shadow-xs',
      dot: 'bg-slate-400',
    },
  };

  const current = styles[normalized] || {
    bg: 'bg-slate-100 text-slate-700 border-slate-300 shadow-xs',
    dot: 'bg-slate-400',
  };
  const label = normalized.replace(/_/g, ' ').toUpperCase();

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide border transition-all ${current.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 shrink-0 ${current.dot}`} />
      {label}
    </span>
  );
};
