import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  MapPinOff,
  ShieldAlert,
  WifiOff,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export const GpsVerificationBadge = ({ status, isManuallyOverridden = false, compact = false }) => {
  const displayStatus = isManuallyOverridden ? 'Manually Overridden' : status || 'Pending';

  const configMap = {
    'GPS Verified': {
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
      dot: 'bg-emerald-500',
    },
    'Outside Property Location': {
      cls: 'bg-orange-50 text-orange-800 border-orange-200',
      icon: AlertTriangle,
      dot: 'bg-orange-500',
    },
    'Poor GPS Accuracy': {
      cls: 'bg-amber-50 text-amber-800 border-amber-300',
      icon: AlertTriangle,
      dot: 'bg-amber-500',
    },
    'Property GPS Not Configured': {
      cls: 'bg-slate-100 text-slate-700 border-slate-300',
      icon: MapPinOff,
      dot: 'bg-slate-400',
    },
    'GPS Permission Denied': {
      cls: 'bg-rose-50 text-rose-800 border-rose-200',
      icon: ShieldAlert,
      dot: 'bg-rose-500',
    },
    'GPS Unavailable': {
      cls: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: WifiOff,
      dot: 'bg-rose-500',
    },
    'Manually Overridden': {
      cls: 'bg-purple-50 text-purple-800 border-purple-200',
      icon: ShieldCheck,
      dot: 'bg-purple-500',
    },
    Pending: {
      cls: 'bg-gray-50 text-gray-600 border-gray-200',
      icon: Clock,
      dot: 'bg-gray-400',
    },
  };

  const cfg = configMap[displayStatus] || configMap.Pending;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${cfg.cls} ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      }`}
    >
      <Icon size={compact ? 11 : 12} className="flex-shrink-0" />
      <span className="truncate">{displayStatus}</span>
    </span>
  );
};
