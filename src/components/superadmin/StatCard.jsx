import React from 'react';

export const StatCard = ({
  title,
  value,
  subValue,
  icon: Icon,
  trend,
  color = 'gold',
  onClick,
}) => {
  const colorStyles = {
    gold: {
      borderHover: 'hover:border-amber-400/80 hover:shadow-amber-500/10',
      topStrip: 'bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500',
      iconBg: 'bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-md shadow-amber-500/25',
      badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
      glow: 'from-amber-400/5',
    },
    emerald: {
      borderHover: 'hover:border-emerald-400/80 hover:shadow-emerald-500/10',
      topStrip: 'bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25',
      badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      glow: 'from-emerald-400/5',
    },
    blue: {
      borderHover: 'hover:border-blue-400/80 hover:shadow-blue-500/10',
      topStrip: 'bg-gradient-to-r from-blue-400 via-indigo-500 to-sky-600',
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/25',
      badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
      glow: 'from-blue-400/5',
    },
    amber: {
      borderHover: 'hover:border-orange-400/80 hover:shadow-orange-500/10',
      topStrip: 'bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600',
      iconBg: 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/25',
      badgeBg: 'bg-orange-50 text-orange-800 border-orange-200',
      glow: 'from-orange-400/5',
    },
    violet: {
      borderHover: 'hover:border-violet-400/80 hover:shadow-violet-500/10',
      topStrip: 'bg-gradient-to-r from-violet-400 via-purple-500 to-indigo-600',
      iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-md shadow-purple-500/25',
      badgeBg: 'bg-purple-50 text-purple-800 border-purple-200',
      glow: 'from-purple-400/5',
    },
    rose: {
      borderHover: 'hover:border-rose-400/80 hover:shadow-rose-500/10',
      topStrip: 'bg-gradient-to-r from-rose-400 via-pink-500 to-rose-600',
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/25',
      badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
      glow: 'from-rose-400/5',
    },
  };

  const currentStyle = colorStyles[color] || colorStyles.gold;

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${currentStyle.borderHover} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Top Colorful Accent Strip */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${currentStyle.topStrip}`} />

      {/* Subtle Ambient Glow in Corner */}
      <div className={`absolute -right-8 -top-8 w-28 h-28 rounded-full bg-gradient-to-br ${currentStyle.glow} to-transparent blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500`} />

      <div className="flex items-center justify-between relative z-10">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        {Icon && (
          <div className={`p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110 ${currentStyle.iconBg}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3.5 flex items-baseline gap-2 relative z-10">
        <span className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-slate-950 transition-colors">
          {value}
        </span>
        {subValue && (
          <span className="text-xs text-slate-500 font-semibold truncate">
            {subValue}
          </span>
        )}
      </div>

      {trend && (
        <div className="mt-2.5 flex items-center gap-2 text-xs relative z-10">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[11px] border ${
              trend.isPositive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {trend.text}
          </span>
          <span className="text-slate-400 text-[11px]">vs previous cycle</span>
        </div>
      )}
    </div>
  );
};
