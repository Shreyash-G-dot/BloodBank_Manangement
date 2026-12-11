import {
  Activity,
  ClipboardList,
  Clock,
  Droplets,
  FlaskConical,
  HeartHandshake,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { BloodInventoryDonutChart, OperationsAnalyticsChart } from './admin/AdminCharts';
import {
  AdminActivityFeed,
  AdminCriticalAlertsPanel,
  AdminInsightsStrip,
  AdminInventoryMonitor,
  AdminKpiGrid,
  AdminRequestsTable,
} from './admin/AdminDashboardPanels';

const QUICK_ACTIONS = [
  {
    label: 'Add Donor',
    desc: 'Register new donor profile',
    icon: UserPlus,
    target: 'donor',
    accent: 'from-[#A71940] to-[#E64B68]',
  },
  {
    label: 'Manage Inventory',
    desc: 'Inspect blood stock batches',
    icon: Droplets,
    target: 'blood_stock',
    accent: 'from-[#E64B68] to-[#D98A9E]',
  },
  {
    label: 'View Requests',
    desc: 'Review hospital dispatches',
    icon: ClipboardList,
    target: 'blood_request',
    accent: 'from-amber-600 to-amber-500',
  },
  {
    label: 'Register Donation',
    desc: 'Log new unit collection',
    icon: HeartHandshake,
    target: 'blood_donation',
    accent: 'from-emerald-600 to-emerald-500',
  },
  {
    label: 'Lab Screenings',
    desc: 'Verify HIV & Hep clearances',
    icon: FlaskConical,
    target: 'blood_test',
    accent: 'from-[#401426] to-[#A71940]',
  },
];

export default function DashboardView({
  data,
  loading,
  onNavigate,
  onToggleRequestStatus,
}) {
  if (loading && !data) {
    return (
      <div className="space-y-8">
        <div className="glass-card h-28 animate-pulse rounded-[1.75rem]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="glass-card h-36 animate-pulse rounded-[1.5rem] p-5"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="glass-card h-80 animate-pulse rounded-[1.75rem] xl:col-span-7" />
          <div className="glass-card h-80 animate-pulse rounded-[1.75rem] xl:col-span-5" />
        </div>
        <div className="glass-card h-72 animate-pulse rounded-[1.75rem]" />
      </div>
    );
  }

  if (!data) return null;

  const {
    fetchedAt,
    counts = {},
    bloodInventory = [],
    componentBreakdown = [],
    expiringStock = [],
    urgentRequests = [],
    recentTransactions = [],
    upcomingAppointments = [],
    flaggedTests = [],
  } = data;

  const syncedLabel = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : 'Live';

  return (
    <div className="space-y-8">
      {/* SECTION 1: Dashboard Overview Telemetry Strip */}
      <section
        aria-label="Dashboard overview"
        className="glass-card-strong relative overflow-hidden rounded-[1.75rem] p-5 sm:px-7 sm:py-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#A71940]/15 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="glass-card-subtle inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold text-[#A71940] dark:text-[#D98A9E]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span>Blood Bank Operations Analytics</span>
            </div>
            <h2 className="font-display text-xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-2xl">
              Network Inventory &amp; Request Telemetry
            </h2>
            <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5] sm:text-sm">
              Real-time overview across {counts.blood_banks ?? 0} blood banks, {counts.hospitals ?? 0} hospitals, and {counts.stock_batches ?? 0} active stock batches.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="glass-card-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">
              <Clock className="h-3.5 w-3.5 text-emerald-500" />
              <span>Synced {syncedLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('blood_stock')}
              className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
            >
              <Droplets className="h-3.5 w-3.5" />
              <span>Manage Stock</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('blood_request')}
              className="glass-card-subtle inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#280D19] transition hover:border-[#E64B68]/45 hover:text-[#A71940] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
            >
              <Activity className="h-3.5 w-3.5 text-[#E64B68]" />
              <span>Review Requests</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: Key Performance Indicators */}
      <section aria-label="Key performance indicators" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#7B5163] dark:text-[#C9AAB5]">
            Key Performance Indicators
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Live Database Aggregates
          </span>
        </div>
        <AdminKpiGrid counts={counts} onNavigate={onNavigate} />
      </section>

      {/* Quick Actions Strip */}
      <section aria-label="Quick administrative actions" className="space-y-3">
        <div className="px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#7B5163] dark:text-[#C9AAB5]">
            Quick Actions
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={() => onNavigate(qa.target)}
                className="glass-card group flex items-center gap-3 rounded-2xl p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#E64B68]/45"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${qa.accent} text-[#F8EDEF] shadow-sm transition-transform duration-200 group-hover:scale-105`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                    {qa.label}
                  </p>
                  <p className="truncate text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">{qa.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: Asymmetrical Inventory & Request Analytics */}
      <section aria-label="Inventory and request analytics" className="space-y-3">
        <div className="px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#7B5163] dark:text-[#C9AAB5]">
            Inventory &amp; Request Analytics
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <BloodInventoryDonutChart
              bloodInventory={bloodInventory}
              onSelectGroup={(grp) => onNavigate('blood_stock', { bloodGroup: grp })}
            />
          </div>
          <div className="xl:col-span-5">
            <OperationsAnalyticsChart
              counts={counts}
              componentBreakdown={componentBreakdown}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </section>

      {/* SECTION 4: Operational Insights & Alerts */}
      <section aria-label="Operational insights" className="space-y-3">
        <div className="px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#7B5163] dark:text-[#C9AAB5]">
            Operational Insights
          </h2>
        </div>
        <AdminInsightsStrip
          bloodInventory={bloodInventory}
          counts={counts}
          urgentRequests={urgentRequests}
          flaggedTests={flaggedTests}
          onNavigate={onNavigate}
        />
      </section>

      {/* SECTION 5: Blood Stock Status & Operational Activity */}
      <section aria-label="Blood stock status and activity" className="space-y-3">
        <div className="px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#7B5163] dark:text-[#C9AAB5]">
            Stock Monitoring &amp; Operational Activity
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <AdminInventoryMonitor
              bloodInventory={bloodInventory}
              fetchedAt={fetchedAt}
              onNavigate={onNavigate}
            />
          </div>
          <div className="xl:col-span-5">
            <AdminActivityFeed
              recentTransactions={recentTransactions}
              upcomingAppointments={upcomingAppointments}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </section>

      {/* SECTION 6: Recent Blood Requests & Critical Alerts */}
      <section aria-label="Blood requests and critical alerts" className="space-y-3">
        <div className="px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#7B5163] dark:text-[#C9AAB5]">
            Hospital Requests &amp; Clinical Alerts
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <AdminRequestsTable
              requests={urgentRequests}
              onNavigate={onNavigate}
              onToggleRequestStatus={onToggleRequestStatus}
            />
          </div>
          <div className="xl:col-span-4">
            <AdminCriticalAlertsPanel
              flaggedTests={flaggedTests}
              expiringStock={expiringStock}
              counts={counts}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
