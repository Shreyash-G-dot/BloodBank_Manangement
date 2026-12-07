import {
  Building2,
  Droplets,
  HeartHandshake,
  Hospital,
  Lock,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

export default function PublicPortalView({
  overview,
  loading,
  health,
  onRefresh,
  onGoToAdminLogin,
  isAdminAuthenticated,
  onGoToAdminDashboard,
}) {
  const summary = overview?.summary || {};
  const inventory = overview?.bloodInventory || [];
  const banks = overview?.bloodBanks || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Public Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {isAdminAuthenticated ? (
              <button
                type="button"
                onClick={onGoToAdminDashboard}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Open Admin Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToAdminLogin}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-rose-700"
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
        <section className="rounded-2xl border border-rose-100 bg-gradient-to-br from-white via-rose-50/40 to-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
                {health?.mode === 'mysql' ? 'Live MySQL Stock Feed' : 'Live Network Availability'}
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Check Live Blood Unit Availability & Partner Centers
              </h1>
              <p className="text-sm text-slate-600">
                Publicly accessible availability across our regional blood bank network. Internal donor records, recipient details, lab screening, and inventory administration are restricted to authorized admins.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center">
                <Droplets className="mx-auto h-4 w-4 text-rose-600" />
                <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                  {summary.total_units ?? 0}
                </p>
                <p className="text-[11px] text-slate-500">Units Ready</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center">
                <Building2 className="mx-auto h-4 w-4 text-sky-600" />
                <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                  {summary.total_banks ?? 0}
                </p>
                <p className="text-[11px] text-slate-500">Blood Banks</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center">
                <Hospital className="mx-auto h-4 w-4 text-emerald-600" />
                <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                  {summary.total_hospitals ?? 0}
                </p>
                <p className="text-[11px] text-slate-500">Hospitals</p>
              </div>
            </div>
          </div>
        </section>

        {/* Public Blood Group Availability */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Blood Group Availability
              </h2>
              <p className="text-xs text-slate-500">
                Real-time aggregate units available across all registered blood banks
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
              <HeartHandshake className="h-4 w-4 text-rose-600" />
              <span>{summary.total_donors ?? 0} registered donors supporting the network</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {inventory.map((item) => {
              const units = Number(item.total_units || 0);
              const status =
                units === 0
                  ? { label: 'Out of Stock', cls: 'bg-rose-100 text-rose-800' }
                  : units < 15
                    ? { label: 'Low Stock', cls: 'bg-amber-100 text-amber-800' }
                    : { label: 'Available', cls: 'bg-emerald-100 text-emerald-800' };

              return (
                <div
                  key={item.blood_group}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-extrabold text-rose-700">
                      {item.blood_group}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${status.cls}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold tabular-nums text-slate-900">
                      {units}
                    </span>
                    <span className="text-xs text-slate-500">units available</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Public Blood Bank Directory */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Blood Bank Centers
            </h2>
            <p className="text-xs text-slate-500">
              Contact a blood bank center directly for donation or emergency coordination
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {banks.map((bank) => (
              <div
                key={bank.bank_id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-rose-200"
              >
                <h3 className="font-semibold text-slate-900">{bank.bank_name}</h3>
                <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {[bank.address, bank.city, bank.state].filter(Boolean).join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="tabular-nums">{bank.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6">
          <span>HemoPulse Blood Bank Management System</span>
          <button
            type="button"
            onClick={isAdminAuthenticated ? onGoToAdminDashboard : onGoToAdminLogin}
            className="font-medium text-rose-600 hover:text-rose-700"
          >
            {isAdminAuthenticated ? 'Go to Admin Dashboard →' : 'Administrator Sign In →'}
          </button>
        </div>
      </footer>
    </div>
  );
}
