import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Clock,
  Droplets,
  MapPin,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useInViewOnce } from './useScrollReveal';

const ORDERED_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const COMPATIBILITY_GUIDE = {
  'A+': { canDonateTo: ['A+', 'AB+'], canReceiveFrom: ['A+', 'A-', 'O+', 'O-'] },
  'A-': { canDonateTo: ['A+', 'A-', 'AB+', 'AB-'], canReceiveFrom: ['A-', 'O-'] },
  'B+': { canDonateTo: ['B+', 'AB+'], canReceiveFrom: ['B+', 'B-', 'O+', 'O-'] },
  'B-': { canDonateTo: ['B+', 'B-', 'AB+', 'AB-'], canReceiveFrom: ['B-', 'O-'] },
  'AB+': { canDonateTo: ['AB+'], canReceiveFrom: ['All Groups'] },
  'AB-': { canDonateTo: ['AB+', 'AB-'], canReceiveFrom: ['AB-', 'A-', 'B-', 'O-'] },
  'O+': { canDonateTo: ['O+', 'A+', 'B+', 'AB+'], canReceiveFrom: ['O+', 'O-'] },
  'O-': { canDonateTo: ['All Groups'], canReceiveFrom: ['O-'] },
};

function getStockStatus(units) {
  if (units <= 0) {
    return {
      label: 'Unavailable',
      badgeCls:
        'bg-slate-500/10 text-slate-600 ring-slate-400/25 dark:bg-[#C9AAB5]/10 dark:text-[#C9AAB5] dark:ring-[#C9AAB5]/25',
      dotCls: 'bg-slate-400 dark:bg-[#C9AAB5]',
      barCls: 'from-slate-400/70 to-slate-400/40',
      borderHover: 'hover:border-slate-400/40 dark:hover:border-[#C9AAB5]/40',
      dropColor: '#9E7B89',
      dropBg: 'from-slate-200/60 to-slate-100/40 dark:from-[#401426]/80 dark:to-[#280D19]/80',
      pulseDot: false,
    };
  }
  if (units <= 10) {
    return {
      label: 'Critical',
      badgeCls:
        'bg-[#A71940]/12 text-[#A71940] ring-[#A71940]/30 dark:bg-[#E64B68]/20 dark:text-[#F8EDEF] dark:ring-[#E64B68]/40',
      dotCls: 'bg-[#E64B68]',
      barCls: 'from-[#A71940] to-[#E64B68]',
      borderHover: 'hover:border-[#E64B68]/50',
      dropColor: '#E64B68',
      dropBg: 'from-[#A71940]/15 to-[#E64B68]/10 dark:from-[#A71940]/35 dark:to-[#401426]/80',
      pulseDot: true,
    };
  }
  if (units < 18) {
    return {
      label: 'Low Stock',
      badgeCls:
        'bg-amber-500/12 text-amber-800 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30',
      dotCls: 'bg-amber-500 dark:bg-amber-400',
      barCls: 'from-amber-500 to-amber-400',
      borderHover: 'hover:border-amber-400/50',
      dropColor: '#D97706',
      dropBg: 'from-amber-500/15 to-amber-400/10 dark:from-amber-500/20 dark:to-[#401426]/80',
      pulseDot: true,
    };
  }
  return {
    label: 'Available',
    badgeCls:
      'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30',
    dotCls: 'bg-emerald-500 dark:bg-emerald-400',
    barCls: 'from-emerald-500 to-emerald-400',
    borderHover: 'hover:border-emerald-400/45',
    dropColor: '#10B981',
    dropBg: 'from-emerald-500/15 to-emerald-400/10 dark:from-emerald-500/20 dark:to-[#401426]/80',
    pulseDot: true,
  };
}

function formatUpdatedTime(isoString) {
  if (!isoString) return 'Syncing...';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'Recently updated';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function LiveBloodAvailabilitySection({
  inventory = [],
  fetchedAt,
  loading,
  selectedGroup,
  onSelectGroup,
  onRefresh,
  onViewCentersForGroup,
  onRequestOrDonate,
}) {
  const [sectionRef, inView] = useInViewOnce({ threshold: 0.12 });
  const [activeCard, setActiveCard] = useState(null);

  const normalizedInventory = useMemo(() => {
    const byGroup = new Map(inventory.map((item) => [item.blood_group, item]));
    return ORDERED_BLOOD_GROUPS.map((grp) => {
      const existing = byGroup.get(grp);
      return {
        blood_group: grp,
        total_units: Number(existing?.total_units || 0),
        bank_count: existing?.bank_count ?? null,
        banks: existing?.banks || [],
      };
    });
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    if (selectedGroup === 'All') return normalizedInventory;
    return normalizedInventory.filter((item) => item.blood_group === selectedGroup);
  }, [normalizedInventory, selectedGroup]);

  const maxUnits = Math.max(20, ...normalizedInventory.map((i) => i.total_units));
  const updatedLabel = formatUpdatedTime(fetchedAt);

  return (
    <section
      id="availability"
      ref={sectionRef}
      className="relative scroll-mt-24 space-y-7"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2.5">
          <div className="glass-card-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#A71940] dark:text-[#D98A9E]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span>Live Network Inventory</span>
            <span className="opacity-45">·</span>
            <span className="inline-flex items-center gap-1 text-[#5C3244] dark:text-[#C9AAB5]">
              <Clock className="h-3 w-3" />
              Updated {updatedLabel}
            </span>
          </div>

          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-3xl">
            Find the Blood You Need
          </h2>
          <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5] sm:text-base">
            Check real-time blood group availability across our connected blood banks. Click any blood group card to inspect compatibility and center stock.
          </p>
        </div>

        {/* Filter Pills + Refresh */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...ORDERED_BLOOD_GROUPS].map((grp) => {
            const active = selectedGroup === grp;
            return (
              <button
                key={grp}
                type="button"
                onClick={() => onSelectGroup(grp)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95 ${
                  active
                    ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-md shadow-[#A71940]/25'
                    : 'glass-card-subtle text-[#280D19] hover:border-[#A71940]/45 hover:text-[#A71940] dark:text-[#F8EDEF] dark:hover:border-[#E64B68]/45 dark:hover:text-[#D98A9E]'
                }`}
              >
                {grp}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onRefresh}
            title="Refresh blood availability"
            className="glass-card-subtle ml-1 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#280D19] transition-all duration-200 hover:border-[#E64B68]/45 hover:text-[#A71940] active:scale-95 dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-[#E64B68]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      {loading && inventory.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="glass-card h-48 animate-pulse rounded-3xl p-5"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredInventory.map((item, idx) => {
            const units = item.total_units;
            const pct = Math.min(100, Math.round((units / maxUnits) * 100));
            const status = getStockStatus(units);

            return (
              <button
                key={item.blood_group}
                type="button"
                onClick={() => setActiveCard(item)}
                style={{ animationDelay: `${idx * 55}ms` }}
                className={`glass-card group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.015] focus:outline-none focus:ring-2 focus:ring-[#E64B68]/40 ${status.borderHover} ${
                  inView ? 'animate-slide-up' : 'opacity-0'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#A71940] via-[#E64B68] to-[#D98A9E] opacity-75 transition-opacity duration-300 group-hover:opacity-100"
                />

                <svg
                  viewBox="0 0 80 100"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 -bottom-4 h-28 w-24 opacity-[0.06] transition-transform duration-500 group-hover:scale-110 group-hover:opacity-[0.1]"
                >
                  <path
                    d="M40 6C40 6 72 42 72 64C72 81.67 57.67 96 40 96C22.33 96 8 81.67 8 64C8 42 40 6 40 6Z"
                    fill={status.dropColor}
                  />
                </svg>

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${status.dropBg} ring-1 ring-inset ring-[#A71940]/15 transition-transform duration-300 group-hover:scale-105 dark:ring-[#D98A9E]/20`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="animate-drop-float h-6 w-6"
                        fill="none"
                      >
                        <path
                          d="M12 2.5C12 2.5 18.5 9.8 18.5 14.5C18.5 18.09 15.59 21 12 21C8.41 21 5.5 18.09 5.5 14.5C5.5 9.8 12 2.5 12 2.5Z"
                          fill={status.dropColor}
                        />
                        <path
                          d="M9.5 14.5C9.5 16.1 10.6 17.5 12 17.8"
                          stroke="#F8EDEF"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          opacity="0.75"
                        />
                      </svg>
                    </div>
                    <div>
                      <span className="font-display block text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF]">
                        {item.blood_group}
                      </span>
                      <span className="text-[11px] font-medium text-[#7B5163] dark:text-[#C9AAB5]">
                        {item.bank_count !== null
                          ? `${item.bank_count} ${item.bank_count === 1 ? 'center' : 'centers'}`
                          : 'Network total'}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${status.badgeCls}`}
                  >
                    <span className="relative flex h-1.5 w-1.5">
                      {status.pulseDot && (
                        <span
                          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${status.dotCls}`}
                        />
                      )}
                      <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${status.dotCls}`} />
                    </span>
                    {status.label}
                  </span>
                </div>

                <div className="relative z-10 mt-5 flex items-baseline justify-between">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-extrabold tabular-nums tracking-tight text-[#280D19] dark:text-[#F8EDEF]">
                      {units}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
                      units
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A71940] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1 dark:text-[#D98A9E]">
                    Details
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>

                <div className="relative z-10 mt-3 space-y-2">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#A71940]/10 ring-1 ring-inset ring-[#A71940]/10 dark:bg-[#280D19]/75 dark:ring-[#D98A9E]/15">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out ${status.barCls} ${
                        inView ? 'animate-bar-grow' : 'scale-x-0'
                      }`}
                      style={{ width: `${units > 0 ? Math.max(10, pct) : 0}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">
                    <span>Updated {updatedLabel}</span>
                    <span className="font-semibold tabular-nums">{pct}% cap</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {activeCard && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-[#280D19]/70 p-4 backdrop-blur-sm"
          onClick={() => setActiveCard(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="blood-group-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong animate-modal-enter relative w-full max-w-lg overflow-hidden rounded-3xl"
          >
            <div className="bg-gradient-to-r from-[#A71940] via-[#E64B68] to-[#A71940] px-6 py-5 text-[#F8EDEF]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#280D19]/30 text-2xl font-extrabold backdrop-blur-xs ring-1 ring-[#F8EDEF]/25">
                    {activeCard.blood_group}
                  </div>
                  <div>
                    <h3 id="blood-group-modal-title" className="font-display text-xl font-extrabold">
                      Blood Group {activeCard.blood_group} Availability
                    </h3>
                    <p className="mt-0.5 text-xs text-[#F8EDEF]/85">
                      {activeCard.total_units} units currently recorded · Updated {updatedLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setActiveCard(null)}
                  className="rounded-xl bg-[#280D19]/25 p-2 text-[#F8EDEF] transition hover:bg-[#280D19]/45"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Can Donate To
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#280D19] dark:text-[#F8EDEF]">
                    {(COMPATIBILITY_GUIDE[activeCard.blood_group]?.canDonateTo || []).join(', ')}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#A71940]/25 bg-[#A71940]/10 p-3.5 dark:border-[#D98A9E]/25 dark:bg-[#A71940]/20">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#A71940] dark:text-[#D98A9E]">
                    Can Receive From
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#280D19] dark:text-[#F8EDEF]">
                    {(COMPATIBILITY_GUIDE[activeCard.blood_group]?.canReceiveFrom || []).join(', ')}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
                  <Building2 className="h-3.5 w-3.5 text-[#E64B68]" />
                  Stock by Partner Blood Bank
                </h4>

                {activeCard.banks && activeCard.banks.length > 0 ? (
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {activeCard.banks.map((b, i) => (
                      <div
                        key={`${b.bank_id}-${b.component_type}-${i}`}
                        className="glass-card-subtle flex items-center justify-between rounded-2xl px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#280D19] dark:text-[#F8EDEF]">
                            {b.bank_name}
                          </p>
                          <p className="flex items-center gap-1.5 text-xs text-[#7B5163] dark:text-[#C9AAB5]">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{b.city || 'Regional Center'}</span>
                            <span>·</span>
                            <span>{b.component_type}</span>
                          </p>
                        </div>
                        <span className="shrink-0 rounded-xl bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                          {b.units_available} units
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="glass-card-subtle rounded-2xl p-4 text-xs text-[#5C3244] dark:text-[#C9AAB5]">
                    {activeCard.total_units > 0
                      ? 'Stock is available across connected regional blood banks. Filter the partner directory below to contact a center directly.'
                      : 'No units are currently available for this blood group. Register as a donor or contact a partner blood bank.'}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#A71940]/15 pt-4 dark:border-[#D98A9E]/15">
                <button
                  type="button"
                  onClick={() => {
                    const grp = activeCard.blood_group;
                    setActiveCard(null);
                    onViewCentersForGroup?.(grp);
                  }}
                  className="glass-card-subtle inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#280D19] transition hover:border-[#E64B68]/45 dark:text-[#F8EDEF]"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  <span>View Partner Centers</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const grp = activeCard.blood_group;
                    setActiveCard(null);
                    onRequestOrDonate?.(grp);
                  }}
                  className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <Droplets className="h-4 w-4" />
                  <span>Donate / Request {activeCard.blood_group}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
