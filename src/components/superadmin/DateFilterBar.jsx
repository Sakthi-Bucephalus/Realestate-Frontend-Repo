import React from 'react';
import { Select, DatePicker, Button } from 'antd';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import dayjs from 'dayjs';

const QUICK_PRESETS = [
  { value: 'all_time', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'this_week', label: 'This Week' },
  { value: 'last_week', label: 'Last Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'this_year', label: 'This Year' },
  { value: 'monthly', label: 'Select Month & Year' },
  { value: 'custom', label: 'Custom Date Range' },
];

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export const DateFilterBar = ({
  datePreset,
  onPresetChange,
  month,
  year,
  onMonthYearChange,
  fromDate,
  toDate,
  onCustomRangeChange,
  onApplyCustomRange,
  onClear,
  customError = '',
}) => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let y = currentYear + 1; y >= 2022; y--) {
    years.push({ value: y, label: String(y) });
  }

  const stepMonth = (delta) => {
    const m = parseInt(month, 10) || new Date().getMonth() + 1;
    const y = parseInt(year, 10) || currentYear;
    const next = new Date(y, m - 1 + delta, 1);
    onMonthYearChange(next.getMonth() + 1, next.getFullYear());
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
        <Calendar className="w-3.5 h-3.5 text-amber-600" />
        <span className="hidden sm:inline">Date:</span>
      </div>

      <Select
        value={datePreset || 'all_time'}
        onChange={(val) => {
          onPresetChange(val);
          if (val === 'monthly' && (!month || !year)) {
            const now = new Date();
            onMonthYearChange(now.getMonth() + 1, now.getFullYear());
          }
        }}
        className="w-44 font-semibold"
        options={QUICK_PRESETS}
      />

      {datePreset === 'monthly' && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
            title="Previous Month"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <Select
            value={month || new Date().getMonth() + 1}
            onChange={(m) => onMonthYearChange(m, year || currentYear)}
            className="w-32 font-semibold"
            options={MONTHS}
          />
          <Select
            value={year || currentYear}
            onChange={(y) => onMonthYearChange(month || new Date().getMonth() + 1, y)}
            className="w-24 font-semibold"
            options={years}
          />
          <button
            type="button"
            onClick={() => stepMonth(1)}
            className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
            title="Next Month"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {datePreset === 'custom' && (
        <div className="flex items-center gap-2 flex-wrap">
          <DatePicker
            value={fromDate ? dayjs(fromDate) : null}
            onChange={(d) => onCustomRangeChange(d ? d.format('YYYY-MM-DD') : '', toDate)}
            placeholder="From Date"
            format="DD MMM YYYY"
            className="w-36"
          />
          <DatePicker
            value={toDate ? dayjs(toDate) : null}
            onChange={(d) => onCustomRangeChange(fromDate, d ? d.format('YYYY-MM-DD') : '')}
            placeholder="To Date"
            format="DD MMM YYYY"
            className="w-36"
          />
          <Button
            type="primary"
            size="small"
            onClick={onApplyCustomRange}
            className="!bg-[#B88A2E] hover:!bg-[#9F7624] !border-[#B88A2E] !text-white !font-bold !rounded-lg !h-8 !px-3"
          >
            Apply Filter
          </Button>
          {customError && <span className="text-[11px] font-semibold text-rose-600">{customError}</span>}
        </div>
      )}

      {datePreset && datePreset !== 'all_time' && (
        <button
          type="button"
          onClick={onClear}
          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
        >
          <X className="w-3 h-3" /> Clear
        </button>
      )}
    </div>
  );
};
