import React from 'react';
import { Tooltip } from 'antd';

export const InstagramBarChart = ({
  data = [],
  series = [
    { key: 'inbound', label: 'Inbound', color: '#0F172A' },
    { key: 'outbound', label: 'Outbound', color: '#B88A2E' },
  ],
  labelKey = 'date',
  height = 180,
  emptyText = 'No activity data for this period.',
}) => {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-dashed border-[#E8E2D5] bg-[#F8F8F6] text-xs text-[#737373]"
        style={{ height }}
      >
        {emptyText}
      </div>
    );
  }

  const maxVal = Math.max(
    1,
    ...data.flatMap((row) => series.map((s) => Number(row[s.key] || 0)))
  );

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-end gap-4">
        {series.map((s) => (
          <div key={s.key} className="flex items-center gap-1.5 text-xs text-[#525252] font-medium">
            <span
              className="w-2.5 h-2.5 rounded-sm inline-block"
              style={{ backgroundColor: s.color }}
            />
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Bars */}
      <div
        className="flex items-end gap-1.5 sm:gap-2 pt-2 pb-1 px-1 overflow-x-auto"
        style={{ height }}
      >
        {data.map((row, idx) => {
          const xLabel = String(row[labelKey] || '');
          const shortLabel =
            xLabel.length >= 10 && xLabel.includes('-')
              ? xLabel.slice(5)
              : xLabel;

          const tooltipContent = (
            <div className="text-xs space-y-0.5">
              <div className="font-bold">{xLabel}</div>
              {series.map((s) => (
                <div key={s.key}>
                  {s.label}: <strong>{Number(row[s.key] || 0).toLocaleString()}</strong>
                </div>
              ))}
            </div>
          );

          return (
            <Tooltip key={idx} title={tooltipContent}>
              <div className="flex-1 min-w-[26px] h-full flex flex-col items-center justify-end gap-1 group cursor-pointer">
                <div className="w-full flex-1 flex items-end justify-center gap-0.5 sm:gap-1">
                  {series.map((s) => {
                    const val = Number(row[s.key] || 0);
                    const pct = Math.max(val > 0 ? 6 : 2, Math.round((val / maxVal) * 100));
                    return (
                      <div
                        key={s.key}
                        className="w-2 sm:w-3 rounded-t transition-all duration-200 group-hover:opacity-85"
                        style={{
                          height: `${pct}%`,
                          backgroundColor: s.color,
                          opacity: val > 0 ? 1 : 0.25,
                        }}
                      />
                    );
                  })}
                </div>
                <span className="text-[10px] text-[#737373] truncate max-w-full">
                  {shortLabel}
                </span>
              </div>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
};

export default InstagramBarChart;
