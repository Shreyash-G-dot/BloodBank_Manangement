import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Command,
  Database,
  Droplets,
  ExternalLink,
  FlaskConical,
  HeartHandshake,
  Hospital,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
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
import AmbientBackground from './components/AmbientBackground';
import PublicPortalView from './components/PublicPortalView';

const AdminLoginView = lazy(() => import('./components/AdminLoginView'));
const CustomerLoginView = lazy(() => import('./components/CustomerLoginView'));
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

const QUICK_ACCESS_TABS = [
  'dashboard',
  'blood_stock',
  'blood_request',
  'blood_donation',
  'blood_test',
  'donor',
  'hospital',
];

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
  const [customerUser, setCustomerUser] = useState(() => {
    try {
      const saved = window.localStorage.getItem('hemopulse_customer_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authChecking, setAuthChecking] = useState(true);

  const [tableFilterHint, setTableFilterHint] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [navFilter, setNavFilter] = useState('');
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [quickJumpQuery, setQuickJumpQuery] = useState('');
  const [quickJumpActiveIdx, setQuickJumpActiveIdx] = useState(0);
  const quickJumpInputRef = useRef(null);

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

  useEffect(() => {
    if (route !== 'admin' || !adminUser) return undefined;
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setQuickJumpOpen((prev) => !prev);
        setQuickJumpQuery('');
        setQuickJumpActiveIdx(0);
      } else if (event.key === 'Escape' && quickJumpOpen) {
        setQuickJumpOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route, adminUser, quickJumpOpen]);

  useEffect(() => {
    if (quickJumpOpen) {
      setTimeout(() => quickJumpInputRef.current?.focus(), 20);
    }
  }, [quickJumpOpen]);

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
      if (route === 'not-found' || route === 'admin-login' || route === 'customer-login') {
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

  const handleCustomerLogin = async (profile) => {
    setCustomerUser(profile);
    try {
      window.localStorage.setItem('hemopulse_customer_user', JSON.stringify(profile));
    } catch {
      // Ignore storage errors in restricted environments
    }
    navigateToPath('/');
    showToast('success', `Welcome back, ${profile.name}!`);
  };

  const handleCustomerLogout = () => {
    setCustomerUser(null);
    try {
      window.localStorage.removeItem('hemopulse_customer_user');
    } catch {
      // Ignore storage errors
    }
    showToast('success', 'Signed out of Donor & Customer Portal.');
  };

  const handleNavigate = useCallback(
    (target, filterHint = {}) => {
      setTableFilterHint(filterHint);
      setSidebarOpen(false);
      setQuickJumpOpen(false);
      navigateToPath(getAdminTabPath(target));
    },
    [navigateToPath]
  );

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

  const filteredOperations = useMemo(() => {
    const q = navFilter.trim().toLowerCase();
    if (!q) return OPERATIONS_KEYS;
    return OPERATIONS_KEYS.filter(
      (k) => ENTITIES[k].label.toLowerCase().includes(q) || k.toLowerCase().includes(q)
    );
  }, [navFilter]);

  const filteredDirectory = useMemo(() => {
    const q = navFilter.trim().toLowerCase();
    if (!q) return DIRECTORY_KEYS;
    return DIRECTORY_KEYS.filter(
      (k) => ENTITIES[k].label.toLowerCase().includes(q) || k.toLowerCase().includes(q)
    );
  }, [navFilter]);

  const quickJumpItems = useMemo(() => {
    const allItems = [
      {
        key: 'dashboard',
        label: 'Live Operations Dashboard',
        group: 'Overview',
        action: () => handleNavigate('dashboard'),
      },
      ...OPERATIONS_KEYS.map((k) => ({
        key: k,
        label: ENTITIES[k].label,
        group: 'Operations',
        action: () => handleNavigate(k),
      })),
      ...DIRECTORY_KEYS.map((k) => ({
        key: k,
        label: ENTITIES[k].label,
        group: 'Directory',
        action: () => handleNavigate(k),
      })),
      {
        key: 'public-portal',
        label: 'View Public Blood Portal',
        group: 'External',
        action: () => {
          setQuickJumpOpen(false);
          navigateToPath('/');
        },
      },
    ];
    const q = quickJumpQuery.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q)
    );
  }, [quickJumpQuery, handleNavigate, navigateToPath]);

  const activeCategoryLabel = useMemo(() => {
    if (activeTab === 'dashboard') return 'Overview';
    return OPERATIONS_KEYS.includes(activeTab) ? 'Operations' : 'Directory';
  }, [activeTab]);

  const renderNavItem = (key, label) => {
    const Icon = NAV_ICONS[key] || Database;
    const active = activeTab === key;
    return (
      <button
        key={key}
        type="button"
        title={sidebarCollapsed ? label : undefined}
        onClick={() => handleNavigate(key)}
        className={`group relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
          sidebarCollapsed ? 'justify-center px-2' : ''
        } ${
          active
            ? 'bg-teal-50 text-teal-800 shadow-2xs ring-1 ring-teal-200/70'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        {active && !sidebarCollapsed && (
          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-teal-600" />
        )}
        <Icon
          className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
            active ? 'text-teal-600' : 'text-slate-400 group-hover:text-slate-600'
          }`}
        />
        {!sidebarCollapsed && <span className="truncate">{label}</span>}
      </button>
    );
  };

  const renderToast = () =>
    toast && (
      <div
        role="status"
        aria-live="polite"
        className={`animate-toast-enter fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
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
          onGoToCustomerLogin={() => navigateToPath('/login')}
          onCustomerLogin={handleCustomerLogin}
          onAdminLogin={handleLogin}
          isSeedMode={isSeedMode}
          customerUser={customerUser}
          onCustomerLogout={handleCustomerLogout}
          isAdminAuthenticated={Boolean(adminUser)}
          onGoToAdminDashboard={() => navigateToPath('/admin')}
        />
        {renderToast()}
      </>
    );
  }

  if (route === 'customer-login') {
    return (
      <Suspense fallback={<PageFallback label="Loading donor portal..." />}>
        <CustomerLoginView
          onCustomerLogin={handleCustomerLogin}
          onBackToPublic={() => navigateToPath('/')}
          onGoToAdminLogin={() => navigateToPath('/admin/login')}
        />
        {renderToast()}
      </Suspense>
    );
  }

  if (route === 'admin-login' || !adminUser) {
    return (
      <Suspense fallback={<PageFallback label="Loading sign-in..." />}>
        <AdminLoginView
          onLogin={handleLogin}
          onBackToPublic={() => navigateToPath('/')}
          onGoToCustomerLogin={() => navigateToPath('/login')}
          isSeedMode={isSeedMode}
        />
        {renderToast()}
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-screen text-slate-900 flex">
      <AmbientBackground variant="admin" />
      {sidebarOpen && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Admin sidebar navigation"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ease-out lg:static lg:translate-x-0 ${
          sidebarCollapsed ? 'w-[74px]' : 'w-64'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div
          className={`flex h-16 items-center border-b border-slate-200 ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            title="Go to Live Dashboard"
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs transition-transform duration-200 hover:scale-105">
              <Droplets className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div>
                <span className="block text-sm font-bold tracking-tight text-slate-900">
                  HemoPulse
                </span>
                <span className="block text-[11px] font-medium text-teal-700">
                  Admin Console
                </span>
              </div>
            )}
          </button>

          {!sidebarCollapsed && (
            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={() => setSidebarCollapsed(true)}
              className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:inline-flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {sidebarCollapsed && (
          <div className="hidden justify-center border-b border-slate-100 py-2 lg:flex">
            <button
              type="button"
              aria-label="Expand sidebar"
              onClick={() => setSidebarCollapsed(false)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {!sidebarCollapsed && (
          <div className="border-b border-slate-100 px-3 py-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Filter navigation tables"
                value={navFilter}
                onChange={(e) => setNavFilter(e.target.value)}
                placeholder="Filter tables..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/15"
              />
              {navFilter && (
                <button
                  type="button"
                  aria-label="Clear table filter"
                  onClick={() => setNavFilter('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div className="space-y-1">{renderNavItem('dashboard', 'Live Dashboard')}</div>

          {filteredOperations.length > 0 && (
            <div>
              {!sidebarCollapsed && (
                <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Operations
                </p>
              )}
              <div className="space-y-1">
                {filteredOperations.map((k) => renderNavItem(k, ENTITIES[k].label))}
              </div>
            </div>
          )}

          {filteredDirectory.length > 0 && (
            <div>
              {!sidebarCollapsed && (
                <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Directory
                </p>
              )}
              <div className="space-y-1">
                {filteredDirectory.map((k) => renderNavItem(k, ENTITIES[k].label))}
              </div>
            </div>
          )}

          {filteredOperations.length === 0 && filteredDirectory.length === 0 && !sidebarCollapsed && (
            <p className="px-3 py-4 text-center text-xs text-slate-400">
              No tables match &ldquo;{navFilter}&rdquo;
            </p>
          )}
        </nav>

        <div className="border-t border-slate-200 p-3 space-y-3 text-xs text-slate-500">
          {!sidebarCollapsed && (
            <div className="px-1">
              <div className="flex items-center gap-2 font-medium text-slate-700">
                <Database className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                <span className="truncate">{health?.database || 'Blood_Bank_Management_System'}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                12 clinical tables · Protected Session
              </p>
            </div>
          )}
          <button
            type="button"
            title={sidebarCollapsed ? 'View Public Portal' : undefined}
            onClick={() => navigateToPath('/')}
            className={`flex w-full items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 ${
              sidebarCollapsed ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            {!sidebarCollapsed && <span>View Public Portal</span>}
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Sticky Admin Top Navbar */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              {activeTab !== 'dashboard' && (
                <button
                  type="button"
                  onClick={() => handleNavigate('dashboard')}
                  title="Back to Live Dashboard"
                  className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 sm:inline-flex"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Overview</span>
                </button>
              )}

              <div className="min-w-0">
                <div className="hidden items-center gap-1 text-[11px] font-medium text-slate-400 sm:flex">
                  <span>Admin Console</span>
                  <ChevronRight className="h-3 w-3" />
                  <span>{activeCategoryLabel}</span>
                </div>
                <h1 className="truncate text-base font-semibold text-slate-900">
                  {activeTab === 'dashboard'
                    ? 'Live Operations Overview'
                    : ENTITIES[activeTab]?.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Quick Jump Command Button */}
              <button
                type="button"
                onClick={() => {
                  setQuickJumpOpen(true);
                  setQuickJumpQuery('');
                  setQuickJumpActiveIdx(0);
                }}
                className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-teal-300 hover:bg-white hover:text-slate-900 md:inline-flex"
              >
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span>Quick Jump...</span>
                <kbd className="inline-flex items-center gap-0.5 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 ring-1 ring-slate-200">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              <div
                className={`hidden xl:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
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
                title={lastSynced ? `Last synced at ${lastSynced.toLocaleTimeString()}` : 'Sync now'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Quick-Access Horizontal Pill Bar */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50/70 px-4 py-2 sm:px-6">
            {QUICK_ACCESS_TABS.map((tabKey) => {
              const Icon = NAV_ICONS[tabKey] || Database;
              const isActive = activeTab === tabKey;
              const label = tabKey === 'dashboard' ? 'Overview' : ENTITIES[tabKey]?.label;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => handleNavigate(tabKey)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-2xs'
                      : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200/80 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setQuickJumpOpen(true);
                setQuickJumpQuery('');
                setQuickJumpActiveIdx(0);
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-dashed border-slate-300 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-teal-400 hover:text-teal-700"
            >
              <span>All 12 Tables...</span>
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
            <div key={activeTab} className="animate-page-enter">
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
            </div>
          </Suspense>
        </main>
      </div>

      {/* Quick Jump Command Palette */}
      {quickJumpOpen && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-20 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation command palette"
          onClick={() => setQuickJumpOpen(false)}
        >
          <div
            className="animate-modal-enter w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
              <Search className="h-4 w-4 text-teal-600" />
              <input
                ref={quickJumpInputRef}
                type="text"
                value={quickJumpQuery}
                onChange={(e) => {
                  setQuickJumpQuery(e.target.value);
                  setQuickJumpActiveIdx(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setQuickJumpActiveIdx((prev) =>
                      quickJumpItems.length === 0 ? 0 : (prev + 1) % quickJumpItems.length
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setQuickJumpActiveIdx((prev) =>
                      quickJumpItems.length === 0
                        ? 0
                        : (prev - 1 + quickJumpItems.length) % quickJumpItems.length
                    );
                  } else if (e.key === 'Enter' && quickJumpItems[quickJumpActiveIdx]) {
                    e.preventDefault();
                    quickJumpItems[quickJumpActiveIdx].action();
                  }
                }}
                placeholder="Jump to dashboard, blood stock, donors, tests..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuickJumpOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {quickJumpItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  No navigation targets matched &ldquo;{quickJumpQuery}&rdquo;.
                </p>
              ) : (
                quickJumpItems.map((item, idx) => {
                  const Icon = NAV_ICONS[item.key] || ExternalLink;
                  const active = idx === quickJumpActiveIdx;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onMouseEnter={() => setQuickJumpActiveIdx(idx)}
                      onClick={item.action}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition ${
                        active ? 'bg-teal-50 text-teal-900' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-teal-600' : 'text-slate-400'}`}
                        />
                        <span className="font-semibold">{item.label}</span>
                      </div>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {renderToast()}
    </div>
  );
}
