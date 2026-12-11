import { useMemo, useState } from 'react';
import { ArrowRight, BarChart3, Layers, PieChart, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useInViewOnce } from '../portal/useScrollReveal';

const GROUP_COLORS = {
  'A+': '#A71940',
  'A-': '#E64B68',
  'B+': '#10B981',
  'B-': '#34D399',
  'AB+': '#D98A9E',
  'AB-': '#8B5CF6',
  'O+': '#F59E0B',
  'O-': '#FB7185',
};

function getStockMeta(units) {
  if (units <= 0) {
    return {
      label: 'Unavailable',
      dot: 'bg-slate-400 dark:bg-[#C9AAB5]',
      pill: 'bg-slate-500/15 text-slate-600 dark:text-[#C9AAB5]',
    };
  }
  if (units <= 10) {
    return {
      label: 'Critical',
      dot: 'bg-[#E64B68]',
      pill: 'bg-[#A71940]/15 text-[#A71940] dark:bg-[#E64B68]/20 dark:text-[#F8EDEF]',
    };
  }
  if (units < 18) {
    return {
      label: 'Low Stock',
      dot: 'bg-amber-500',
      pill: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    };
  }
  return {
    label: 'Available',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  };
}

export function BloodInventoryDonutChart({ bloodInventory = [], onSelectGroup }) {
  const { isDark } = useTheme();
  const [chartRef, inView] = useInViewOnce({ threshold: 0.15 });
  const [hoveredGroup, setHoveredGroup] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);

  const totalUnits = useMemo(
    () => bloodInventory.reduce((sum, item) => sum + Number(item.total_units || 0), 0),
    [bloodInventory]
  );

  const slices = useMemo(() => {
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return bloodInventory.map((item) => {
      const units = Number(item.total_units || 0);
      const ratio = totalUnits > 0 ? units / totalUnits : 0;
      const dashLength = ratio * circumference;
      const slice = {
        ...item,
        units,
        pct: totalUnits > 0 ? Math.round(ratio * 100) : 0,
        color: GROUP_COLORS[item.blood_group] || '#C9AAB5',
        dashArray: `${dashLength} ${circumference}`,
        dashOffset: -offset,
        meta: getStockMeta(units),
      };
      offset += dashLength;
      return slice;
    });
  }, [bloodInventory, totalUnits]);

  const focusedGroup = hoveredGroup || selectedGroup;
  const activeSlice = slices.find((s) => s.blood_group === focusedGroup) || null;
  const selectedSlice = slices.find((s) => s.blood_group === selectedGroup) || null;

  const toggleSelect = (grp) => {
    setSelectedGroup((prev) => (prev === grp ? null : grp));
  };

  return (
    <div
      ref={chartRef}
      className="glass-card relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#A71940]/12 pb-4 dark:border-[#D98A9E]/15">
        <div>
          <span className="glass-card-subtle inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#A71940] dark:text-[#D98A9E]">
            <PieChart className="h-3 w-3" />
            Inventory Distribution
          </span>
          <h3 className="font-display mt-1.5 text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
            Blood Group Reserve Share
          </h3>
          <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
            Hover to inspect share · Click any group to view batch summary
          </p>
        </div>

        {activeSlice ? (
          <div className="animate-panel-fade rounded-xl bg-gradient-to-r from-[#A71940] to-[#E64B68] px-3.5 py-2 text-right text-[#F8EDEF] shadow-md">
            <p className="text-[11px] font-bold text-[#F8EDEF]/90">
              Group {activeSlice.blood_group} · {activeSlice.pct}% of stock
            </p>
            <p className="text-xs font-extrabold tabular-nums">
              {activeSlice.units} units · {activeSlice.meta.label}
            </p>
          </div>
        ) : (
          <div className="glass-card-subtle rounded-xl px-3.5 py-2 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
              Total Reserve
            </p>
            <p className="font-display text-sm font-extrabold tabular-nums text-[#280D19] dark:text-[#F8EDEF]">
              {totalUnits} units
            </p>
          </div>
        )}
      </div>

      {totalUnits === 0 ? (
        <div className="glass-card-subtle my-10 rounded-2xl border-dashed p-8 text-center text-xs text-[#5C3244] dark:text-[#C9AAB5]">
          No blood units currently recorded in stock.
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="grid items-center gap-6 sm:grid-cols-12">
            {/* Inner Donut Well */}
            <div className="glass-card-subtle relative mx-auto flex items-center justify-center rounded-3xl p-4 sm:col-span-5">
              <svg viewBox="0 0 180 180" className="h-44 w-44 -rotate-90">
                <circle
                  cx="90"
                  cy="90"
                  r="64"
                  fill="none"
                  stroke={isDark ? 'rgba(217, 138, 158, 0.12)' : 'rgba(167, 25, 64, 0.08)'}
                  strokeWidth="22"
                />
                {slices.map((slice) => {
                  if (slice.units <= 0) return null;
                  const isFocused = focusedGroup === slice.blood_group;
                  const isDimmed = focusedGroup && !isFocused;
                  return (
                    <circle
                      key={slice.blood_group}
                      cx="90"
                      cy="90"
                      r="64"
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={isFocused ? 26 : 21}
                      strokeDasharray={inView ? slice.dashArray : `0 ${2 * Math.PI * 64}`}
                      strokeDashoffset={slice.dashOffset}
                      style={{ opacity: isDimmed ? 0.38 : 1 }}
                      className="cursor-pointer transition-all duration-300 ease-out"
                      onMouseEnter={() => setHoveredGroup(slice.blood_group)}
                      onMouseLeave={() => setHoveredGroup(null)}
                      onClick={() => toggleSelect(slice.blood_group)}
                    />
                  );
                })}
              </svg>

              {/* Center Figure */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-extrabold tabular-nums text-[#280D19] dark:text-[#F8EDEF]">
                  {activeSlice ? activeSlice.units : totalUnits}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
                  {activeSlice
                    ? `${activeSlice.blood_group} (${activeSlice.pct}%)`
                    : 'Total Units'}
                </span>
              </div>
            </div>

            {/* Interactive 8-Group Legend */}
            <div className="grid grid-cols-2 gap-2 sm:col-span-7">
              {slices.map((slice) => {
                const isSelected = selectedGroup === slice.blood_group;
                const isHovered = hoveredGroup === slice.blood_group;
                return (
                  <button
                    key={slice.blood_group}
                    type="button"
                    onMouseEnter={() => setHoveredGroup(slice.blood_group)}
                    onMouseLeave={() => setHoveredGroup(null)}
                    onClick={() => toggleSelect(slice.blood_group)}
                    className={`glass-card-subtle flex items-center justify-between rounded-2xl px-3 py-2.5 text-left text-xs transition-all duration-200 ${
                      isSelected
                        ? 'border-[#E64B68] ring-2 ring-[#E64B68]/25 shadow-md'
                        : isHovered
                          ? '-translate-y-0.5 border-[#E64B68]/40 shadow-sm'
                          : 'hover:border-[#E64B68]/30'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                        {slice.blood_group}
                      </span>
                      <span className={`h-1.5 w-1.5 rounded-full ${slice.meta.dot}`} />
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="font-bold text-[#280D19] dark:text-[#F8EDEF]">
                        {slice.units}
                      </span>
                      <span className="ml-1 text-[10px] text-[#7B5163] dark:text-[#C9AAB5]">
                        ({slice.pct}%)
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Blood Group Detail Strip */}
          {selectedSlice && (
            <div className="glass-card-strong animate-panel-fade flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#A71940] to-[#E64B68] font-display text-sm font-extrabold text-[#F8EDEF]">
                  {selectedSlice.blood_group}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#280D19] dark:text-[#F8EDEF]">
                      {selectedSlice.units} units ({selectedSlice.pct}% of total)
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${selectedSlice.meta.pill}`}>
                      {selectedSlice.meta.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                    Stored across {selectedSlice.batch_count ?? 0}{' '}
                    {selectedSlice.batch_count === 1 ? 'batch' : 'batches'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedGroup(null)}
                  aria-label="Clear selection"
                  className="rounded-xl p-1.5 text-[#7B5163] transition hover:bg-[#A71940]/10 hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]"
                >
                  <X className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectGroup?.(selectedSlice.blood_group)}
                  className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                >
                  <span>Inspect {selectedSlice.blood_group} Batches</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function OperationsAnalyticsChart({ counts = {}, componentBreakdown = [], onNavigate }) {
  const { isDark } = useTheme();
  const [chartRef, inView] = useInViewOnce({ threshold: 0.15 });
  const [mode, setMode] = useState('requests');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const totalReq = Number(counts.requests ?? 0);
  const pendingReq = Number(counts.pending_requests ?? 0);
  const fulfilledReq = Math.max(0, totalReq - pendingReq);
  const highPending = Number(counts.high_priority_pending ?? 0);
  const fulfilmentRate = totalReq > 0 ? Math.round((fulfilledReq / totalReq) * 100) : 0;

  const requestBars = useMemo(
    () => [
      {
        label: 'Total',
        fullLabel: 'Total Requests',
        value: totalReq,
        color: '#D98A9E',
        gradient: 'linear-gradient(180deg, #D98A9E 0%, #8C4760 100%)',
        target: 'blood_request',
      },
      {
        label: 'Fulfilled',
        fullLabel: 'Fulfilled Requests',
        value: fulfilledReq,
        color: '#10B981',
        gradient: 'linear-gradient(180deg, #34D399 0%, #059669 100%)',
        target: 'blood_request',
      },
      {
        label: 'Pending',
        fullLabel: 'Pending Requests',
        value: pendingReq,
        color: '#F59E0B',
        gradient: 'linear-gradient(180deg, #FBBF24 0%, #D97706 100%)',
        target: 'blood_request',
      },
      {
        label: 'Urgent',
        fullLabel: 'High Priority Pending',
        value: highPending,
        color: '#E64B68',
        gradient: 'linear-gradient(180deg, #E64B68 0%, #A71940 100%)',
        target: 'blood_request',
      },
    ],
    [totalReq, fulfilledReq, pendingReq, highPending]
  );

  const componentBars = useMemo(
    () =>
      componentBreakdown.map((c, idx) => {
        const palette = [
          { color: '#E64B68', gradient: 'linear-gradient(180deg, #E64B68 0%, #A71940 100%)' },
          { color: '#10B981', gradient: 'linear-gradient(180deg, #34D399 0%, #059669 100%)' },
          { color: '#D98A9E', gradient: 'linear-gradient(180deg, #D98A9E 0%, #8C4760 100%)' },
          { color: '#F59E0B', gradient: 'linear-gradient(180deg, #FBBF24 0%, #D97706 100%)' },
          { color: '#38BDF8', gradient: 'linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)' },
        ];
        const p = palette[idx % palette.length];
        return {
          label: c.component_type.replace('Red Blood Cells', 'RBC').replace('Cryoprecipitate', 'Cryo'),
          fullLabel: c.component_type,
          value: Number(c.total_units || 0),
          color: p.color,
          gradient: p.gradient,
          target: 'blood_stock',
        };
      }),
    [componentBreakdown]
  );

  const activeBars = mode === 'requests' ? requestBars : componentBars;
  const maxVal = Math.max(1, ...activeBars.map((b) => b.value));
  const midVal = Math.round(maxVal / 2);
  const hoveredBar = hoveredIdx !== null ? activeBars[hoveredIdx] : null;

  return (
    <div
      ref={chartRef}
      className="glass-card relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#A71940]/12 pb-4 dark:border-[#D98A9E]/15">
        <div>
          <span className="glass-card-subtle inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#A71940] dark:text-[#D98A9E]">
            {mode === 'requests' ? <BarChart3 className="h-3 w-3" /> : <Layers className="h-3 w-3" />}
            {mode === 'requests' ? 'Fulfilment Analytics' : 'Component Breakdown'}
          </span>
          <h3 className="font-display mt-1.5 text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
            {mode === 'requests' ? 'Blood Requests Overview' : 'Component Stock Mix'}
          </h3>
        </div>

        <div className="glass-card-subtle inline-flex rounded-xl p-1">
          <button
            type="button"
            onClick={() => {
              setMode('requests');
              setHoveredIdx(null);
            }}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              mode === 'requests'
                ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-xs'
                : 'text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
            }`}
          >
            Requests
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('components');
              setHoveredIdx(null);
            }}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              mode === 'components'
                ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-xs'
                : 'text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
            }`}
          >
            Components
          </button>
        </div>
      </div>

      {/* Chart Well */}
      {activeBars.length === 0 ? (
        <div className="glass-card-subtle my-10 rounded-2xl border-dashed p-8 text-center text-xs text-[#5C3244] dark:text-[#C9AAB5]">
          No analytics records available.
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col justify-between space-y-4">
          <div className="glass-card-subtle rounded-3xl p-4 sm:p-5">
            <div className="mb-3 flex h-7 items-center justify-between text-xs">
              {hoveredBar ? (
                <div className="animate-panel-fade inline-flex items-center gap-2 rounded-lg bg-[#280D19] px-3 py-1 text-[#F8EDEF] shadow-sm dark:bg-[#A71940]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: hoveredBar.color }}
                  />
                  <span className="font-bold">{hoveredBar.fullLabel}:</span>
                  <span className="font-extrabold tabular-nums">
                    {hoveredBar.value} {mode === 'requests' ? 'requests' : 'units'}
                  </span>
                </div>
              ) : (
                <span className="text-[11px] font-medium text-[#7B5163] dark:text-[#C9AAB5]">
                  Click any bar to open its records
                </span>
              )}
              <span className="text-[11px] font-bold tabular-nums text-[#7B5163] dark:text-[#C9AAB5]">
                Max: {maxVal}
              </span>
            </div>

            <div className="relative flex h-44 gap-3 pt-2">
              <div className="flex flex-col justify-between pb-7 text-right text-[10px] font-semibold tabular-nums text-[#7B5163] dark:text-[#C9AAB5]">
                <span>{maxVal}</span>
                <span>{midVal}</span>
                <span>0</span>
              </div>

              <div className="relative flex-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between"
                >
                  {[0, 1, 2].map((line) => (
                    <div
                      key={line}
                      className="w-full border-t border-dashed"
                      style={{
                        borderColor: isDark ? 'rgba(217,138,158,0.18)' : 'rgba(167,25,64,0.12)',
                      }}
                    />
                  ))}
                </div>

                <div className="relative z-10 flex h-full items-end justify-around gap-2.5 pb-7">
                  {activeBars.map((bar, idx) => {
                    const heightPct = Math.round((bar.value / maxVal) * 100);
                    const isHovered = hoveredIdx === idx;
                    return (
                      <button
                        key={bar.label}
                        type="button"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onClick={() => onNavigate?.(bar.target)}
                        className="group relative flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
                      >
                        <span className="mb-1 text-xs font-extrabold tabular-nums text-[#280D19] transition-transform group-hover:-translate-y-0.5 dark:text-[#F8EDEF]">
                          {bar.value}
                        </span>
                        <div className="flex w-full max-w-[46px] flex-1 items-end justify-center">
                          <div
                            className="w-full rounded-t-xl transition-all duration-700 ease-out group-hover:brightness-110"
                            style={{
                              height: inView ? `${bar.value > 0 ? Math.max(12, heightPct) : 4}%` : '0%',
                              background: bar.gradient,
                              boxShadow: isHovered ? `0 8px 18px -4px ${bar.color}55` : 'none',
                            }}
                          />
                        </div>
                        <span className="absolute -bottom-6 max-w-full truncate text-[11px] font-bold text-[#7B5163] group-hover:text-[#280D19] dark:text-[#C9AAB5] dark:group-hover:text-[#F8EDEF]">
                          {bar.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {mode === 'requests' && (
            <div className="glass-card-subtle flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-xs">
              <div>
                <span className="font-bold text-[#280D19] dark:text-[#F8EDEF]">Fulfilment Rate: </span>
                <span className="font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {fulfilmentRate}%
                </span>
                <span className="ml-1.5 text-[#5C3244] dark:text-[#C9AAB5]">
                  ({fulfilledReq} of {totalReq} fulfilled)
                </span>
              </div>
              {highPending > 0 && (
                <span className="rounded-full bg-[#A71940]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#A71940] dark:bg-[#E64B68]/20 dark:text-[#F8EDEF]">
                  {highPending} urgent
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
