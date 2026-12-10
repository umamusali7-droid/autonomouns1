import { useState } from 'react';
import type { CashFlowPoint, DateRangeKey } from '../types';

interface CashFlowChartProps {
  data: CashFlowPoint[];
  range: DateRangeKey;
  onRangeChange: (range: DateRangeKey) => void;
}

const RANGES: DateRangeKey[] = ['7D', '30D', '90D', 'YTD'];

export function CashFlowChart({ data, range, onRangeChange }: CashFlowChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(
    ...data.flatMap((d) => [d.inflow, d.outflow]),
    1
  );
  const yCeiling = Math.ceil(maxVal * 1.15);

  const totalInflow = data.reduce((acc, item) => acc + item.inflow, 0);
  const totalOutflow = data.reduce((acc, item) => acc + item.outflow, 0);
  const netFlow = totalInflow - totalOutflow;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Consolidated Cash Flow ($M USD)
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Inflows:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                ${totalInflow.toFixed(2)}M
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Outflows:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                ${totalOutflow.toFixed(2)}M
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Net:{' '}
              <strong
                className={`font-mono tabular-nums ${
                  netFlow >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {netFlow >= 0 ? '+' : ''}${netFlow.toFixed(2)}M
              </strong>
            </span>
          </div>
        </div>

        {/* Date Range Segmented Control */}
        <div role="group" aria-label="Select cash flow timeframe" className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start shrink-0">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => onRangeChange(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                range === r
                  ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mb-4 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-blue-700 dark:bg-blue-500 inline-block" aria-hidden="true" />
          Inflows
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600 inline-block" aria-hidden="true" />
          Outflows
        </span>
      </div>

      {/* Responsive Bar Grid */}
      <div
        role="img"
        aria-label={`Cash flow bar chart for ${range} timeframe`}
        className="relative h-56 flex items-end gap-3 sm:gap-5 pt-6 pb-2 border-b border-slate-200 dark:border-slate-800"
      >
        {/* Horizontal Reference Lines */}
        <div className="absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between pointer-events-none" aria-hidden="true">
          {[1, 0.5, 0].map((fraction) => (
            <div
              key={fraction}
              className="w-full border-t border-dashed border-slate-200/80 dark:border-slate-800/80 relative"
            >
              <span className="absolute -top-2.5 right-0 text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 pl-1">
                ${(yCeiling * fraction).toFixed(1)}M
              </span>
            </div>
          ))}
        </div>

        {data.map((point, idx) => {
          const inflowPct = Math.max((point.inflow / yCeiling) * 100, 3);
          const outflowPct = Math.max((point.outflow / yCeiling) * 100, 3);
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={point.label}
              tabIndex={0}
              aria-label={`${point.label}: Inflow $${point.inflow.toFixed(2)}M, Outflow $${point.outflow.toFixed(2)}M`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              className="relative z-10 flex-1 h-full flex flex-col justify-end items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
            >
              {/* Hover / Focus Tooltip */}
              {isHovered && (
                <div
                  role="status"
                  className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full bg-slate-950 dark:bg-slate-800 text-white px-2.5 py-1.5 rounded-md text-[11px] font-mono tabular-nums whitespace-nowrap shadow-md pointer-events-none z-20"
                >
                  <div>In: ${point.inflow.toFixed(2)}M</div>
                  <div className="text-slate-300">Out: ${point.outflow.toFixed(2)}M</div>
                </div>
              )}

              <div className="w-full max-w-[44px] h-full flex items-end justify-center gap-1 sm:gap-1.5 px-0.5">
                <div
                  style={{ height: `${inflowPct}%` }}
                  className="flex-1 bg-blue-700 dark:bg-blue-500 rounded-t-sm transition-opacity duration-150 group-hover:opacity-90"
                />
                <div
                  style={{ height: `${outflowPct}%` }}
                  className="flex-1 bg-slate-300 dark:bg-slate-600 rounded-t-sm transition-opacity duration-150 group-hover:opacity-90"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* X-Axis Labels */}
      <div className="flex items-center gap-3 sm:gap-5 pt-2.5">
        {data.map((point) => (
          <div
            key={point.label}
            className="flex-1 text-center text-xs font-mono text-slate-500 dark:text-slate-400 truncate"
          >
            {point.label}
          </div>
        ))}
      </div>
    </div>
  );
}
