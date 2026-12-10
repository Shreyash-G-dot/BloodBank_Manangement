import { useCallback, useEffect, useState } from 'react';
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
import {
  api,
  getStoredToken,
  isOfflinePreviewMode,
  setOfflinePreviewMode,
  setStoredToken,
} from './api';
import { DIRECTORY_KEYS, ENTITIES, OPERATIONS_KEYS } from './config/entities';
import AdminLoginView from './components/AdminLoginView';
import DashboardView from './components/DashboardView';
import PublicPortalView from './components/PublicPortalView';
import TableManagerView from './components/TableManagerView';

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

function getRouteFromPath() {
  const path = window.location.pathname;
  if (path === '/admin/login') return 'admin-login';
  if (path.startsWith('/admin')) return 'admin';
  return 'public';
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromPath);
  const [adminUser, setAdminUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [tableFilterHint, setTableFilterHint] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [health, setHealth] = useState(null);
  const [publicOverview, setPublicOverview] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [tableRows, setTableRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshIntervalMs, setRefreshIntervalMs] = useState(10000);
  const [lastSynced, setLastSynced] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [hideLocalNotice, setHideLocalNotice] = useState(false);
  const [toast, setToast] = useState(null);

  const navigateRoute = useCallback((nextRoute, path) => {
    setRoute(nextRoute);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromPath());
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

  // Verify existing admin session on mount
  useEffect(() => {
    let cancelled = false;
    async function verifySession() {
      const token = getStoredToken();
      if (!token) {
        if (!cancelled) {
          setAdminUser(null);
          setAuthChecking(false);
        }
        return;
      }
      try {
        const res = await api.getMe();
        if (!cancelled) {
          setAdminUser(res.user);
        }
      } catch {
        setStoredToken('');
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
      if (!silent) setLoading(true);
      try {
        if (!isOfflinePreviewMode()) {
          const healthRes = await api.getHealth();
          setHealth(healthRes);
          if (!healthRes.ok) {
            setLoading(false);
            return;
          }
        }

        if (route === 'public') {
          const overview = await api.getPublicOverview();
          setPublicOverview(overview);
          setLastSynced(new Date());
          return;
        }

        if (route === 'admin' && adminUser) {
          if (activeTab === 'dashboard') {
            const dash = await api.getDashboard();
            setDashboardData(dash);
          } else {
            const res = await api.getTableRows(activeTab);
            setTableRows(res.rows || []);
          }
          setLastSynced(new Date());
        }
      } catch (err) {
        if (err?.status === 401) {
          setStoredToken('');
          setAdminUser(null);
          navigateRoute('admin-login', '/admin/login');
          showToast('error', 'Admin session expired. Please sign in again.');
        } else if (!silent) {
          showToast('error', err.message || 'Failed to sync with backend API');
        }
      } finally {
        setLoading(false);
      }
    },
    [route, adminUser, activeTab, navigateRoute, showToast]
  );

  useEffect(() => {
    if (!authChecking) {
      fetchActiveData(false);
    }
  }, [authChecking, fetchActiveData]);

  useEffect(() => {
    if (!refreshIntervalMs || route === 'admin-login') return undefined;
    const id = setInterval(() => {
      fetchActiveData(true);
    }, refreshIntervalMs);
    return () => clearInterval(id);
  }, [refreshIntervalMs, route, fetchActiveData]);

  const handleLogin = async (username, password) => {
    const res = await api.login(username, password);
    setAdminUser(res.user);
    setActiveTab('dashboard');
    navigateRoute('admin', '/admin');
    showToast('success', `Signed in as ${res.user.username}.`);
  };

  const handleLogout = async () => {
    await api.logout();
    setAdminUser(null);
    setDashboardData(null);
    setTableRows([]);
    navigateRoute('public', '/');
    showToast('success', 'Signed out of Admin Portal.');
  };

  const enablePreview = () => {
    setOfflinePreviewMode(true);
    setPreviewMode(true);
    fetchActiveData(false);
  };

  const reconnectLive = () => {
    setOfflinePreviewMode(false);
    setPreviewMode(false);
    fetchActiveData(false);
  };

  const handleNavigate = (target, filterHint = {}) => {
    setTableFilterHint(filterHint);
    setActiveTab(target);
    setSidebarOpen(false);
  };

  const handleToggleRequestStatus = async (reqRow) => {
    const nextStatus = reqRow.request_status === 'Pending' ? 'Done' : 'Pending';
    try {
      await api.updateRow('blood_request', reqRow.request_id, {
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
      await api.deleteRow(tableName, id);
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
        className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
          toast.type === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}
      >
        {toast.type === 'error' ? (
          <AlertCircle className="h-4 w-4 text-rose-600" />
        ) : (
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        )}
        <span>{toast.message}</span>
      </div>
    );

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Checking session...
      </div>
    );
  }

  // Separated Public Portal (for non-admin visitors)
  if (route === 'public') {
    return (
      <>
        <PublicPortalView
          overview={publicOverview}
          loading={loading}
          health={health}
          onRefresh={() => fetchActiveData(false)}
          onGoToAdminLogin={() => navigateRoute('admin-login', '/admin/login')}
          isAdminAuthenticated={Boolean(adminUser)}
          onGoToAdminDashboard={() => navigateRoute('admin', '/admin')}
        />
        {renderToast()}
      </>
    );
  }

  // Separated Admin Login Gate (protects /admin and /admin/login when not signed in)
  if (route === 'admin-login' || !adminUser) {
    return (
      <>
        <AdminLoginView
          onLogin={handleLogin}
          onBackToPublic={() => navigateRoute('public', '/')}
        />
        {renderToast()}
      </>
    );
  }

  // Authenticated Admin Dashboard & 12-Table Console
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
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
              12 MySQL tables · Protected Admin Session
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateRoute('public', '/')}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <span>View Public Portal</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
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
                  : previewMode
                    ? 'Viewing offline seed preview'
                    : health && !health.ok
                      ? 'Database connection failed'
                      : 'Connecting to database...'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live DB Status Badge */}
            <div
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
                previewMode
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
                  previewMode
                    ? 'bg-amber-500'
                    : health?.mode === 'mysql' && health?.mysqlConnected
                      ? 'animate-pulse bg-emerald-500'
                      : health?.mode === 'local'
                        ? 'animate-pulse bg-sky-500'
                        : 'bg-rose-500'
                }`}
              />
              {previewMode
                ? 'Offline Seed Preview'
                : health?.mode === 'mysql' && health?.mysqlConnected
                  ? 'MySQL Live'
                  : health?.mode === 'local'
                    ? 'Local API Ready'
                    : health?.mode === 'mysql'
                      ? 'MySQL Disconnected'
                      : 'API Disconnected'}
            </div>

            {previewMode && (
              <button
                type="button"
                onClick={reconnectLive}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Connect Live DB
              </button>
            )}

            {/* Auto-Refresh Selector */}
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

        {/* Body */}
        <main className="flex-1 p-4 sm:p-6">
          {!previewMode && health?.mode === 'local' && !hideLocalNotice && (
            <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 shrink-0 text-sky-600" />
                <span>
                  Running with the <strong>Local Express API store</strong> (persisted in{' '}
                  <code>server/data/local-db.json</code>). All 12 table endpoints are live. To connect a MySQL server later, add your credentials in <code>server/.env</code>.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHideLocalNotice(true)}
                className="rounded p-1 text-sky-600 hover:bg-sky-100"
                aria-label="Dismiss notice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {!previewMode && health && !health.ok && (
            <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <div className="space-y-1.5">
                    <h2 className="font-semibold">
                      Cannot connect to MySQL database ({health.database})
                    </h2>
                    <p className="text-xs text-rose-800">
                      Error: <code>{health.error}</code>
                    </p>
                    <p className="text-xs text-rose-700">
                      Start the Express API (<code>npm run dev</code>), ensure MySQL is running on{' '}
                      <code>{health.host}:{health.port}</code> with <code>database/schema.sql</code> imported, and update{' '}
                      <code>server/.env</code>.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={enablePreview}
                  className="shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Preview UI with Seed Data
                </button>
              </div>
            </div>
          )}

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
        </main>
      </div>

      {renderToast()}
    </div>
  );
}
