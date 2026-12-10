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
  ShieldAlert,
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
  if (loading && !data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const {
    counts = {},
    bloodInventory = [],
    componentBreakdown = [],
    expiringStock = [],
    urgentRequests = [],
    recentTransactions = [],
    upcomingAppointments = [],
    flaggedTests = [],
  } = data;

  const maxInventoryUnits = Math.max(
    1,
    ...bloodInventory.map((item) => Number(item.total_units || 0))
  );
  const totalComponentUnits = Math.max(
    1,
    componentBreakdown.reduce((acc, item) => acc + Number(item.total_units || 0), 0)
  );

  const kpis = [
    {
      label: 'Total Blood Units',
      value: counts.total_units ?? 0,
      sub: `${counts.stock_batches ?? 0} batches across ${counts.blood_banks ?? 0} banks`,
      icon: Droplets,
      accent: 'text-teal-600 bg-teal-50',
      target: 'blood_stock',
    },
    {
      label: 'Registered Donors',
      value: counts.donors ?? 0,
      sub: `${counts.donations ?? 0} donations (${counts.pending_donations ?? 0} pending)`,
      icon: HeartHandshake,
      accent: 'text-emerald-600 bg-emerald-50',
      target: 'donor',
    },
    {
      label: 'Pending Requests',
      value: counts.pending_requests ?? 0,
      sub: `${counts.high_priority_pending ?? 0} high priority · ${counts.requests ?? 0} total`,
      icon: AlertTriangle,
      accent: 'text-amber-600 bg-amber-50',
      target: 'blood_request',
    },
    {
      label: 'Partner Network',
      value: (counts.hospitals ?? 0) + (counts.doctors ?? 0),
      sub: `${counts.hospitals ?? 0} hospitals · ${counts.doctors ?? 0} doctors · ${counts.staff ?? 0} staff`,
      icon: Hospital,
      accent: 'text-indigo-600 bg-indigo-50',
      target: 'hospital',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="group rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition hover:border-teal-200 hover:shadow-sm"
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
                <span className={`rounded-xl p-2.5 ${kpi.accent}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>{kpi.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 text-teal-600 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Blood Inventory by Group + Component Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Live Blood Group Inventory
              </h2>
              <p className="text-xs text-slate-500">
                Aggregated live units from <code className="text-slate-700">blood_stock</code>. Click any group to inspect batches.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('blood_stock')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Manage Stock →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {bloodInventory.map((item) => {
              const units = Number(item.total_units || 0);
              const pct = Math.round((units / maxInventoryUnits) * 100);
              const isLow = units < 15;
              return (
                <button
                  key={item.blood_group}
                  type="button"
                  onClick={() => onNavigate('blood_stock', { bloodGroup: item.blood_group })}
                  className={`rounded-xl border p-3.5 text-left transition hover:shadow-sm ${
                    isLow
                      ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300'
                      : 'border-slate-200 bg-slate-50/60 hover:border-teal-300 hover:bg-teal-50/20'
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
                      className={`h-full rounded-full transition-all ${
                        isLow ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${Math.max(units > 0 ? 8 : 0, pct)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    {item.batch_count} {item.batch_count === 1 ? 'batch' : 'batches'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Component Mix & Lab Screening Summary */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-semibold text-slate-900">
              Component Mix
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Units by blood component type
            </p>
            <div className="space-y-3.5">
              {componentBreakdown.length === 0 ? (
                <p className="text-sm text-slate-400">No component stock recorded.</p>
              ) : (
                componentBreakdown.map((comp) => {
                  const units = Number(comp.total_units || 0);
                  const pct = Math.round((units / totalComponentUnits) * 100);
                  return (
                    <div key={comp.component_type}>
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-700">{comp.component_type}</span>
                        <span className="tabular-nums text-slate-900">
                          {units} units ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-sky-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  Lab Screening Alerts
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('blood_test')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                All Tests →
              </button>
            </div>
            {flaggedTests.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>All {counts.blood_tests ?? 0} screened donations are Negative.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {flaggedTests.map((t) => (
                  <div
                    key={t.test_id}
                    className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        {t.donor_name || `Donor #${t.donor_id}`}
                      </span>
                      <BloodGroupBadge group={t.blood_group} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {t.HIV_result !== 'Negative' && (
                        <LabResultBadge value={`HIV: ${t.HIV_result}`} />
                      )}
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
        </div>
      </div>

      {/* Urgent Requests + Stock Expiry Monitor */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Urgent Blood Requests */}
        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Hospital Blood Requests
              </h2>
              <p className="text-xs text-slate-500">
                Prioritized pending & recent requests
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('blood_request')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View All →
            </button>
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
                {urgentRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                      No blood requests recorded yet.
                    </td>
                  </tr>
                ) : (
                  urgentRequests.map((req) => (
                  <tr key={req.request_id} className="hover:bg-slate-50/70">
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
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          req.request_status === 'Pending'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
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

        {/* Stock Expiry Monitor */}
        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Stock Expiry Monitor
              </h2>
              <p className="text-xs text-slate-500">
                Earliest-expiring batches from <code className="text-slate-700">blood_stock</code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('blood_stock')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View Stock →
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
                  <tr key={stock.stock_id} className="hover:bg-slate-50/70">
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
      </div>

      {/* Recent Transactions + Upcoming Appointments */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-teal-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Recent Blood Transactions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('blood_transaction')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              All Transactions →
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
                className="flex items-center justify-between px-5 py-3 text-sm hover:bg-slate-50/70"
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

        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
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
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              All Appointments →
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
                className="flex items-center justify-between px-5 py-3 text-sm hover:bg-slate-50/70"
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
              className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left shadow-2xs transition hover:border-teal-200 hover:bg-teal-50/30"
            >
              <div>
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-lg font-bold tabular-nums text-slate-900">
                  {item.count ?? 0}
                </p>
              </div>
              <Icon className="h-4 w-4 text-slate-400" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
