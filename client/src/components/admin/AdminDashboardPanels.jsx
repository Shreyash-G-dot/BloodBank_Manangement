import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Droplets,
  FlaskConical,
  HeartHandshake,
  Hospital,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useAnimatedCounter, useInViewOnce } from '../portal/useScrollReveal';
import {
  BloodGroupBadge,
  PriorityBadge,
  StatusBadge,
  TransactionTypeBadge,
} from '../StatusBadge';

function KpiCard({ item, index, active, onClick }) {
  const Icon = item.icon;
  const animatedVal = useAnimatedCounter(item.value, active, 850);

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ animationDelay: `${index * 65}ms` }}
      className={`glass-card animate-slide-up group relative overflow-hidden rounded-[1.5rem] p-5 text-left transition-all duration-300 hover:-translate-y-1.5 ${item.hoverRing}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-1 opacity-85 ${item.topBar}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-6 -bottom-6 h-24 w-24 rounded-full opacity-[0.12] transition-transform duration-500 group-hover:scale-125 ${item.orbBg}`}
      />
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
          {item.label}
        </span>
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-105 ${item.iconCls}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="font-display relative z-10 mt-3 text-3xl font-extrabold tabular-nums tracking-tight text-[#280D19] dark:text-[#F8EDEF]">
        {animatedVal}
      </p>
      <p className="relative z-10 mt-1.5 text-xs text-[#5C3244] dark:text-[#C9AAB5]">{item.sub}</p>
    </button>
  );
}

export function AdminKpiGrid({ counts = {}, onNavigate }) {
  const [ref, inView] = useInViewOnce({ threshold: 0.1 });

  const kpis = [
    {
      label: 'Total Blood Units',
      value: counts.total_units ?? 0,
      sub: `${counts.stock_batches ?? 0} batches across ${counts.blood_banks ?? 0} banks`,
      icon: Droplets,
      topBar: 'bg-gradient-to-r from-[#A71940] to-[#E64B68]',
      iconCls:
        'bg-[#A71940]/12 text-[#A71940] group-hover:bg-[#A71940] group-hover:text-[#F8EDEF] dark:bg-[#A71940]/30 dark:text-[#E64B68]',
      orbBg: 'bg-[#E64B68]',
      hoverRing: 'hover:border-[#E64B68]/45',
      target: 'blood_stock',
    },
    {
      label: 'Registered Donors',
      value: counts.donors ?? 0,
      sub: `${counts.donations ?? 0} donations (${counts.pending_donations ?? 0} pending)`,
      icon: HeartHandshake,
      topBar: 'bg-gradient-to-r from-emerald-500 to-emerald-400',
      iconCls:
        'bg-emerald-500/12 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/20 dark:text-emerald-300',
      orbBg: 'bg-emerald-500',
      hoverRing: 'hover:border-emerald-400/45',
      target: 'donor',
    },
    {
      label: 'Pending Requests',
      value: counts.pending_requests ?? 0,
      sub: `${counts.high_priority_pending ?? 0} high priority · ${counts.requests ?? 0} total`,
      icon: AlertTriangle,
      topBar: 'bg-gradient-to-r from-amber-500 to-amber-400',
      iconCls:
        'bg-amber-500/12 text-amber-700 group-hover:bg-amber-600 group-hover:text-white dark:bg-amber-500/20 dark:text-amber-300',
      orbBg: 'bg-amber-500',
      hoverRing: 'hover:border-amber-400/45',
      target: 'blood_request',
    },
    {
      label: 'Partner Network',
      value: (counts.hospitals ?? 0) + (counts.doctors ?? 0),
      sub: `${counts.hospitals ?? 0} hospitals · ${counts.doctors ?? 0} doctors · ${counts.staff ?? 0} staff`,
      icon: Hospital,
      topBar: 'bg-gradient-to-r from-[#D98A9E] to-[#A71940]',
      iconCls:
        'bg-[#401426]/12 text-[#401426] group-hover:bg-[#401426] group-hover:text-[#F8EDEF] dark:bg-[#D98A9E]/15 dark:text-[#D98A9E]',
      orbBg: 'bg-[#D98A9E]',
      hoverRing: 'hover:border-[#D98A9E]/45',
      target: 'hospital',
    },
  ];

  return (
    <div ref={ref} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpis.map((item, idx) => (
        <KpiCard
          key={item.label}
          item={item}
          index={idx}
          active={inView}
          onClick={() => onNavigate(item.target)}
        />
      ))}
    </div>
  );
}

export function AdminInventoryMonitor({ bloodInventory = [], fetchedAt, onNavigate }) {
  const [ref, inView] = useInViewOnce({ threshold: 0.1 });
  const maxUnits = Math.max(15, ...bloodInventory.map((i) => Number(i.total_units || 0)));
  const updatedTime = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Live';

  return (
    <div ref={ref} className="glass-card rounded-[1.75rem] p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
              Live Blood Inventory Monitor
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              <Clock className="h-3 w-3" />
              {updatedTime}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#5C3244] dark:text-[#C9AAB5]">
            Click any blood group card to open filtered stock batches
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('blood_stock')}
          className="glass-card-subtle group inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#A71940] transition hover:bg-[#A71940] hover:text-[#F8EDEF] dark:text-[#D98A9E] dark:hover:bg-[#E64B68] dark:hover:text-[#F8EDEF]"
        >
          <span>Manage Stock</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {bloodInventory.map((item, idx) => {
          const units = Number(item.total_units || 0);
          const pct = Math.min(100, Math.round((units / maxUnits) * 100));
          const status =
            units === 0
              ? {
                  label: 'Unavailable',
                  badge: 'bg-slate-500/15 text-slate-600 dark:text-[#C9AAB5]',
                  bar: 'bg-slate-400',
                }
              : units <= 10
                ? {
                    label: 'Critical',
                    badge: 'bg-[#A71940]/15 text-[#A71940] dark:bg-[#E64B68]/20 dark:text-[#F8EDEF]',
                    bar: 'bg-gradient-to-r from-[#A71940] to-[#E64B68]',
                  }
                : units < 18
                  ? {
                      label: 'Low Stock',
                      badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                      bar: 'bg-amber-500',
                    }
                  : {
                      label: 'Available',
                      badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                      bar: 'bg-emerald-500',
                    };

          return (
            <button
              key={item.blood_group}
              type="button"
              style={{ animationDelay: `${idx * 45}ms` }}
              onClick={() => onNavigate('blood_stock', { bloodGroup: item.blood_group })}
              className="glass-card-subtle group rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#E64B68]/45"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                  {item.blood_group}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.badge}`}>
                  {status.label}
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-1">
                <span className="font-display text-2xl font-extrabold tabular-nums text-[#280D19] dark:text-[#F8EDEF]">
                  {units}
                </span>
                <span className="text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">units</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#A71940]/12 dark:bg-[#280D19]/80">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${status.bar} ${
                    inView ? 'animate-bar-grow' : 'scale-x-0'
                  }`}
                  style={{ width: `${units > 0 ? Math.max(10, pct) : 0}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">
                {item.batch_count ?? 0} {item.batch_count === 1 ? 'batch' : 'batches'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AdminRequestsTable({
  requests = [],
  onNavigate,
  onToggleRequestStatus,
}) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      if (filter === 'Pending' && r.request_status !== 'Pending') return false;
      if (filter === 'High' && String(r.priority).toLowerCase() !== 'high') return false;
      if (filter === 'Done' && r.request_status !== 'Done') return false;
      if (!q) return true;
      return [r.request_id, r.recipient_name, r.blood_group, r.hospital_address, r.hospital_city]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [requests, filter, query]);

  return (
    <div className="glass-table-container rounded-[1.75rem] p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
            Recent Blood Requests
          </h2>
          <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
            Hospital and recipient requests prioritized by urgency
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7B5163] dark:text-[#C9AAB5]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient or hospital..."
              className="glass-card-subtle w-44 rounded-xl py-1.5 pl-8 pr-3 text-xs text-[#280D19] placeholder:text-[#7B5163]/70 focus:border-[#A71940] focus:outline-none dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/65 dark:focus:border-[#E64B68]"
            />
          </div>

          <div className="glass-card-subtle inline-flex rounded-xl p-1">
            {['All', 'Pending', 'High', 'Done'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  filter === tab
                    ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-2xs'
                    : 'text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card-subtle rounded-2xl border-dashed p-8 text-center text-xs text-[#5C3244] dark:text-[#C9AAB5]">
          No blood requests match the current filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#A71940]/12 dark:border-[#D98A9E]/15">
          <table className="min-w-full divide-y divide-[#A71940]/10 text-left text-xs dark:divide-[#D98A9E]/12">
            <thead className="bg-[#A71940]/8 text-[11px] font-bold uppercase tracking-wider text-[#5C3244] dark:bg-[#280D19]/75 dark:text-[#D98A9E]">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Patient / Recipient</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Hospital</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A71940]/8 bg-white/45 dark:divide-[#D98A9E]/10 dark:bg-[#280D19]/35">
              {filtered.map((req) => (
                <tr
                  key={req.request_id}
                  className="transition-colors hover:bg-[#A71940]/5 dark:hover:bg-[#401426]/65"
                >
                  <td className="px-4 py-3 font-bold tabular-nums text-[#7B5163] dark:text-[#C9AAB5]">
                    #{req.request_id}
                  </td>
                  <td className="px-4 py-3 font-bold text-[#280D19] dark:text-[#F8EDEF]">
                    {req.recipient_name || `Recipient #${req.recipient_id}`}
                  </td>
                  <td className="px-4 py-3">
                    <BloodGroupBadge group={req.blood_group} />
                  </td>
                  <td className="px-4 py-3 text-[#5C3244] dark:text-[#C9AAB5]">
                    {req.hospital_address || `Hospital #${req.hospital_id}`}
                    {req.hospital_city ? `, ${req.hospital_city}` : ''}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#5C3244] dark:text-[#C9AAB5]">
                    {req.request_date}
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge value={req.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={req.request_status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleRequestStatus?.(req)}
                      className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
                        req.request_status === 'Pending'
                          ? 'bg-emerald-600 text-white shadow-2xs hover:bg-emerald-500'
                          : 'glass-card-subtle text-[#280D19] hover:border-[#E64B68]/45 dark:text-[#F8EDEF]'
                      }`}
                    >
                      {req.request_status === 'Pending' ? 'Fulfill' : 'Reopen'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate('blood_request')}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#A71940] hover:underline dark:text-[#E64B68]"
        >
          <span>Open Full Requests Ledger</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function AdminActivityFeed({
  recentTransactions = [],
  upcomingAppointments = [],
  onNavigate,
}) {
  const activities = useMemo(() => {
    const txItems = recentTransactions.slice(0, 4).map((tx) => ({
      id: `tx-${tx.transaction_id}`,
      title: `${tx.transaction_type} · ${tx.units_issued} units`,
      subtitle: `${tx.request_blood_group || 'Blood'} (${tx.component_type || 'Unit'}) · ${
        tx.bank_name || 'Blood Bank'
      }`,
      date: tx.transaction_date,
      status: tx.status,
      type: 'transaction',
      txType: tx.transaction_type,
      target: 'blood_transaction',
    }));

    const apptItems = upcomingAppointments.slice(0, 3).map((ap) => ({
      id: `ap-${ap.appointment_id}`,
      title: `${ap.purpose} · ${ap.donor_name || `Donor #${ap.donor_id}`}`,
      subtitle: `${ap.bank_name || `Bank #${ap.bank_id}`} at ${ap.appointment_time}`,
      date: ap.appointment_date,
      status: ap.appointment_status,
      type: 'appointment',
      target: 'appointment',
    }));

    return [...txItems, ...apptItems].slice(0, 6);
  }, [recentTransactions, upcomingAppointments]);

  return (
    <div className="glass-card flex flex-col justify-between rounded-[1.75rem] p-6">
      <div>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
              Recent Activity Feed
            </h2>
            <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
              Latest dispatches &amp; donor appointments
            </p>
          </div>
          <Activity className="h-4 w-4 text-[#E64B68]" />
        </div>

        {activities.length === 0 ? (
          <div className="glass-card-subtle rounded-2xl border-dashed p-8 text-center text-xs text-[#5C3244] dark:text-[#C9AAB5]">
            No recent transactions or appointments recorded.
          </div>
        ) : (
          <div className="relative space-y-3 pl-6">
            <div
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-2.5 w-0.5 bg-[#A71940]/20 dark:bg-[#D98A9E]/20"
            />
            {activities.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.target)}
                className="group relative flex w-full items-start justify-between gap-3 rounded-2xl border border-transparent p-2 text-left transition hover:border-[#E64B68]/25 hover:bg-[#A71940]/5 dark:hover:bg-[#401426]/70"
              >
                <span
                  className={`absolute -left-[22px] top-3.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-[#F8EDEF] dark:ring-[#280D19] ${
                    item.type === 'transaction' ? 'bg-[#E64B68]' : 'bg-emerald-500'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {item.type === 'transaction' ? (
                      <TransactionTypeBadge value={item.txType} />
                    ) : (
                      <CalendarClock className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                    <p className="truncate text-xs font-bold text-[#280D19] dark:text-[#F8EDEF]">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                    {item.subtitle}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <StatusBadge value={item.status} />
                  <p className="mt-1 text-[10px] tabular-nums text-[#7B5163] dark:text-[#C9AAB5]">
                    {item.date}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onNavigate('blood_transaction')}
        className="mt-4 inline-flex items-center gap-1 self-end text-xs font-bold text-[#A71940] hover:underline dark:text-[#E64B68]"
      >
        <span>View All Transactions</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function AdminCriticalAlertsPanel({
  flaggedTests = [],
  expiringStock = [],
  counts = {},
  onNavigate,
}) {
  const criticalBatches = useMemo(
    () =>
      expiringStock.filter(
        (s) => s.days_to_expiry !== null && Number(s.days_to_expiry) <= 14
      ),
    [expiringStock]
  );

  const highPending = Number(counts.high_priority_pending ?? 0);

  return (
    <div className="glass-card rounded-[1.75rem] p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
            Critical Alerts &amp; Screening
          </h2>
          <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
            Lab flags, urgent requests &amp; near-expiry stock
          </p>
        </div>
        <ShieldAlert className="h-5 w-5 text-[#E64B68]" />
      </div>

      <div className="space-y-3">
        {highPending > 0 && (
          <button
            type="button"
            onClick={() => onNavigate('blood_request')}
            className="flex w-full items-start justify-between gap-3 rounded-2xl border border-[#E64B68]/30 bg-[#A71940]/10 p-3.5 text-left transition hover:bg-[#A71940]/20"
          >
            <div className="flex items-start gap-2.5">
              <span className="relative mt-1 flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E64B68] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E64B68]" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#A71940] dark:text-[#F8EDEF]">
                  {highPending} High-Priority Blood Request{highPending > 1 ? 's' : ''}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                  Pending urgent hospital requests awaiting fulfillment.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#E64B68]" />
          </button>
        )}

        {flaggedTests.slice(0, 3).map((t) => (
          <button
            key={t.test_id}
            type="button"
            onClick={() => onNavigate('blood_test')}
            className="flex w-full items-start justify-between gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-left transition hover:bg-rose-500/15"
          >
            <div className="flex items-start gap-2.5">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#E64B68]" />
              <div>
                <p className="text-xs font-bold text-[#280D19] dark:text-[#F8EDEF]">
                  Flagged Screening · {t.donor_name || `Donor #${t.donor_id}`} ({t.blood_group})
                </p>
                <p className="mt-0.5 text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                  HIV: {t.HIV_result} · Hep: {t.Hepatitis_result} · Malaria: {t.malaria_result}
                </p>
              </div>
            </div>
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#E64B68]" />
          </button>
        ))}

        {criticalBatches.slice(0, 3).map((batch) => (
          <button
            key={batch.stock_id}
            type="button"
            onClick={() => onNavigate('blood_stock', { bloodGroup: batch.blood_group })}
            className="flex w-full items-start justify-between gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-left transition hover:bg-amber-500/15"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div>
                <p className="text-xs font-bold text-[#280D19] dark:text-[#F8EDEF]">
                  {batch.blood_group} {batch.component_type} · {batch.units_available} units
                </p>
                <p className="mt-0.5 text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                  {batch.bank_name || `Bank #${batch.bank_id}`} ·{' '}
                  {Number(batch.days_to_expiry) < 0
                    ? 'Expired'
                    : `Expires in ${batch.days_to_expiry}d`}
                </p>
              </div>
            </div>
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          </button>
        ))}

        {highPending === 0 && flaggedTests.length === 0 && criticalBatches.length === 0 && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span className="font-semibold">
              All lab screenings, stock expiries, and urgent requests are clear.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminInsightsStrip({
  bloodInventory = [],
  counts = {},
  urgentRequests = [],
  flaggedTests = [],
  onNavigate,
}) {
  const insights = useMemo(() => {
    const list = [];

    const lowOrCritical = bloodInventory.filter((i) => Number(i.total_units || 0) < 18);
    const criticalGroups = bloodInventory.filter((i) => Number(i.total_units || 0) <= 10);

    if (criticalGroups.length > 0) {
      list.push({
        id: 'critical-stock',
        icon: AlertTriangle,
        tone: 'critical',
        heading: `${criticalGroups.length} Critical Blood Group${criticalGroups.length > 1 ? 's' : ''}`,
        metric: criticalGroups.map((g) => g.blood_group).join(', '),
        detail: 'Inventory at or below 10 units. Prioritise donor outreach or inter-bank transfer.',
        target: 'blood_stock',
      });
    } else if (lowOrCritical.length > 0) {
      list.push({
        id: 'low-stock',
        icon: Droplets,
        tone: 'warning',
        heading: `${lowOrCritical.length} Low-Stock Group${lowOrCritical.length > 1 ? 's' : ''}`,
        metric: lowOrCritical.map((g) => g.blood_group).join(', '),
        detail: 'Reserves below 18 units. Monitor upcoming donations.',
        target: 'blood_stock',
      });
    } else {
      list.push({
        id: 'healthy-stock',
        icon: CheckCircle2,
        tone: 'healthy',
        heading: 'All 8 Groups Healthy',
        metric: `${counts.total_units ?? 0} units`,
        detail: 'Every blood group meets healthy reserve levels across the network.',
        target: 'blood_stock',
      });
    }

    const totalReq = Number(counts.requests ?? 0);
    const pendingReq = Number(counts.pending_requests ?? 0);
    const fulfilledReq = Math.max(0, totalReq - pendingReq);
    const rate = totalReq > 0 ? Math.round((fulfilledReq / totalReq) * 100) : 0;

    list.push({
      id: 'fulfilment-rate',
      icon: Activity,
      tone: rate >= 65 ? 'healthy' : 'warning',
      heading: 'Request Fulfilment',
      metric: `${rate}% (${fulfilledReq}/${totalReq})`,
      detail:
        pendingReq > 0
          ? `${pendingReq} request${pendingReq > 1 ? 's' : ''} currently awaiting fulfilment.`
          : 'All recorded blood requests have been fulfilled.',
      target: 'blood_request',
    });

    const highPending = Number(counts.high_priority_pending ?? 0);
    const pendingByGroup = new Map();
    for (const r of urgentRequests) {
      if (r.request_status === 'Pending' && r.blood_group) {
        pendingByGroup.set(r.blood_group, (pendingByGroup.get(r.blood_group) || 0) + 1);
      }
    }
    const topPendingEntry = Array.from(pendingByGroup.entries()).sort((a, b) => b[1] - a[1])[0];

    list.push({
      id: 'urgent-demand',
      icon: ShieldAlert,
      tone: highPending > 0 ? 'critical' : 'neutral',
      heading: highPending > 0 ? 'Urgent Requests Active' : 'Demand Snapshot',
      metric:
        highPending > 0
          ? `${highPending} High Priority`
          : topPendingEntry
            ? `${topPendingEntry[0]} (${topPendingEntry[1]} pending)`
            : 'No Urgent Backlog',
      detail:
        highPending > 0
          ? 'High-priority hospital requests require immediate dispatch coordination.'
          : 'No high-priority pending requests in the queue right now.',
      target: 'blood_request',
    });

    list.push({
      id: 'lab-screening',
      icon: FlaskConical,
      tone: flaggedTests.length > 0 ? 'warning' : 'healthy',
      heading: 'Lab Screening Status',
      metric: flaggedTests.length > 0 ? `${flaggedTests.length} Flagged` : 'All Clear',
      detail:
        flaggedTests.length > 0
          ? 'Non-negative screening results require clinical review before release.'
          : `${counts.blood_tests ?? 0} lab screening records cleared without flags.`,
      target: 'blood_test',
    });

    return list;
  }, [bloodInventory, counts, urgentRequests, flaggedTests]);

  const toneStyles = {
    critical: {
      card: 'hover:border-[#E64B68]/50',
      icon: 'bg-[#A71940]/15 text-[#A71940] dark:bg-[#A71940]/35 dark:text-[#E64B68]',
      badge: 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF]',
    },
    warning: {
      card: 'hover:border-amber-400/50',
      icon: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
      badge: 'bg-amber-500 text-white',
    },
    healthy: {
      card: 'hover:border-emerald-400/50',
      icon: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      badge: 'bg-emerald-600 text-white',
    },
    neutral: {
      card: 'hover:border-[#D98A9E]/45',
      icon: 'bg-[#401426]/15 text-[#401426] dark:bg-[#D98A9E]/20 dark:text-[#D98A9E]',
      badge: 'bg-[#401426] text-[#F8EDEF]',
    },
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {insights.map((item) => {
        const Icon = item.icon;
        const t = toneStyles[item.tone] || toneStyles.neutral;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.target)}
            className={`glass-card group flex flex-col justify-between rounded-[1.5rem] p-4 text-left transition-all duration-200 hover:-translate-y-1 ${t.card}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${t.icon}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${t.badge}`}>
                  {item.metric}
                </span>
              </div>
              <h3 className="font-display mt-3 text-sm font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                {item.heading}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
                {item.detail}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
