import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Database,
  Droplets,
  ExternalLink,
  FlaskConical,
  HeartHandshake,
  Hospital,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { DIRECTORY_KEYS, ENTITIES, OPERATIONS_KEYS } from './config/entities';
import { authService } from './services/authService';
import { bloodBankService } from './services/bloodBankService';
import { getAdminTabPath, parseRoute } from './utils/routing';
import PublicPortalView from './components/PublicPortalView';

const AdminLoginView = lazy(() => import('./components/AdminLoginView'));
const DashboardView = lazy(() => import('./components/DashboardView'));
const TableManagerView = lazy(() => import('./components/TableManagerView'));
const NotFoundView = lazy(() => import('./components/NotFoundView'));

const NAV_ICONS = {
  dashboard: LayoutDashboard,
  blood_stock: Droplets,
  blood_request: ClipboardList,
  blood_donation: HeartHandshake,
  blood_transaction: Activity,
  blood_test: FlaskConical,
  appointment: CalendarClock,
  donor: Users,
  recipient: UserCheck,
  hospital: Hospital,
  blood_bank: Building2,
  doctor: Stethoscope,
  staff: Users,
};

function PageFallback({ label = 'Loading view...' }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
      {label}
    </div>
  );
}

export default function App() {
  const initialRoute = parseRoute(window.location.pathname);
  const [routeState, setRouteState] = useState(initialRoute);
  const [adminUser, setAdminUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [tableFilterHint, setTableFilterHint] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [health, setHealth] = useState(null);
  const [apiError, setApiError] = useState('');
  const [publicOverview, setPublicOverview] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [tableRows, setTableRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshIntervalMs, setRefreshIntervalMs] = useState(10000);
  const [lastSynced, setLastSynced] = useState(null);
  const [hideModeNotice, setHideModeNotice] = useState(false);
  const [toast, setToast] = useState(null);

  const isSeedMode = bloodBankService.isSeedMode();
  const route = routeState.view;
  const activeTab = routeState.tab;

  const navigateToPath = useCallback((path) => {
    const next = parseRoute(path);
    setRouteState(next);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRouteState(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function verifySession() {
      const token = authService.getToken();
      if (!token) {
        if (!cancelled) {
          setAdminUser(null);
          setAuthChecking(false);
        }
        return;
      }
      try {
        const res = await authService.getMe();
        if (!cancelled) {
          setAdminUser(res.user);
        }
      } catch {
        authService.clearToken();
        if (!cancelled) {
          setAdminUser(null);
        }
      } finally {
        if (!cancelled) {
          setAuthChecking(false);
        }
      }
    }
    verifySession();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchActiveData = useCallback(
    async (silent = false) => {
      if (route === 'not-found' || route === 'admin-login') {
        setLoading(false);
        return;
      }

      if (!silent) setLoading(true);
      setApiError('');

      try {
        const healthRes = await bloodBankService.getHealth();
        setHealth(healthRes);

        if (!healthRes.ok) {
          setApiError(healthRes.error || healthRes.mysqlError || 'Backend API unavailable.');
          setLoading(false);
          return;
        }

        if (route === 'public') {
          const overview = await bloodBankService.getPublicOverview();
          setPublicOverview(overview);
          setLastSynced(new Date());
          return;
        }

        if (route === 'admin' && adminUser) {
          if (activeTab === 'dashboard') {
            const dash = await bloodBankService.getDashboard();
            setDashboardData(dash);
          } else {
            const res = await bloodBankService.getTableRows(activeTab);
            setTableRows(res.rows || []);
          }
          setLastSynced(new Date());
        }
      } catch (err) {
        if (err?.status === 401) {
          authService.clearToken();
          setAdminUser(null);
          navigateToPath('/admin/login');
          showToast('error', 'Admin session expired. Please sign in again.');
        } else {
          const message = err?.message || 'Failed to sync with backend API.';
          setApiError(message);
          if (!silent) {
            showToast('error', message);
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [route, adminUser, activeTab, navigateToPath, showToast]
  );

  useEffect(() => {
    if (!authChecking) {
      fetchActiveData(false);
    }
  }, [authChecking, fetchActiveData]);

  useEffect(() => {
    if (!refreshIntervalMs || route === 'admin-login' || route === 'not-found') {
      return undefined;
    }
    const id = setInterval(() => {
      fetchActiveData(true);
    }, refreshIntervalMs);
    return () => clearInterval(id);
  }, [refreshIntervalMs, route, fetchActiveData]);

  const handleLogin = async (username, password) => {
    const res = await authService.login(username, password);
    setAdminUser(res.user);
    const targetPath = route === 'admin' ? window.location.pathname : '/admin';
    navigateToPath(targetPath);
    showToast('success', `Signed in as ${res.user.username}.`);
  };

  const handleLogout = async () => {
    await authService.logout();
    setAdminUser(null);
    setDashboardData(null);
    setTableRows([]);
    navigateToPath('/');
    showToast('success', 'Signed out of Admin Portal.');
  };

  const handleNavigate = (target, filterHint = {}) => {
    setTableFilterHint(filterHint);
    setSidebarOpen(false);
    navigateToPath(getAdminTabPath(target));
  };

  const handleToggleRequestStatus = async (reqRow) => {
    const nextStatus = reqRow.request_status === 'Pending' ? 'Done' : 'Pending';
    try {
      await bloodBankService.updateRow('blood_request', reqRow.request_id, {
        request_status: nextStatus,
      });
      showToast('success', `Request #${reqRow.request_id} marked ${nextStatus}.`);
      fetchActiveData(true);
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteRow = async (tableName, id) => {
    try {
      await bloodBankService.deleteRow(tableName, id);
      showToast('success', `Deleted record #${id} from ${tableName}.`);
      fetchActiveData(true);
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const renderNavItem = (key, label) => {
    const Icon = NAV_ICONS[key] || Database;
    const active = activeTab === key;
    return (
      <button
        key={key}
        type="button"
        onClick={() => handleNavigate(key)}
        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
          active
            ? 'bg-teal-50 text-teal-800'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-teal-600' : 'text-slate-400'}`} />
        <span className="truncate">{label}</span>
      </button>
    );
  };

  const renderToast = () =>
    toast && (
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
          toast.type === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}
      >
        {toast.type === 'error' ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        )}
        <span>{toast.message}</span>
      </div>
    );

  if (authChecking) {
    return <PageFallback label="Checking session..." />;
  }

  if (route === 'not-found') {
    return (
      <Suspense fallback={<PageFallback />}>
        <NotFoundView
          pathname={routeState.path}
          onGoHome={() => navigateToPath('/')}
          onGoBack={() => {
            if (window.history.length > 1) {
              window.history.back();
            } else {
              navigateToPath('/');
            }
          }}
        />
        {renderToast()}
      </Suspense>
    );
  }

  if (route === 'public') {
    return (
      <>
        <PublicPortalView
          overview={publicOverview}
          loading={loading}
          health={health}
          apiError={apiError}
          onRefresh={() => fetchActiveData(false)}
          onGoToAdminLogin={() => navigateToPath('/admin/login')}
          isAdminAuthenticated={Boolean(adminUser)}
          onGoToAdminDashboard={() => navigateToPath('/admin')}
        />
        {renderToast()}
      </>
    );
  }

  if (route === 'admin-login' || !adminUser) {
    return (
      <Suspense fallback={<PageFallback label="Loading sign-in..." />}>
        <AdminLoginView
          onLogin={handleLogin}
          onBackToPublic={() => navigateToPath('/')}
          isSeedMode={isSeedMode}
        />
        {renderToast()}
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Admin sidebar navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                HemoPulse
              </span>
              <span className="block text-[11px] font-medium text-teal-700">
                Admin Console
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-1">
            {renderNavItem('dashboard', 'Live Dashboard')}
          </div>

          <div>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Operations
            </p>
            <div className="space-y-1">
              {OPERATIONS_KEYS.map((k) => renderNavItem(k, ENTITIES[k].label))}
            </div>
          </div>

          <div>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Directory
            </p>
            <div className="space-y-1">
              {DIRECTORY_KEYS.map((k) => renderNavItem(k, ENTITIES[k].label))}
            </div>
          </div>
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3 text-xs text-slate-500">
          <div>
            <div className="flex items-center gap-2 font-medium text-slate-700">
              <Database className="h-3.5 w-3.5 text-teal-600" />
              <span className="truncate">{health?.database || 'Blood_Bank_Management_System'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              12 clinical tables · Protected Session
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateToPath('/')}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <span>View Public Portal</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-semibold text-slate-900">
                {activeTab === 'dashboard'
                  ? 'Live Operations Overview'
                  : ENTITIES[activeTab]?.label}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                {lastSynced
                  ? `Last synced at ${lastSynced.toLocaleTimeString()}`
                  : isSeedMode
                    ? 'Seed Demo Mode (browser memory)'
                    : health && !health.ok
                      ? 'Backend connection failed'
                      : 'Connecting to backend...'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
                isSeedMode
                  ? 'bg-amber-50 text-amber-800 ring-amber-200'
                  : health?.mode === 'mysql' && health?.mysqlConnected
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                    : health?.mode === 'local'
                      ? 'bg-sky-50 text-sky-700 ring-sky-200'
                      : 'bg-rose-50 text-rose-700 ring-rose-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isSeedMode
                    ? 'bg-amber-500'
                    : health?.mode === 'mysql' && health?.mysqlConnected
                      ? 'animate-pulse bg-emerald-500'
                      : health?.mode === 'local'
                        ? 'animate-pulse bg-sky-500'
                        : 'bg-rose-500'
                }`}
              />
              {isSeedMode
                ? 'Seed Demo Mode'
                : health?.mode === 'mysql' && health?.mysqlConnected
                  ? 'MySQL Live'
                  : health?.mode === 'local'
                    ? 'Local API Ready'
                    : health?.mode === 'mysql'
                      ? 'MySQL Disconnected'
                      : 'API Disconnected'}
            </div>

            <select
              aria-label="Auto refresh interval"
              value={refreshIntervalMs}
              onChange={(e) => setRefreshIntervalMs(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none"
            >
              <option value={5000}>Auto: 5s</option>
              <option value={10000}>Auto: 10s</option>
              <option value={30000}>Auto: 30s</option>
              <option value={0}>Auto: Off</option>
            </select>

            <button
              type="button"
              onClick={() => fetchActiveData(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-teal-600' : ''}`} />
              <span className="hidden sm:inline">Sync Now</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              <span>{adminUser.username}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {isSeedMode && !hideModeNotice && (
            <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Running in <strong>Seed Demo Mode</strong> (<code>VITE_ENABLE_SEED_DATA=true</code>). Edits apply to local browser memory only and do not persist to a remote backend.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHideModeNotice(true)}
                className="rounded p-1 text-amber-700 hover:bg-amber-100"
                aria-label="Dismiss seed mode notice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {!isSeedMode && health?.mode === 'local' && !hideModeNotice && (
            <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 shrink-0 text-sky-600" />
                <span>
                  Running with the <strong>Local Express API store</strong> (<code>server/data/local-db.json</code>). All 12 table endpoints are live.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHideModeNotice(true)}
                className="rounded p-1 text-sky-600 hover:bg-sky-100"
                aria-label="Dismiss local store notice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {!isSeedMode && (apiError || (health && !health.ok)) && (
            <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <div className="space-y-1.5">
                    <h2 className="font-semibold">
                      Cannot connect to backend / database ({health?.database || 'API'})
                    </h2>
                    <p className="text-xs text-rose-800">
                      Error: <code>{apiError || health?.error || health?.mysqlError}</code>
                    </p>
                    <p className="text-xs text-rose-700">
                      Ensure your backend API is running and reachable, or set <code>VITE_ENABLE_SEED_DATA=true</code> in your frontend environment for standalone seed mode.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fetchActiveData(false)}
                  className="shrink-0 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
                >
                  Retry Connection
                </button>
              </div>
            </div>
          )}

          <Suspense fallback={<div className="py-12 text-center text-sm text-slate-400">Loading section...</div>}>
            {activeTab === 'dashboard' ? (
              <DashboardView
                data={dashboardData}
                loading={loading}
                onNavigate={handleNavigate}
                onToggleRequestStatus={handleToggleRequestStatus}
              />
            ) : (
              <TableManagerView
                key={activeTab + (tableFilterHint.bloodGroup || '')}
                entity={ENTITIES[activeTab]}
                rows={tableRows}
                loading={loading}
                initialBloodGroup={tableFilterHint.bloodGroup || 'All'}
                onRefresh={() => fetchActiveData(true)}
                onDeleteRow={handleDeleteRow}
              />
            )}
          </Suspense>
        </main>
      </div>

      {renderToast()}
    </div>
  );
}
