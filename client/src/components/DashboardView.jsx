import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Droplets,
  FlaskConical,
  HeartHandshake,
  Hospital,
  Layers,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  BloodGroupBadge,
  ExpiryBadge,
  LabResultBadge,
  PriorityBadge,
  StatusBadge,
  TransactionTypeBadge,
} from './StatusBadge';

export default function DashboardView({
  data,
  loading,
  onNavigate,
  onToggleRequestStatus,
}) {
  const [activeSection, setActiveSection] = useState('overview');
  const [requestFilter, setRequestFilter] = useState('All');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState(null);
  const [hoveredComponent, setHoveredComponent] = useState(null);

  const {
    counts = {},
    bloodInventory = [],
    componentBreakdown = [],
    expiringStock = [],
    urgentRequests = [],
    recentTransactions = [],
    upcomingAppointments = [],
    flaggedTests = [],
  } = data || {};

  const filteredRequests = useMemo(() => {
    if (requestFilter === 'Pending') {
      return urgentRequests.filter((r) => r.request_status === 'Pending');
    }
    if (requestFilter === 'High') {
      return urgentRequests.filter((r) => String(r.priority).toLowerCase() === 'high');
    }
    return urgentRequests;
  }, [urgentRequests, requestFilter]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (!data) return null;

  const maxInventoryUnits = Math.max(
    1,
    ...bloodInventory.map((item) => Number(item.total_units || 0))
  );
  const totalComponentUnits = Math.max(
    1,
    componentBreakdown.reduce((acc, item) => acc + Number(item.total_units || 0), 0)
  );

  const selectedGroupData =
    bloodInventory.find((i) => i.blood_group === selectedBloodGroup) || null;

  const kpis = [
    {
      label: 'Total Blood Units',
      value: counts.total_units ?? 0,
      sub: `${counts.stock_batches ?? 0} batches across ${counts.blood_banks ?? 0} banks`,
      icon: Droplets,
      accent: 'text-teal-600 bg-teal-50 group-hover:bg-teal-600 group-hover:text-white',
      ring: 'hover:border-teal-300 hover:ring-teal-500/15',
      target: 'blood_stock',
    },
    {
      label: 'Registered Donors',
      value: counts.donors ?? 0,
      sub: `${counts.donations ?? 0} donations (${counts.pending_donations ?? 0} pending)`,
      icon: HeartHandshake,
      accent: 'text-emerald-600 bg-emerald-50 group-hover:bg-emerald-600 group-hover:text-white',
      ring: 'hover:border-emerald-300 hover:ring-emerald-500/15',
      target: 'donor',
    },
    {
      label: 'Pending Requests',
      value: counts.pending_requests ?? 0,
      sub: `${counts.high_priority_pending ?? 0} high priority · ${counts.requests ?? 0} total`,
      icon: AlertTriangle,
      accent: 'text-amber-600 bg-amber-50 group-hover:bg-amber-500 group-hover:text-white',
      ring: 'hover:border-amber-300 hover:ring-amber-500/15',
      target: 'blood_request',
    },
    {
      label: 'Partner Network',
      value: (counts.hospitals ?? 0) + (counts.doctors ?? 0),
      sub: `${counts.hospitals ?? 0} hospitals · ${counts.doctors ?? 0} doctors · ${counts.staff ?? 0} staff`,
      icon: Hospital,
      accent: 'text-indigo-600 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white',
      ring: 'hover:border-indigo-300 hover:ring-indigo-500/15',
      target: 'hospital',
    },
  ];

  const dashboardTabs = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    {
      id: 'inventory',
      label: 'Inventory & Expiry',
      icon: Droplets,
      badge: `${counts.stock_batches ?? 0}`,
    },
    {
      id: 'requests',
      label: 'Requests & Dispatch',
      icon: Activity,
      badge: counts.pending_requests ? `${counts.pending_requests} pending` : null,
      badgeTone: counts.pending_requests ? 'bg-amber-100 text-amber-800' : undefined,
    },
    {
      id: 'lab',
      label: 'Lab & Appointments',
      icon: FlaskConical,
      badge: flaggedTests.length > 0 ? `${flaggedTests.length} alert` : null,
      badgeTone: flaggedTests.length > 0 ? 'bg-rose-100 text-rose-700' : undefined,
    },
  ];

  const renderBloodInventoryPanel = () => (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-shadow duration-200 hover:shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Live Blood Group Inventory
          </h2>
          <p className="text-xs text-slate-500">
            Click a blood group to preview batches, or jump straight to stock management
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('blood_stock')}
          className="group inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-semibold text-teal-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-600 hover:text-white hover:shadow-xs active:scale-[0.97]"
        >
          <span>Manage Stock</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {bloodInventory.map((item, idx) => {
          const units = Number(item.total_units || 0);
          const pct = Math.round((units / maxInventoryUnits) * 100);
          const isLow = units < 15;
          const isSelected = selectedBloodGroup === item.blood_group;
          return (
            <button
              key={item.blood_group}
              type="button"
              style={{ animationDelay: `${idx * 40}ms` }}
              onClick={() =>
                setSelectedBloodGroup((prev) =>
                  prev === item.blood_group ? null : item.blood_group
                )
              }
              className={`animate-panel-fade group rounded-xl border p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                isSelected
                  ? 'border-teal-500 bg-teal-50/50 ring-2 ring-teal-500/20'
                  : isLow
                    ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300'
                    : 'border-slate-200 bg-slate-50/60 hover:border-teal-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-extrabold text-slate-900">
                  {item.blood_group}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    units === 0
                      ? 'bg-rose-100 text-rose-700'
                      : isLow
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {units === 0 ? 'Empty' : isLow ? 'Low' : 'Healthy'}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold tabular-nums text-slate-900">
                  {units}
                </span>
                <span className="text-xs text-slate-500">units</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className={`animate-bar-grow h-full rounded-full transition-all duration-700 ease-out ${
                    isLow ? 'bg-amber-500' : 'bg-teal-600'
                  }`}
                  style={{ width: `${Math.max(units > 0 ? 8 : 0, pct)}%` }}
                />
              </div>
              <p className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {item.batch_count} {item.batch_count === 1 ? 'batch' : 'batches'}
                </span>
                <span className="font-medium text-teal-700 opacity-0 transition-opacity group-hover:opacity-100">
                  {isSelected ? 'Selected' : 'Inspect'}
                </span>
              </p>
            </button>
          );
        })}
      </div>

      {selectedGroupData && (
        <div className="animate-panel-fade mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5">
            <BloodGroupBadge group={selectedGroupData.blood_group} />
            <span className="font-medium text-slate-800">
              <strong>{selectedGroupData.total_units}</strong> units available across{' '}
              <strong>{selectedGroupData.batch_count}</strong> active stock batches.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedBloodGroup(null)}
              className="rounded-lg px-2.5 py-1 text-slate-600 transition hover:bg-white"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate('blood_stock', { bloodGroup: selectedGroupData.blood_group })
              }
              className="group inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:bg-teal-700 active:scale-[0.97]"
            >
              <span>Open {selectedGroupData.blood_group} Batches</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderComponentMixPanel = () => (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-shadow duration-200 hover:shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Component Mix</h2>
          <p className="text-xs text-slate-500">Units by blood component type</p>
        </div>
        <Layers className="h-4 w-4 text-sky-600" />
      </div>
      <div className="space-y-3">
        {componentBreakdown.length === 0 ? (
          <p className="text-sm text-slate-400">No component stock recorded.</p>
        ) : (
          componentBreakdown.map((comp, idx) => {
            const units = Number(comp.total_units || 0);
            const pct = Math.round((units / totalComponentUnits) * 100);
            const isHovered = hoveredComponent === comp.component_type;
            return (
              <div
                key={comp.component_type}
                onMouseEnter={() => setHoveredComponent(comp.component_type)}
                onMouseLeave={() => setHoveredComponent(null)}
                className={`rounded-xl p-2 transition-colors duration-200 ${
                  isHovered ? 'bg-sky-50/70' : ''
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700">{comp.component_type}</span>
                  <span className="tabular-nums text-slate-900">
                    {units} units ({pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`animate-bar-grow h-full rounded-full transition-colors duration-300 ${
                      isHovered ? 'bg-teal-600' : 'bg-sky-600'
                    }`}
                    style={{
                      width: `${pct}%`,
                      animationDelay: `${idx * 70}ms`,
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderLabAlertsPanel = () => (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-shadow duration-200 hover:shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-600" />
          <h2 className="text-base font-semibold text-slate-900">Lab Screening Alerts</h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('blood_test')}
          className="group inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-teal-700 transition hover:bg-teal-50 hover:text-teal-800"
        >
          <span>All Tests</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      {flaggedTests.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/80 p-3.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>All {counts.blood_tests ?? 0} screened donations are Negative.</span>
        </div>
      ) : (
        <div className="space-y-2.5">
          {flaggedTests.map((t) => (
            <div
              key={t.test_id}
              className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs transition hover:border-rose-300 hover:bg-rose-50"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">
                  {t.donor_name || `Donor #${t.donor_id}`}
                </span>
                <BloodGroupBadge group={t.blood_group} />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {t.HIV_result !== 'Negative' && <LabResultBadge value={`HIV: ${t.HIV_result}`} />}
                {t.Hepatitis_result !== 'Negative' && (
                  <LabResultBadge value={`Hepatitis: ${t.Hepatitis_result}`} />
                )}
                {t.malaria_result !== 'Negative' && (
                  <LabResultBadge value={`Malaria: ${t.malaria_result}`} />
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Test #{t.test_id} · Donation #{t.donation_id} · {t.test_date}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderRequestsPanel = () => (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-shadow duration-200 hover:shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Hospital Blood Requests</h2>
          <p className="text-xs text-slate-500">Prioritized pending &amp; recent requests</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {['All', 'Pending', 'High'].map((filterOpt) => (
              <button
                key={filterOpt}
                type="button"
                onClick={() => setRequestFilter(filterOpt)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all duration-150 ${
                  requestFilter === filterOpt
                    ? 'bg-white text-teal-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filterOpt === 'High' ? 'High Priority' : filterOpt}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('blood_request')}
            className="group inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
          >
            <span>View All</span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead className="bg-slate-50/80 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-4 py-2.5 text-left">Recipient</th>
              <th className="px-4 py-2.5 text-left">Blood</th>
              <th className="px-4 py-2.5 text-left">Priority</th>
              <th className="px-4 py-2.5 text-left">Status</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                  No matching blood requests found.
                </td>
              </tr>
            ) : (
              filteredRequests.map((req) => (
                <tr
                  key={req.request_id}
                  className="transition-colors duration-150 hover:bg-teal-50/30"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {req.recipient_name || `Recipient #${req.recipient_id}`}
                    </div>
                    <div className="text-xs text-slate-500">
                      {req.hospital_address || `Hospital #${req.hospital_id}`}{' '}
                      {req.hospital_city ? `· ${req.hospital_city}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <BloodGroupBadge group={req.blood_group} />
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
                      onClick={() => onToggleRequestStatus(req)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-150 hover:scale-105 active:scale-95 ${
                        req.request_status === 'Pending'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-600 hover:text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {req.request_status === 'Pending' ? 'Mark Done' : 'Reopen'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderExpiringStockPanel = () => (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-shadow duration-200 hover:shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Stock Expiry Monitor</h2>
          <p className="text-xs text-slate-500">
            Earliest-expiring batches from <code className="text-slate-700">blood_stock</code>
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('blood_stock')}
          className="group inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
        >
          <span>View Stock</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead className="bg-slate-50/80 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-4 py-2.5 text-left">Bank</th>
              <th className="px-4 py-2.5 text-left">Group</th>
              <th className="px-4 py-2.5 text-left">Component</th>
              <th className="px-4 py-2.5 text-right">Units</th>
              <th className="px-4 py-2.5 text-left">Expiry</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expiringStock.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                  No stock batches available.
                </td>
              </tr>
            ) : (
              expiringStock.map((stock) => (
                <tr
                  key={stock.stock_id}
                  className="transition-colors duration-150 hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {stock.bank_name || `Bank #${stock.bank_id}`}
                    </div>
                    <div className="text-xs text-slate-500">{stock.bank_city || ''}</div>
                  </td>
                  <td className="px-4 py-3">
                    <BloodGroupBadge group={stock.blood_group} />
                  </td>
                  <td className="px-4 py-3 text-slate-700">{stock.component_type}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                    {stock.units_available}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <ExpiryBadge date={stock.expiry_date} daysLeft={stock.days_to_expiry} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderTransactionsPanel = () => (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-shadow duration-200 hover:shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-teal-600" />
          <h2 className="text-base font-semibold text-slate-900">Recent Blood Transactions</h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('blood_transaction')}
          className="group inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
        >
          <span>All Transactions</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      <div className="divide-y divide-slate-100">
        {recentTransactions.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-slate-400">
            No transactions recorded yet.
          </p>
        ) : (
          recentTransactions.map((tx) => (
            <div
              key={tx.transaction_id}
              className="flex items-center justify-between px-5 py-3 text-sm transition-colors duration-150 hover:bg-slate-50/80"
            >
              <div className="flex items-center gap-3">
                <TransactionTypeBadge value={tx.transaction_type} />
                <div>
                  <div className="font-medium text-slate-900">
                    {tx.units_issued} units · {tx.component_type || `Stock #${tx.stock_id}`}
                  </div>
                  <div className="text-xs text-slate-500">
                    Req #{tx.request_id} ({tx.request_blood_group || '—'}) · {tx.transaction_date}
                  </div>
                </div>
              </div>
              <StatusBadge value={tx.status} />
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderAppointmentsPanel = () => (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-shadow duration-200 hover:shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-sky-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Donor Appointments ({counts.scheduled_appointments ?? 0} scheduled)
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('appointment')}
          className="group inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
        >
          <span>All Appointments</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      <div className="divide-y divide-slate-100">
        {upcomingAppointments.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-slate-400">
            No appointments scheduled yet.
          </p>
        ) : (
          upcomingAppointments.map((apt) => (
            <div
              key={apt.appointment_id}
              className="flex items-center justify-between px-5 py-3 text-sm transition-colors duration-150 hover:bg-slate-50/80"
            >
              <div>
                <div className="font-medium text-slate-900">
                  {apt.donor_name || `Donor #${apt.donor_id}`} — {apt.purpose}
                </div>
                <div className="text-xs text-slate-500">
                  {apt.bank_name || `Bank #${apt.bank_id}`} · {apt.appointment_date} at{' '}
                  {apt.appointment_time}
                </div>
              </div>
              <StatusBadge value={apt.appointment_status} />
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Interactive Operations Pulse Banner */}
      <div className="animate-panel-fade flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-gradient-to-r from-white via-teal-50/40 to-sky-50/40 p-5 shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xs">
            <Activity className="h-5 w-5" />
            <span className="animate-pulse-soft absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              Operations Command Center
            </h2>
            <p className="text-xs text-slate-600">
              <strong>{counts.total_units ?? 0}</strong> units ready ·{' '}
              <strong>{counts.pending_requests ?? 0}</strong> pending requests ·{' '}
              <strong>{expiringStock.length}</strong> monitored batches
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('blood_stock')}
            className="group inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-md active:scale-[0.97]"
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Manage Stock</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('blood_request')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50/60 hover:text-amber-900 active:scale-[0.97]"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>Review Requests</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('blood_donation')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-900 active:scale-[0.97]"
          >
            <HeartHandshake className="h-3.5 w-3.5 text-teal-600" />
            <span>Donations</span>
          </button>
        </div>
      </div>

      {/* Animated KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              style={{ animationDelay: `${idx * 65}ms` }}
              onClick={() => onNavigate(kpi.target)}
              className={`animate-panel-fade group rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs ring-2 ring-transparent transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-[0.98] ${kpi.ring}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900">
                    {kpi.value}
                  </p>
                </div>
                <span
                  className={`rounded-xl p-2.5 transition-all duration-200 group-hover:scale-110 group-hover:-rotate-3 ${kpi.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>{kpi.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 text-teal-600 opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Dashboard Section Switcher */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs">
        {dashboardTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.97] ${
                active
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-white' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : tab.badgeTone || 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Focused Section Content */}
      <div key={activeSection} className="animate-panel-fade space-y-6">
        {activeSection === 'overview' && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">{renderBloodInventoryPanel()}</div>
              <div className="space-y-6">
                {renderComponentMixPanel()}
                {renderLabAlertsPanel()}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {renderRequestsPanel()}
              {renderExpiringStockPanel()}
            </div>
          </>
        )}

        {activeSection === 'inventory' && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">{renderBloodInventoryPanel()}</div>
              <div>{renderComponentMixPanel()}</div>
            </div>
            {renderExpiringStockPanel()}
          </>
        )}

        {activeSection === 'requests' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {renderRequestsPanel()}
            {renderTransactionsPanel()}
          </div>
        )}

        {activeSection === 'lab' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              {renderLabAlertsPanel()}
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                <img
                  src="/images/lab-screening.svg"
                  alt="Clinical blood screening panel"
                  className="h-44 w-full rounded-xl object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7">{renderAppointmentsPanel()}</div>
          </div>
        )}
      </div>

      {/* Quick Directory Footer */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { key: 'recipient', label: 'Recipients', count: counts.recipients, icon: Users },
          { key: 'hospital', label: 'Hospitals', count: counts.hospitals, icon: Hospital },
          { key: 'blood_bank', label: 'Blood Banks', count: counts.blood_banks, icon: Droplets },
          { key: 'doctor', label: 'Doctors', count: counts.doctors, icon: Activity },
          { key: 'staff', label: 'Staff', count: counts.staff, icon: Users },
          { key: 'blood_test', label: 'Lab Tests', count: counts.blood_tests, icon: FlaskConical },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className="group flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50/40 hover:shadow-sm active:scale-[0.97]"
            >
              <div>
                <p className="text-xs text-slate-500 transition-colors group-hover:text-teal-800">
                  {item.label}
                </p>
                <p className="text-lg font-bold tabular-nums text-slate-900">
                  {item.count ?? 0}
                </p>
              </div>
              <Icon className="h-4 w-4 text-slate-400 transition-all duration-200 group-hover:scale-110 group-hover:text-teal-600" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
