import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarClock,
  ClipboardList,
  Compass,
  Droplets,
  Eye,
  EyeOff,
  FlaskConical,
  Heart,
  HeartHandshake,
  Hospital,
  Info,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BLOOD_GROUPS, DIRECTORY_KEYS, ENTITIES, OPERATIONS_KEYS } from '../config/entities';
import AmbientBackground from './AmbientBackground';
import { BloodPulseLogo, HeartbeatMonitor } from './LoginVisuals';

const PUBLIC_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'availability', label: 'Live Stock', icon: Droplets },
  { id: 'centers', label: 'Centers', icon: Building2 },
  { id: 'how-it-works', label: 'How It Works', icon: Info },
];

const MODULE_ICONS = {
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

const DONOR_FRIENDLY_DESCRIPTIONS = {
  blood_stock: 'Tracks every available blood unit by group, component type, and expiry date across regional centers.',
  blood_request: 'Logs urgent and routine hospital blood requests so high-priority patients are served first.',
  blood_donation: 'Records each donor’s collected unit volume and pre-donation hemoglobin wellness check.',
  blood_transaction: 'Monitors safe dispatch, hospital issue, and inter-bank transfers of verified blood units.',
  blood_test: 'Ensures every donated unit passes mandatory HIV, Hepatitis, and Malaria lab screening.',
  appointment: 'Schedules donor visits and follow-up screenings at partner blood bank centers.',
  donor: 'Maintains registered voluntary donor profiles, blood groups, and contact details.',
  recipient: 'Stores patient recipient profiles and blood group matching requirements for hospitals.',
  hospital: 'Connects partner hospitals and emergency wards to the regional blood supply network.',
  blood_bank: 'Directory of licensed blood bank centers where donors can visit and donate safely.',
  doctor: 'Lists supervising physicians overseeing transfusions and clinical blood requests.',
  staff: 'Coordinates trained blood bank technicians, phlebotomists, and lab specialists.',
};

export default function PublicPortalView({
  overview,
  loading,
  health,
  apiError,
  onRefresh,
  onGoToAdminLogin,
  onGoToCustomerLogin,
  onCustomerLogin,
  onAdminLogin,
  isSeedMode = false,
  customerUser,
  onCustomerLogout,
  isAdminAuthenticated,
  onGoToAdminDashboard,
}) {
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [moduleTab, setModuleTab] = useState('operations');
  const [bankQuery, setBankQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [activeSection, setActiveSection] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Merged Home Login Module state
  const [loginMode, setLoginMode] = useState('customer'); // 'customer' | 'admin'
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custBloodGroup, setCustBloodGroup] = useState('O+');
  const [custPassword, setCustPassword] = useState('');
  const [showCustPassword, setShowCustPassword] = useState(false);

  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  const summary = overview?.summary || {};
  const inventory = overview?.bloodInventory || [];
  const banks = overview?.bloodBanks || [];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = PUBLIC_NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const jumpToLoginTab = (mode) => {
    setLoginMode(mode);
    setLoginError('');
    scrollToSection('portal-login');
  };

  const inventoryByGroup = useMemo(() => {
    const map = {};
    for (const item of inventory) {
      map[item.blood_group] = Number(item.total_units || 0);
    }
    return map;
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    if (selectedGroup === 'All') return inventory;
    return inventory.filter((item) => item.blood_group === selectedGroup);
  }, [inventory, selectedGroup]);

  const cities = useMemo(() => {
    const unique = Array.from(new Set(banks.map((b) => b.city).filter(Boolean)));
    return ['All', ...unique];
  }, [banks]);

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    return banks.filter((b) => {
      if (selectedCity !== 'All' && b.city !== selectedCity) return false;
      if (!q) return true;
      return [b.bank_name, b.address, b.city, b.state, b.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [banks, bankQuery, selectedCity]);

  const maxUnits = Math.max(1, ...inventory.map((i) => Number(i.total_units || 0)));

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = custEmail.trim();
    if (!cleanEmail) {
      setLoginError('Email or mobile number is required.');
      return;
    }
    if (!custPassword || custPassword.length < 4) {
      setLoginError('Password must be at least 4 characters.');
      return;
    }
    setLoginError('');
    setLoginSubmitting(true);
    try {
      if (onCustomerLogin) {
        await onCustomerLogin({
          name: custName.trim() || cleanEmail.split('@')[0] || 'Donor Member',
          email: cleanEmail,
          bloodGroup: custBloodGroup,
        });
      } else {
        onGoToCustomerLogin?.();
      }
    } catch (err) {
      setLoginError(err.message || 'Unable to sign in.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = adminUsername.trim();
    if (!cleanUser) {
      setLoginError('Admin username is required.');
      return;
    }
    if (!adminPassword) {
      setLoginError('Admin password is required.');
      return;
    }
    setLoginError('');
    setLoginSubmitting(true);
    try {
      if (onAdminLogin) {
        await onAdminLogin(cleanUser, adminPassword);
      } else {
        onGoToAdminLogin?.();
      }
    } catch (err) {
      setLoginError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen text-slate-900 flex flex-col">
      <AmbientBackground variant="public" />

      {/* Subtle blood-red atmospheric tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-rose-100/35 via-transparent to-red-50/35"
      />

      {/* Sleek Floating Glassmorphic Navbar */}
      <header className="sticky top-2.5 z-30 mx-auto w-full max-w-6xl px-3 sm:px-6">
        <div
          className={`flex h-16 items-center justify-between gap-3 rounded-2xl border px-4 transition-all duration-300 ${
            scrolled
              ? 'border-rose-200/80 bg-white/95 shadow-lg shadow-red-950/5 backdrop-blur-md'
              : 'border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-md'
          }`}
        >
          {/* Brand */}
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            className="group flex items-center gap-3 text-left"
          >
            <BloodPulseLogo size="md" variant="customer" />
            <div>
              <span className="block text-sm font-extrabold tracking-tight text-slate-900">
                HemoPulse
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-red-600">
                Save Lives Network
              </span>
            </div>
          </button>

          {/* Center Pill Navigation */}
          <nav
            aria-label="Public portal sections"
            className="hidden items-center gap-1 rounded-xl bg-slate-100/85 p-1 md:flex"
          >
            {PUBLIC_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] ${
                    isActive
                      ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white hover:text-red-700'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              title="Refresh live stock data"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:text-red-600 active:scale-95"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-red-600' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => jumpToLoginTab('customer')}
              className="hidden items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-600 hover:text-white hover:shadow-xs active:scale-[0.97] sm:inline-flex"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{customerUser ? customerUser.name : 'Donor Sign In'}</span>
            </button>

            {isAdminAuthenticated ? (
              <button
                type="button"
                onClick={onGoToAdminDashboard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 active:scale-[0.97]"
              >
                <ShieldCheck className="h-4 w-4 text-red-400" />
                <span>Admin Console</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => jumpToLoginTab('admin')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 active:scale-[0.97]"
              >
                <Lock className="h-3.5 w-3.5 text-red-400" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="animate-panel-fade mt-2 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-xl backdrop-blur-md md:hidden">
            <div className="grid grid-cols-3 gap-2">
              {PUBLIC_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-7 sm:px-6">
        {/* Hero Overview + Saving Lives Slogan + Merged Login Module */}
        <section id="overview" className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Clear Saving-Lives Slogan, Overview KPIs & Visuals */}
          <div className="animate-slide-left flex flex-col justify-between space-y-6 rounded-3xl border border-rose-200/80 bg-gradient-to-br from-white/95 via-rose-50/45 to-red-50/40 p-6 shadow-sm backdrop-blur-xs sm:p-8 lg:col-span-6">
            <div className="space-y-4">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                  health && !health.ok
                    ? 'bg-rose-50 text-rose-700 ring-rose-200'
                    : 'bg-red-50 text-red-700 ring-red-200'
                }`}
              >
                <Heart className="animate-heartbeat h-3.5 w-3.5 fill-red-600 text-red-600" />
                {health && !health.ok
                  ? 'Network Reconnecting...'
                  : '24/7 Live Blood Network'}
              </span>

              {/* Clear, Bold Saving-Lives Slogan */}
              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl sm:leading-tight">
                  Donate Blood.{' '}
                  <span className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 bg-clip-text text-transparent">
                    Save Lives.
                  </span>
                </h1>
                <p className="inline-block rounded-xl border border-red-200/70 bg-red-50/80 px-3.5 py-2 text-xs font-bold text-red-800 sm:text-sm">
                  &ldquo;Every Drop Beats With Hope — One Donation Can Save Up to Three Lives.&rdquo;
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-600">
                Check real-time blood group availability across partner banks and sign in below as a{' '}
                <strong className="text-slate-800">Donor / Customer</strong> or{' '}
                <strong className="text-slate-800">Administrator</strong>.
              </p>
            </div>

            {/* Compact Animated Visual + Heartbeat */}
            <div className="group relative overflow-hidden rounded-2xl border border-rose-200/80 bg-slate-950 shadow-md">
              <img
                src="/images/donor-care-photo.jpg"
                alt="HemoPulse blood donation center"
                className="animate-ken-burns h-44 w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
              <div className="animate-float-slow absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-red-600/95 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                <Droplets className="h-3.5 w-3.5 fill-white" />
                100% Lab Screened
              </div>
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                <div>
                  <p className="text-xs font-bold text-rose-200">24/7 Emergency Network</p>
                  <p className="text-sm font-extrabold">Fast, Safe &amp; Cold-Chain Verified</p>
                </div>
                <span className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  72 BPM · LIVE
                </span>
              </div>
            </div>

            {/* Overview KPIs */}
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('availability')}
                className="group rounded-2xl border border-slate-200/80 bg-white/95 px-3 py-3 text-center shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-red-300 hover:shadow-md"
              >
                <Droplets className="mx-auto h-4 w-4 text-red-600 transition-transform duration-200 group-hover:scale-110" />
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
                  {summary.total_units ?? 0}
                </p>
                <p className="text-[11px] font-medium text-slate-500">Units Ready</p>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('centers')}
                className="group rounded-2xl border border-slate-200/80 bg-white/95 px-3 py-3 text-center shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-red-300 hover:shadow-md"
              >
                <Building2 className="mx-auto h-4 w-4 text-rose-600 transition-transform duration-200 group-hover:scale-110" />
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
                  {summary.total_banks ?? 0}
                </p>
                <p className="text-[11px] font-medium text-slate-500">Blood Banks</p>
              </button>
              <div className="group rounded-2xl border border-slate-200/80 bg-white/95 px-3 py-3 text-center shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-red-300 hover:shadow-md">
                <Hospital className="mx-auto h-4 w-4 text-slate-700 transition-transform duration-200 group-hover:scale-110" />
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
                  {summary.total_hospitals ?? 0}
                </p>
                <p className="text-[11px] font-medium text-slate-500">Hospitals</p>
              </div>
            </div>
          </div>

          {/* Right: Merged Customer & Admin Login Module */}
          <div
            id="portal-login"
            className="animate-slide-right flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-xl shadow-red-950/10 backdrop-blur-md sm:p-8 lg:col-span-6"
          >
            <div>
              {/* Role Switcher Tabs */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('customer');
                    setLoginError('');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all duration-200 active:scale-[0.98] ${
                    loginMode === 'customer'
                      ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Donor / Customer</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('admin');
                    setLoginError('');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all duration-200 active:scale-[0.98] ${
                    loginMode === 'admin'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <Lock className="h-4 w-4 text-red-400" />
                  <span>Admin Console</span>
                </button>
              </div>

              {/* Tab Content */}
              {loginMode === 'customer' ? (
                <div key="customer-tab" className="animate-panel-fade mt-5">
                  {customerUser ? (
                    <div className="space-y-4 rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600 text-base font-extrabold text-white shadow-sm">
                            {customerUser.bloodGroup}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              Welcome, {customerUser.name}
                            </p>
                            <p className="text-xs text-slate-600">
                              {customerUser.email} ·{' '}
                              <strong className="text-red-700">
                                {inventoryByGroup[customerUser.bloodGroup] ?? 0} units ready
                              </strong>
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGroup(customerUser.bloodGroup);
                            scrollToSection('availability');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                        >
                          <span>Filter {customerUser.bloodGroup} Stock</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={onCustomerLogout}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleCustomerSubmit} className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-lg font-extrabold text-slate-900">
                            Donor &amp; Customer Sign In
                          </h2>
                          <p className="text-xs text-slate-500">
                            Personalize your blood group availability view
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={onGoToCustomerLogin}
                          className="text-[11px] font-semibold text-red-600 hover:underline"
                        >
                          Full View →
                        </button>
                      </div>

                      {loginError && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                          {loginError}
                        </div>
                      )}

                      <div>
                        <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Blood Group
                        </span>
                        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                          {BLOOD_GROUPS.map((grp) => (
                            <button
                              key={grp}
                              type="button"
                              onClick={() => setCustBloodGroup(grp)}
                              className={`rounded-xl py-1.5 text-xs font-extrabold transition-all duration-200 active:scale-95 ${
                                custBloodGroup === grp
                                  ? 'bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-xs scale-105'
                                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-red-300 hover:bg-red-50'
                              }`}
                            >
                              {grp}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="home-cust-name" className="mb-1 block text-xs font-semibold text-slate-700">
                            Full Name
                          </label>
                          <input
                            id="home-cust-name"
                            type="text"
                            value={custName}
                            onChange={(e) => setCustName(e.target.value)}
                            placeholder="e.g. Aarav Mehta"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                          />
                        </div>
                        <div>
                          <label htmlFor="home-cust-email" className="mb-1 block text-xs font-semibold text-slate-700">
                            Email or Mobile
                          </label>
                          <input
                            id="home-cust-email"
                            type="text"
                            required
                            value={custEmail}
                            onChange={(e) => setCustEmail(e.target.value)}
                            placeholder="donor@example.com"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="home-cust-pass" className="mb-1 block text-xs font-semibold text-slate-700">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            id="home-cust-pass"
                            type={showCustPassword ? 'text' : 'password'}
                            required
                            value={custPassword}
                            onChange={(e) => setCustPassword(e.target.value)}
                            placeholder="Enter password (4+ chars)"
                            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCustPassword((prev) => !prev)}
                            aria-label={showCustPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-red-600"
                          >
                            {showCustPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loginSubmitting}
                        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/30 active:scale-[0.98] disabled:opacity-60"
                      >
                        <HeartHandshake className="h-4 w-4 transition-transform group-hover:scale-110" />
                        <span>{loginSubmitting ? 'Signing In...' : 'Sign In as Donor / Customer'}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div key="admin-tab" className="animate-panel-fade mt-5">
                  {isAdminAuthenticated ? (
                    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-red-400">
                          <ShieldCheck className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">Admin Session Active</p>
                          <p className="text-xs text-slate-600">
                            You are signed in and ready to manage all 12 clinical tables.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onGoToAdminDashboard}
                        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                      >
                        <span>Open Admin Dashboard</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleAdminSubmit} className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-lg font-extrabold text-slate-900">
                            Administrator Sign In
                          </h2>
                          <p className="text-xs text-slate-500">
                            {isSeedMode
                              ? 'Demo Mode: enter any username & 4+ char password'
                              : 'Manage inventory, hospital requests & lab screening'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={onGoToAdminLogin}
                          className="text-[11px] font-semibold text-red-600 hover:underline"
                        >
                          Full View →
                        </button>
                      </div>

                      {loginError && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                          {loginError}
                        </div>
                      )}

                      <div>
                        <label htmlFor="home-admin-user" className="mb-1 block text-xs font-semibold text-slate-700">
                          Admin Username
                        </label>
                        <input
                          id="home-admin-user"
                          type="text"
                          required
                          value={adminUsername}
                          onChange={(e) => setAdminUsername(e.target.value)}
                          placeholder="Enter admin username"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                        />
                      </div>

                      <div>
                        <label htmlFor="home-admin-pass" className="mb-1 block text-xs font-semibold text-slate-700">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            id="home-admin-pass"
                            type={showAdminPassword ? 'text' : 'password'}
                            required
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            placeholder="Enter admin password"
                            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                          />
                          <button
                            type="button"
                            onClick={() => setShowAdminPassword((prev) => !prev)}
                            aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-red-600"
                          >
                            {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loginSubmitting}
                        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 via-red-900 to-red-700 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-red-950/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-rose-600 hover:shadow-lg active:scale-[0.98] disabled:opacity-60"
                      >
                        <Lock className="h-4 w-4 text-red-300 group-hover:text-white" />
                        <span>{loginSubmitting ? 'Verifying...' : 'Sign In to Admin Console'}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Embedded Heartbeat GUI Footer inside Login Card */}
            <div className="mt-5">
              <HeartbeatMonitor mode={loginMode} />
            </div>
          </div>
        </section>

        {(apiError || (health && !health.ok)) && (
          <div className="animate-panel-fade flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-xs text-rose-800">
            <div>
              <strong>Live update issue:</strong>{' '}
              Unable to sync blood availability right now. Please try again.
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

        {/* Live Blood Group Availability */}
        <section id="availability" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Live Blood Group Availability
              </h2>
              <p className="text-xs text-slate-500">
                Real-time units ready across verified regional blood banks. Click any blood group pill on the right to filter stock—green means healthy reserves, amber signals low stock, and red marks empty groups.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...inventory.map((i) => i.blood_group)].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setSelectedGroup(grp)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition duration-200 active:scale-95 ${
                    selectedGroup === grp
                      ? 'bg-red-600 text-white shadow-xs scale-[1.03]'
                      : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-700'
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
              {filteredInventory.map((item, idx) => {
                const units = Number(item.total_units || 0);
                const pct = Math.round((units / maxUnits) * 100);
                const status =
                  units === 0
                    ? { label: 'Out of Stock', cls: 'bg-rose-50 text-rose-700 ring-rose-200', bar: 'bg-rose-500' }
                    : units < 15
                      ? { label: 'Low Stock', cls: 'bg-amber-50 text-amber-700 ring-amber-200', bar: 'bg-amber-500' }
                      : { label: 'Available', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', bar: 'bg-red-600' };

                return (
                  <div
                    key={item.blood_group}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className="animate-panel-fade group rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-md"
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
                        className={`animate-bar-grow h-full rounded-full transition-all duration-700 ease-out ${status.bar}`}
                        style={{ width: `${Math.max(units > 0 ? 10 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Partner Blood Bank Centers */}
        <section id="centers" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Partner Blood Bank Centers ({filteredBanks.length})
              </h2>
              <p className="text-xs text-slate-500">
                Use the city chips or search box to find a center near you, then click any phone number to call directly for donation visits.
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
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              />
              {bankQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setBankQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {cities.length > 2 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {cities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition duration-200 active:scale-95 ${
                    selectedCity === city
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {city === 'All' ? 'All Cities' : city}
                </button>
              ))}
            </div>
          )}

          {filteredBanks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No blood bank centers matched your current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBanks.map((bank, idx) => (
                <div
                  key={bank.bank_id}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className="animate-panel-fade group rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 transition-colors group-hover:bg-red-600 group-hover:text-white">
                        <Building2 className="h-4 w-4" />
                      </span>
                      <h3 className="font-semibold text-slate-900">{bank.bank_name}</h3>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {bank.city}
                    </span>
                  </div>
                  <div className="mt-3.5 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {[bank.address, bank.city, bank.state].filter(Boolean).join(', ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-red-600" />
                      {bank.phone ? (
                        <a
                          href={`tel:${bank.phone}`}
                          className="tabular-nums font-medium text-red-700 hover:underline"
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

        {/* How Our Network Works: Donor-Friendly Guide to All 12 Tables */}
        <section
          id="how-it-works"
          className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-xs backdrop-blur-xs sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 ring-1 ring-inset ring-red-200">
                <Info className="h-3.5 w-3.5" />
                Guide to Our 12 Live Modules
              </span>
              <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                What Happens Behind the Scenes
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Switch between <strong>Core Operations</strong> and <strong>Network Directory</strong> below to see what each table tracks—from donor check-in and lab screening to hospital dispatch.
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setModuleTab('operations')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 active:scale-95 ${
                  moduleTab === 'operations'
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                Core Operations ({OPERATIONS_KEYS.length})
              </button>
              <button
                type="button"
                onClick={() => setModuleTab('directory')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 active:scale-95 ${
                  moduleTab === 'directory'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                Network Directory ({DIRECTORY_KEYS.length})
              </button>
            </div>
          </div>

          <div
            key={moduleTab}
            className="animate-panel-fade mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {(moduleTab === 'operations' ? OPERATIONS_KEYS : DIRECTORY_KEYS).map((key, idx) => {
              const entity = ENTITIES[key];
              const Icon = MODULE_ICONS[key] || Droplets;
              return (
                <div
                  key={key}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className="animate-panel-fade group rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 transition-colors group-hover:bg-red-600 group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{entity?.label}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {DONOR_FRIENDLY_DESCRIPTIONS[key] || entity?.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-200/80 bg-white/90 backdrop-blur-xs py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:px-6">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-4 w-4 text-red-600" />
            <span>HemoPulse Blood Bank Network · {summary.total_donors ?? 0} registered donors</span>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            className="font-semibold text-red-700 transition hover:text-red-800"
          >
            Back to Top ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
