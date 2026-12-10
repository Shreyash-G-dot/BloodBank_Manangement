import { useMemo, useState } from 'react';
import {
  Building2,
  Droplets,
  HeartHandshake,
  Hospital,
  Lock,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';

export default function PublicPortalView({
  overview,
  loading,
  health,
  apiError,
  onRefresh,
  onGoToAdminLogin,
  isAdminAuthenticated,
  onGoToAdminDashboard,
}) {
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [bankQuery, setBankQuery] = useState('');

  const summary = overview?.summary || {};
  const inventory = overview?.bloodInventory || [];
  const banks = overview?.bloodBanks || [];

  const filteredInventory = useMemo(() => {
    if (selectedGroup === 'All') return inventory;
    return inventory.filter((item) => item.blood_group === selectedGroup);
  }, [inventory, selectedGroup]);

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    if (!q) return banks;
    return banks.filter((b) =>
      [b.bank_name, b.address, b.city, b.state, b.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [banks, bankQuery]);

  const maxUnits = Math.max(1, ...inventory.map((i) => Number(i.total_units || 0)));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Public Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                HemoPulse Network
              </span>
              <span className="block text-[11px] text-slate-500">
                Public Blood Availability Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-teal-600' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {isAdminAuthenticated ? (
              <button
                type="button"
                onClick={onGoToAdminDashboard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
              >
                <ShieldCheck className="h-4 w-4 text-teal-400" />
                Open Admin Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToAdminLogin}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700"
              >
                <Lock className="h-3.5 w-3.5" />
                Admin Login
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        {/* Hero */}
        <section className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-teal-50/40 to-sky-50/40 p-6 shadow-xs sm:p-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-3">
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                    health && !health.ok
                      ? 'bg-rose-50 text-rose-700 ring-rose-200'
                      : 'bg-teal-50 text-teal-700 ring-teal-200'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      health && !health.ok
                        ? 'bg-rose-600'
                        : 'bg-teal-600 animate-pulse'
                    }`}
                  />
                  {health?.mode === 'seed'
                    ? 'Interactive Seed Demo'
                    : health?.mode === 'mysql' && health?.mysqlConnected
                      ? 'Live MySQL Stock Feed'
                      : health?.mode === 'local'
                        ? 'Live Local Network Feed'
                        : health && !health.ok
                          ? 'Backend Disconnected'
                          : 'Connecting to Network...'}
                </span>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Check Live Blood Unit Availability & Partner Centers
                </h1>
                <p className="text-sm leading-relaxed text-slate-600">
                  Browse real-time blood group availability and locate partner blood banks near you. Internal donor records, recipient details, and lab screening are protected in the Admin Console.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-center shadow-2xs">
                  <Droplets className="mx-auto h-4 w-4 text-teal-600" />
                  <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
                    {summary.total_units ?? 0}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">Units Ready</p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-center shadow-2xs">
                  <Building2 className="mx-auto h-4 w-4 text-sky-600" />
                  <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
                    {summary.total_banks ?? 0}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">Blood Banks</p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-center shadow-2xs">
                  <Hospital className="mx-auto h-4 w-4 text-indigo-600" />
                  <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
                    {summary.total_hospitals ?? 0}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">Hospitals</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <img
                  src="/images/hero-blood-bank.svg"
                  alt="HemoPulse screened blood unit and cold-chain monitoring"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {(apiError || (health && !health.ok)) && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-xs text-rose-800">
            <div>
              <strong>Backend connection issue:</strong>{' '}
              {apiError || health?.error || health?.mysqlError || 'Unable to reach backend API.'}
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-800"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Public Blood Group Availability */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Blood Group Availability
              </h2>
              <p className="text-xs text-slate-500">
                Click a blood group pill to focus, or view all 8 groups at once
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...inventory.map((i) => i.blood_group)].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setSelectedGroup(grp)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    selectedGroup === grp
                      ? 'bg-teal-600 text-white shadow-2xs'
                      : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          {loading && inventory.length === 0 ? (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                />
              ))}
            </div>
          ) : filteredInventory.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No blood inventory records available right now.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {filteredInventory.map((item) => {
                const units = Number(item.total_units || 0);
                const pct = Math.round((units / maxUnits) * 100);
                const status =
                  units === 0
                    ? { label: 'Out of Stock', cls: 'bg-rose-50 text-rose-700 ring-rose-200', bar: 'bg-rose-500' }
                    : units < 15
                      ? { label: 'Low Stock', cls: 'bg-amber-50 text-amber-700 ring-amber-200', bar: 'bg-amber-500' }
                      : { label: 'Available', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', bar: 'bg-teal-600' };

                return (
                  <div
                    key={item.blood_group}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition hover:border-teal-200 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-extrabold text-slate-900">
                        {item.blood_group}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${status.cls}`}>
                        {status.label}
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-bold tabular-nums text-slate-900">
                        {units}
                      </span>
                      <span className="text-xs text-slate-500">units</span>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${status.bar}`}
                        style={{ width: `${Math.max(units > 0 ? 10 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Clinical Safety & Community Impact Showcase */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition hover:border-teal-200 hover:shadow-sm">
            <img
              src="/images/lab-screening.svg"
              alt="Clinical blood screening and safety panel"
              loading="lazy"
              decoding="async"
              className="h-48 w-full object-cover"
            />
            <div className="p-5">
              <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-inset ring-teal-200">
                Clinical Quality Assurance
              </span>
              <h3 className="mt-2.5 text-base font-semibold text-slate-900">
                Multi-Stage Lab Screening & Cold-Chain Control
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Every collected unit undergoes mandatory HIV, Hepatitis, and Malaria screening before entering active hospital distribution inventory.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition hover:border-teal-200 hover:shadow-sm">
            <img
              src="/images/donation-drive.svg"
              alt="Community blood donation center and 24/7 emergency dispatch"
              loading="lazy"
              decoding="async"
              className="h-48 w-full object-cover"
            />
            <div className="p-5">
              <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                Donor & Hospital Network
              </span>
              <h3 className="mt-2.5 text-base font-semibold text-slate-900">
                24/7 Emergency Dispatch Across Partner Centers
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Coordinating voluntary donors, regional blood banks, and emergency hospital requests with real-time stock visibility.
              </p>
            </div>
          </div>
        </section>

        {/* Public Blood Bank Directory */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Blood Bank Centers ({filteredBanks.length})
              </h2>
              <p className="text-xs text-slate-500">
                Search by city or center name to contact a blood bank directly
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Filter blood bank centers by city or name"
                value={bankQuery}
                onChange={(e) => setBankQuery(e.target.value)}
                placeholder="Filter by city or center..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>

          {filteredBanks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              {bankQuery.trim() ? (
                <>No blood bank centers matched &ldquo;{bankQuery}&rdquo;.</>
              ) : (
                <>No blood bank centers available right now.</>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBanks.map((bank) => (
                <div
                  key={bank.bank_id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-teal-200 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{bank.bank_name}</h3>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {bank.city}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {[bank.address, bank.city, bank.state].filter(Boolean).join(', ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                      {bank.phone ? (
                        <a
                          href={`tel:${bank.phone}`}
                          className="tabular-nums font-medium text-teal-700 hover:underline"
                        >
                          {bank.phone}
                        </a>
                      ) : (
                        <span>N/A</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-4 w-4 text-teal-600" />
            <span>HemoPulse Blood Bank Network · {summary.total_donors ?? 0} registered donors</span>
          </div>
          <button
            type="button"
            onClick={isAdminAuthenticated ? onGoToAdminDashboard : onGoToAdminLogin}
            className="font-semibold text-teal-700 hover:text-teal-800"
          >
            {isAdminAuthenticated ? 'Go to Admin Dashboard →' : 'Administrator Sign In →'}
          </button>
        </div>
      </footer>
    </div>
  );
}
