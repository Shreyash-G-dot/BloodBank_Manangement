import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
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
import { ThemeProvider, ThemeToggle } from './context/ThemeContext';
import AmbientBackground from './components/AmbientBackground';
import { BloodPulseLogo } from './components/LoginVisuals';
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
    <div className="min-h-screen bg-[#F8EDEF] text-[#5C3244] dark:bg-[#280D19] dark:text-[#C9AAB5] flex items-center justify-center text-sm">
      {label}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

function AppContent() {
  const initialRoute = parseRoute(window.location.pathname);
  const [routeState, setRouteState] = useState(initialRoute);
  const [adminUser, setAdminUser] = useState(null);
  const [customerUser, setCustomerUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [tableFilterHint, setTableFilterHint] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [navFilter, setNavFilter] = useState('');
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [quickJumpQuery, setQuickJumpQuery] = useState('');
  const [quickJumpActiveIdx, setQuickJumpActiveIdx] = useState(0);
  const quickJumpInputRef = useRef(null);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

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
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'auto' });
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
          if (res.user?.role === 'admin') setAdminUser(res.user);
          else if (res.user?.role === 'customer') setCustomerUser(res.user);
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

  const handleCustomerLogin = useCallback(async (profile) => {
    const user = profile.credential
      ? await authService.loginWithGoogle(profile.credential)
      : profile.action === 'register'
        ? await authService.registerCustomer(profile.name, profile.email, profile.password)
        : await authService.loginWithPassword(profile.email, profile.password);
    setCustomerUser(user);
    navigateToPath('/');
    showToast('success', `Signed in as ${user.name || user.email}.`);
  }, [navigateToPath, showToast]);

  const handleCustomerLogout = async () => {
    await authService.logout();
    setCustomerUser(null);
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

  const greetingText = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  const adminAlerts = useMemo(() => {
    if (!dashboardData) return [];
    const alerts = [];
    const flagged = dashboardData.counts?.flagged_tests ?? 0;
    const highPending = dashboardData.counts?.high_priority_pending ?? 0;
    const expiringSoon = (dashboardData.expiringStock || []).filter(
      (s) => s.days_to_expiry !== null && Number(s.days_to_expiry) <= 7
    ).length;

    if (flagged > 0) {
      alerts.push({
        id: 'flagged-tests',
        title: `${flagged} Flagged Lab Screening${flagged > 1 ? 's' : ''}`,
        desc: 'Non-negative HIV, Hepatitis, or Malaria result requires review.',
        severity: 'critical',
        target: 'blood_test',
      });
    }
    if (highPending > 0) {
      alerts.push({
        id: 'high-pending',
        title: `${highPending} High-Priority Request${highPending > 1 ? 's' : ''}`,
        desc: 'Pending urgent hospital blood requests awaiting dispatch.',
        severity: 'warning',
        target: 'blood_request',
      });
    }
    if (expiringSoon > 0) {
      alerts.push({
        id: 'expiring-soon',
        title: `${expiringSoon} Batch${expiringSoon > 1 ? 'es' : ''} Expiring Soon`,
        desc: 'Stock batches within 7 days of expiry date.',
        severity: 'info',
        target: 'blood_stock',
      });
    }
    return alerts;
  }, [dashboardData]);

  const renderNavItem = (key, label) => {
    const Icon = NAV_ICONS[key] || Database;
    const active = activeTab === key;
    return (
      <button
        key={key}
        type="button"
        title={sidebarCollapsed ? label : undefined}
        onClick={() => handleNavigate(key)}
        className={`group relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150 ${
          sidebarCollapsed ? 'justify-center px-2' : ''
        } ${
          active
            ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-md shadow-[#A71940]/35'
            : 'text-[#C9AAB5] hover:bg-[#F8EDEF]/10 hover:text-[#F8EDEF]'
        }`}
      >
        {active && !sidebarCollapsed && (
          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#F8EDEF]" />
        )}
        <Icon
          className={`h-4 w-4 shrink-0 ${
            active ? 'text-[#F8EDEF]' : 'text-[#D98A9E]/75 group-hover:text-[#F8EDEF]'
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
        className={`glass-card-strong animate-toast-enter fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-xl ${
          toast.type === 'error'
            ? 'border-[#E64B68]/45 text-[#A71940] dark:text-[#F8EDEF]'
            : 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
        }`}
      >
        {toast.type === 'error' ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-[#E64B68]" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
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
    <div className="relative flex min-h-screen text-[#280D19] dark:text-[#F8EDEF]">
      <AmbientBackground variant="admin" />
      {sidebarOpen && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-30 bg-[#280D19]/65 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Admin sidebar navigation"
        style={{ contain: 'layout style paint' }}
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#D98A9E]/15 bg-gradient-to-b from-[#280D19] via-[#3A1122] to-[#220914] text-[#F8EDEF] shadow-2xl transition-[width,transform] duration-200 ease-out will-change-transform lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div
          className={`flex h-16 items-center border-b border-[#D98A9E]/15 ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            title="Go to Live Dashboard"
            className="flex items-center gap-2.5 text-left"
          >
            <div className="scale-90">
              <BloodPulseLogo size="md" variant="admin" pulse={false} />
            </div>
            {!sidebarCollapsed && (
              <div>
                <span className="font-display block text-sm font-extrabold tracking-tight text-[#F8EDEF]">
                  HemoPulse
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#D98A9E]">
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
              className="hidden rounded-lg p-1.5 text-[#C9AAB5] transition hover:bg-[#F8EDEF]/10 hover:text-[#F8EDEF] lg:inline-flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-[#C9AAB5] hover:bg-[#F8EDEF]/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {sidebarCollapsed && (
          <div className="hidden justify-center border-b border-[#D98A9E]/15 py-2 lg:flex">
            <button
              type="button"
              aria-label="Expand sidebar"
              onClick={() => setSidebarCollapsed(false)}
              className="rounded-lg p-1.5 text-[#C9AAB5] transition hover:bg-[#F8EDEF]/10 hover:text-[#F8EDEF]"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {!sidebarCollapsed && (
          <div className="border-b border-[#D98A9E]/15 px-3 py-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C9AAB5]" />
              <input
                type="text"
                aria-label="Filter navigation tables"
                value={navFilter}
                onChange={(e) => setNavFilter(e.target.value)}
                placeholder="Filter tables..."
                className="w-full rounded-xl border border-[#D98A9E]/15 bg-[#280D19]/60 py-1.5 pl-8 pr-7 text-xs text-[#F8EDEF] placeholder:text-[#C9AAB5]/70 transition focus:border-[#E64B68] focus:bg-[#280D19]/90 focus:outline-none"
              />
              {navFilter && (
                <button
                  type="button"
                  aria-label="Clear table filter"
                  onClick={() => setNavFilter('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#C9AAB5] hover:text-[#F8EDEF]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        <nav
          className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-5"
          style={{ transform: 'translateZ(0)' }}
        >
          <div>
            {!sidebarCollapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#D98A9E]/75">
                Overview
              </p>
            )}
            <div className="space-y-1">{renderNavItem('dashboard', 'Live Dashboard')}</div>
          </div>

          {filteredOperations.length > 0 && (
            <div>
              {!sidebarCollapsed && (
                <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#D98A9E]/75">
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
                <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#D98A9E]/75">
                  Directory
                </p>
              )}
              <div className="space-y-1">
                {filteredDirectory.map((k) => renderNavItem(k, ENTITIES[k].label))}
              </div>
            </div>
          )}

          {filteredOperations.length === 0 && filteredDirectory.length === 0 && !sidebarCollapsed && (
            <p className="px-3 py-4 text-center text-xs text-[#C9AAB5]">
              No tables match &ldquo;{navFilter}&rdquo;
            </p>
          )}
        </nav>

        <div className="border-t border-[#D98A9E]/15 p-3 space-y-2.5 text-xs text-[#C9AAB5]">
          {!sidebarCollapsed && (
            <div className="rounded-xl border border-[#D98A9E]/15 bg-[#280D19]/55 px-3 py-2.5">
              <div className="flex items-center gap-2 font-semibold text-[#F8EDEF]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#A71940] to-[#E64B68] text-[11px] font-extrabold text-[#F8EDEF] uppercase">
                  {String(adminUser.username || 'A').slice(0, 2)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#F8EDEF]">{adminUser.username}</p>
                  <p className="truncate text-[10px] text-[#D98A9E]">Administrator</p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1.5 border-t border-[#D98A9E]/15 pt-2 text-[10px] text-[#C9AAB5]">
                <Database className="h-3 w-3 shrink-0 text-[#E64B68]" />
                <span className="truncate">{health?.database || 'Blood_Bank_Management_System'}</span>
              </div>
            </div>
          )}
          <button
            type="button"
            title={sidebarCollapsed ? 'View Public Portal' : undefined}
            onClick={() => navigateToPath('/')}
            className={`flex w-full items-center rounded-xl border border-[#D98A9E]/20 bg-[#F8EDEF]/5 px-3 py-2 text-xs font-semibold text-[#F8EDEF] transition hover:bg-[#A71940]/30 ${
              sidebarCollapsed ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            {!sidebarCollapsed && <span>View Public Portal</span>}
            <ExternalLink className="h-3.5 w-3.5 text-[#D98A9E]" />
          </button>
        </div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Sticky Admin Top Navbar */}
        <header className="sticky top-0 z-20 border-b border-[#A71940]/15 bg-[#FBF4F6]/95 dark:border-[#D98A9E]/15 dark:bg-[#280D19]/95">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-[#5C3244] transition hover:bg-[#A71940]/10 dark:text-[#C9AAB5] dark:hover:bg-[#401426] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              {activeTab !== 'dashboard' && (
                <button
                  type="button"
                  onClick={() => handleNavigate('dashboard')}
                  title="Back to Live Dashboard"
                  className="glass-card-subtle hidden items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#280D19] transition hover:border-[#E64B68]/45 hover:text-[#A71940] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E] sm:inline-flex"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Overview</span>
                </button>
              )}

              <div className="min-w-0">
                <div className="hidden items-center gap-1.5 text-[11px] font-medium text-[#7B5163] dark:text-[#C9AAB5] sm:flex">
                  <span>{todayFormatted}</span>
                  <span>·</span>
                  <span>{activeCategoryLabel}</span>
                </div>
                <h1 className="font-display truncate text-base font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                  {activeTab === 'dashboard'
                    ? `${greetingText}, ${adminUser.username}`
                    : ENTITIES[activeTab]?.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle compact />

              {/* Quick Jump Command Button */}
              <button
                type="button"
                onClick={() => {
                  setQuickJumpOpen(true);
                  setQuickJumpQuery('');
                  setQuickJumpActiveIdx(0);
                }}
                className="glass-card-subtle hidden items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-[#5C3244] transition hover:border-[#E64B68]/45 hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF] md:inline-flex"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Quick Jump...</span>
                <kbd className="inline-flex items-center gap-0.5 rounded bg-[#A71940]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#A71940] dark:bg-[#280D19]/80 dark:text-[#D98A9E]">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              {/* Notification Slide-In Drawer Trigger */}
              <button
                type="button"
                aria-label="Toggle system notifications"
                onClick={() => {
                  setNotificationOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                className="glass-card-subtle relative inline-flex items-center justify-center rounded-xl p-2 text-[#280D19] transition hover:border-[#E64B68]/45 hover:text-[#A71940] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
              >
                <Bell className="h-4 w-4" />
                {adminAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-[#A71940] to-[#E64B68] px-1 text-[10px] font-extrabold text-[#F8EDEF] shadow-xs">
                    {adminAlerts.length}
                  </span>
                )}
              </button>

              <div
                className={`hidden xl:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                  isSeedMode
                    ? 'bg-amber-500/12 text-amber-800 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300'
                    : health?.mode === 'mysql' && health?.mysqlConnected
                      ? 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300'
                      : health?.mode === 'local'
                        ? 'bg-sky-500/12 text-sky-700 ring-sky-500/25 dark:bg-sky-400/15 dark:text-sky-300'
                        : 'bg-[#A71940]/12 text-[#A71940] ring-[#A71940]/25 dark:bg-[#E64B68]/20 dark:text-[#F8EDEF]'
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
                          : 'bg-[#E64B68]'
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
                className="glass-card-subtle hidden rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#280D19] focus:border-[#A71940] focus:outline-none dark:bg-[#401426]/85 dark:text-[#F8EDEF] sm:block"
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
                className="glass-card-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#280D19] transition hover:border-[#E64B68]/45 hover:text-[#A71940] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-[#E64B68]' : ''}`} />
                <span className="hidden sm:inline">Sync</span>
              </button>

              {/* Admin Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((prev) => !prev);
                    setNotificationOpen(false);
                  }}
                  className="glass-card-subtle inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#280D19] transition hover:border-[#E64B68]/45 dark:text-[#F8EDEF]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#A71940] to-[#E64B68] text-[10px] font-extrabold text-[#F8EDEF] uppercase">
                    {String(adminUser.username || 'A').slice(0, 2)}
                  </span>
                  <span className="hidden sm:inline">{adminUser.username}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#7B5163] dark:text-[#C9AAB5]" />
                </button>

                {profileMenuOpen && (
                  <div className="glass-card-strong animate-panel-fade absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl py-1.5 shadow-xl z-30">
                    <div className="border-b border-[#A71940]/15 px-4 py-2 dark:border-[#D98A9E]/15">
                      <p className="text-xs font-bold text-[#280D19] dark:text-[#F8EDEF]">
                        {adminUser.username}
                      </p>
                      <p className="text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">
                        Authenticated Admin
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigateToPath('/');
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-xs font-medium text-[#280D19] transition hover:bg-[#A71940]/10 dark:text-[#F8EDEF] dark:hover:bg-[#401426]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Public Blood Portal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-xs font-semibold text-[#A71940] transition hover:bg-[#A71940]/10 dark:text-[#E64B68] dark:hover:bg-[#401426]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick-Access Horizontal Pill Bar */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[#A71940]/12 px-4 py-2 dark:border-[#D98A9E]/15 sm:px-6">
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
                      ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-xs'
                      : 'glass-card-subtle text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-[#F8EDEF]' : 'text-[#7B5163] dark:text-[#D98A9E]'
                    }`}
                  />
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
              className="glass-card-subtle inline-flex shrink-0 items-center gap-1 rounded-xl border-dashed px-3 py-1.5 text-xs font-medium text-[#7B5163] transition hover:border-[#E64B68]/45 hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]"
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

      {/* Slide-In Notification Drawer */}
      {notificationOpen && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-50 flex justify-end bg-[#280D19]/60 backdrop-blur-xs"
          onClick={() => setNotificationOpen(false)}
        >
          <aside
            aria-label="System notifications drawer"
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong animate-drawer-right flex h-full w-full max-w-sm flex-col border-y-0 border-r-0"
          >
            <div className="flex items-center justify-between border-b border-[#A71940]/15 px-5 py-4 dark:border-[#D98A9E]/15">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#E64B68]" />
                <span className="font-display text-sm font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                  System Alerts
                </span>
                <span className="rounded-full bg-[#A71940]/15 px-2 py-0.5 text-[10px] font-bold text-[#A71940] dark:bg-[#E64B68]/20 dark:text-[#F8EDEF]">
                  {adminAlerts.length} active
                </span>
              </div>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setNotificationOpen(false)}
                className="rounded-lg p-1 text-[#7B5163] hover:bg-[#A71940]/10 hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 divide-y divide-[#A71940]/10 overflow-y-auto dark:divide-[#D98A9E]/12">
              {adminAlerts.length === 0 ? (
                <p className="px-5 py-10 text-center text-xs text-[#7B5163] dark:text-[#C9AAB5]">
                  No critical alerts right now.
                </p>
              ) : (
                adminAlerts.map((al) => (
                  <button
                    key={al.id}
                    type="button"
                    onClick={() => {
                      setNotificationOpen(false);
                      handleNavigate(al.target);
                    }}
                    className="flex w-full items-start gap-3 px-5 py-4 text-left transition hover:bg-[#A71940]/8 dark:hover:bg-[#401426]/70"
                  >
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        al.severity === 'critical'
                          ? 'text-[#E64B68]'
                          : al.severity === 'warning'
                            ? 'text-amber-500'
                            : 'text-emerald-500'
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold text-[#280D19] dark:text-[#F8EDEF]">{al.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">{al.desc}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Quick Jump Command Palette */}
      {quickJumpOpen && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-50 flex items-start justify-center bg-[#280D19]/65 p-4 pt-20 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation command palette"
          onClick={() => setQuickJumpOpen(false)}
        >
          <div
            className="glass-card-strong animate-modal-enter w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[#A71940]/15 px-4 py-3 dark:border-[#D98A9E]/15">
              <Search className="h-4 w-4 text-[#E64B68]" />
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
                className="w-full bg-transparent text-sm text-[#280D19] placeholder:text-[#7B5163]/70 focus:outline-none dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/65"
              />
              <button
                type="button"
                onClick={() => setQuickJumpOpen(false)}
                className="rounded-lg p-1 text-[#7B5163] hover:bg-[#A71940]/10 hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {quickJumpItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#7B5163] dark:text-[#C9AAB5]">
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
                        active
                          ? 'bg-gradient-to-r from-[#A71940]/15 to-[#E64B68]/15 text-[#A71940] dark:from-[#A71940]/35 dark:to-[#E64B68]/25 dark:text-[#F8EDEF]'
                          : 'text-[#5C3244] hover:bg-[#A71940]/8 dark:text-[#C9AAB5] dark:hover:bg-[#401426]/65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#E64B68]' : 'text-[#7B5163] dark:text-[#C9AAB5]'}`}
                        />
                        <span className="font-semibold">{item.label}</span>
                      </div>
                      <span className="rounded-md bg-[#A71940]/10 px-2 py-0.5 text-[10px] font-medium text-[#A71940] dark:bg-[#280D19]/75 dark:text-[#D98A9E]">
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
