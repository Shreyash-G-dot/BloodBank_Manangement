import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  Compass,
  Droplets,
  Eye,
  EyeOff,
  Heart,
  HeartHandshake,
  Info,
  Lock,
  LogOut,
  Menu,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { BLOOD_GROUPS } from '../config/entities';
import { ThemeToggle } from '../context/ThemeContext';
import AmbientBackground from './AmbientBackground';
import { BloodPulseLogo, HeartbeatMonitor } from './LoginVisuals';
import AnatomicalHeartVisual from './portal/AnatomicalHeartVisual';
import LiveBloodAvailabilitySection from './portal/LiveBloodAvailabilitySection';

const PartnerBloodBanksSection = lazy(() => import('./portal/PartnerBloodBanksSection'));
const BehindTheScenesSection = lazy(() => import('./portal/BehindTheScenesSection'));
const PortalExtraSections = lazy(() => import('./portal/PortalExtraSections'));

const PUBLIC_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'availability', label: 'Live Stock', icon: Droplets },
  { id: 'centers', label: 'Centers', icon: Building2 },
  { id: 'how-it-works', label: 'How It Works', icon: Info },
];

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
  const [bankGroupFilter, setBankGroupFilter] = useState('All');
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
      const next = window.scrollY > 18;
      setScrolled((prev) => (prev !== next ? next : prev));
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

  const jumpToLoginTab = (mode, prefillBloodGroup) => {
    setLoginMode(mode);
    setLoginError('');
    if (prefillBloodGroup && BLOOD_GROUPS.includes(prefillBloodGroup)) {
      setCustBloodGroup(prefillBloodGroup);
    }
    scrollToSection('portal-login');
  };

  const inventoryByGroup = useMemo(() => {
    const map = {};
    for (const item of inventory) {
      map[item.blood_group] = Number(item.total_units || 0);
    }
    return map;
  }, [inventory]);

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    onGoToCustomerLogin?.();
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

  const networkHealthy = !health || health.ok;

  return (
    <div className="relative flex min-h-screen flex-col text-[#280D19] dark:text-[#F8EDEF]">
      <AmbientBackground variant="public" />

      {/* Sticky Glassmorphic Navbar */}
      <header className="sticky top-2.5 z-30 mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-12">
        <div
          className={`flex h-16 items-center justify-between gap-3 rounded-2xl border px-4 transition-all duration-300 ${
            scrolled
              ? 'glass-card-strong shadow-[0_14px_36px_-10px_rgba(40,13,25,0.22)]'
              : 'glass-card'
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
              <span className="font-display block text-sm font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF]">
                HemoPulse
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#A71940] dark:text-[#D98A9E]">
                Blood Bank Network
              </span>
            </div>
          </button>

          {/* Center Pill Navigation */}
          <nav
            aria-label="Public portal sections"
            className="hidden items-center gap-1 rounded-xl border border-[#A71940]/12 bg-[#F8EDEF]/75 p-1 dark:border-[#D98A9E]/15 dark:bg-[#280D19]/65 md:flex"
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
                      ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-xs'
                      : 'text-[#5C3244] hover:bg-white/80 hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:bg-[#401426]/80 dark:hover:text-[#F8EDEF]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#F8EDEF]' : 'text-[#7B5163] dark:text-[#D98A9E]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle compact />

            <button
              type="button"
              onClick={onRefresh}
              title="Refresh live stock data"
              className="inline-flex items-center justify-center rounded-xl border border-[#A71940]/20 bg-white/85 p-2 text-[#5C3244] transition duration-200 hover:-translate-y-0.5 hover:border-[#A71940]/45 hover:text-[#A71940] active:scale-95 dark:border-[#D98A9E]/20 dark:bg-[#401426]/70 dark:text-[#C9AAB5] dark:hover:border-[#E64B68]/45 dark:hover:text-[#F8EDEF]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#E64B68]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => jumpToLoginTab('customer')}
              className="hidden items-center gap-1.5 rounded-xl border border-[#A71940]/25 bg-[#A71940]/10 px-3.5 py-2 text-xs font-bold text-[#A71940] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A71940] hover:text-[#F8EDEF] hover:shadow-xs active:scale-[0.97] dark:border-[#D98A9E]/25 dark:bg-[#A71940]/25 dark:text-[#F8EDEF] dark:hover:bg-[#E64B68] sm:inline-flex"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{customerUser ? customerUser.name : 'Donor Sign In'}</span>
            </button>

            {isAdminAuthenticated ? (
              <button
                type="button"
                onClick={onGoToAdminDashboard}
                className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
              >
                <ShieldCheck className="h-4 w-4 text-[#F8EDEF]" />
                <span>Admin Console</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => jumpToLoginTab('admin')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#280D19] px-3.5 py-2 text-xs font-bold text-[#F8EDEF] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A71940] active:scale-[0.97] dark:border dark:border-[#D98A9E]/25 dark:bg-[#401426] dark:hover:bg-[#A71940]"
              >
                <Lock className="h-3.5 w-3.5 text-[#D98A9E]" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-[#A71940]/20 bg-white/85 p-2 text-[#280D19] transition hover:bg-[#F8EDEF] dark:border-[#D98A9E]/20 dark:bg-[#401426]/70 dark:text-[#F8EDEF] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="glass-card-strong animate-panel-fade mt-2 rounded-2xl p-3 md:hidden">
            <div className="grid grid-cols-2 gap-2">
              {PUBLIC_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-xs'
                        : 'bg-[#F8EDEF]/70 text-[#280D19] hover:bg-white dark:bg-[#280D19]/60 dark:text-[#F8EDEF] dark:hover:bg-[#401426]'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#F8EDEF]' : 'text-[#A71940] dark:text-[#D98A9E]'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => jumpToLoginTab('customer')}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#A71940]/25 bg-[#A71940]/10 px-3 py-2 text-xs font-bold text-[#A71940] dark:border-[#D98A9E]/25 dark:text-[#F8EDEF]"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{customerUser ? customerUser.name : 'Donor Sign In'}</span>
            </button>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1600px] flex-1 space-y-14 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        {/* 1. Donor-First Hero Section with 3D Anatomical Heart */}
        <section id="overview" className="scroll-mt-24">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & CTAs */}
            <div className="animate-slide-left space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#A71940]/25 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-[#A71940] shadow-2xs backdrop-blur-md dark:border-[#D98A9E]/25 dark:bg-[#401426]/75 dark:text-[#D98A9E]">
                <span className="relative flex h-2 w-2">
                  {networkHealthy && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      networkHealthy ? 'bg-emerald-500' : 'bg-[#E64B68]'
                    }`}
                  />
                </span>
                <span>
                  {networkHealthy
                    ? 'Community Blood Donation Network'
                    : 'Reconnecting to Network...'}
                </span>
              </div>

              <div className="space-y-4">
                <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-5xl sm:leading-[1.1]">
                  A Little Blood.{' '}
                  <span className="bg-gradient-to-r from-[#A71940] via-[#E64B68] to-[#D98A9E] bg-clip-text text-transparent">
                    A Lifetime of Hope.
                  </span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-[#5C3244] dark:text-[#C9AAB5] sm:text-lg">
                  Every donation brings someone closer to another tomorrow. Real-time blood bank coordination built for clinical trust, emergency readiness, and donor care.
                </p>
              </div>

              {/* Primary CTA: Become a Donor | Secondary CTA: Find Blood */}
              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => jumpToLoginTab('customer')}
                  className="btn-crimson group inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-bold"
                >
                  <HeartHandshake className="h-4 w-4 transition-transform group-hover:scale-110" />
                  <span>Become a Donor</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('availability')}
                  className="glass-card group inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-[#280D19] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E64B68]/45 hover:text-[#A71940] active:scale-[0.98] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
                >
                  <Droplets className="h-4 w-4 text-[#E64B68] transition-transform group-hover:scale-110" />
                  <span>Find Blood</span>
                </button>
              </div>

              {/* Compact Trust Strip */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#A71940]/15 pt-5 text-xs font-medium text-[#5C3244] dark:border-[#D98A9E]/15 dark:text-[#C9AAB5]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Safe, gentle &amp; screened process
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-[#E64B68]" />
                  All 8 blood groups tracked live
                </span>
              </div>
            </div>

            {/* Right 3D Anatomical Human Heart Visual */}
            <div className="animate-slide-right relative lg:col-span-6">
              <AnatomicalHeartVisual />
            </div>
          </div>

          {/* Human-Centered Supporting Message */}
          <div className="glass-card mt-6 rounded-3xl px-6 py-4 text-center sm:px-10">
            <p className="mx-auto max-w-3xl text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5] sm:text-base">
              Behind every blood donation is a story, a family, and a second chance. Your small act of kindness can make a world of difference.
            </p>
          </div>
        </section>

        {(apiError || (health && !health.ok)) && (
          <div className="animate-panel-fade flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E64B68]/35 bg-[#A71940]/10 px-5 py-4 text-xs text-[#A71940] dark:bg-[#A71940]/20 dark:text-[#F8EDEF]">
            <div>
              <strong>Live update issue:</strong> Unable to sync blood availability right now. Please try again.
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="btn-crimson rounded-xl px-3.5 py-1.5 text-xs font-bold"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* 2. Live Blood Group Availability */}
        <LiveBloodAvailabilitySection
          inventory={inventory}
          fetchedAt={overview?.fetchedAt}
          loading={loading}
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
          onRefresh={onRefresh}
          onViewCentersForGroup={(grp) => {
            setBankGroupFilter(grp);
            scrollToSection('centers');
          }}
          onRequestOrDonate={(grp) => jumpToLoginTab('customer', grp)}
        />

        {/* 3. Partner Blood Bank Centers (Lazy Loaded) */}
        <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-white/70" />}>
          <PartnerBloodBanksSection
            banks={banks}
            bankGroupFilter={bankGroupFilter}
            onChangeBankGroupFilter={setBankGroupFilter}
          />
        </Suspense>

        {/* 4. What Happens Behind the Scenes (Lazy Loaded) */}
        <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-white/70" />}>
          <BehindTheScenesSection />
        </Suspense>

        {/* 5. Impact Stats, Why Choose Us, Awareness & Closing CTA (Lazy Loaded) */}
        <Suspense fallback={<div className="h-48 animate-pulse rounded-3xl bg-white/70" />}>
          <PortalExtraSections
            summary={summary}
            onRegisterDonor={() => jumpToLoginTab('customer')}
            onFindBlood={() => scrollToSection('availability')}
          />
        </Suspense>

        {/* 6. Integrated Donor & Admin Portal Access */}
        <section
          id="portal-login"
          className="glass-card-strong scroll-mt-24 grid items-stretch gap-6 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="glass-card-subtle flex flex-col justify-between space-y-6 rounded-3xl p-6 lg:col-span-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A71940]/20 bg-[#A71940]/10 px-3 py-1 text-xs font-bold text-[#A71940] dark:border-[#D98A9E]/25 dark:bg-[#A71940]/25 dark:text-[#D98A9E]">
                <Activity className="h-3.5 w-3.5" />
                Portal Access
              </span>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF]">
                Sign In to HemoPulse
              </h2>
              <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
                Switch between <strong className="text-[#280D19] dark:text-[#F8EDEF]">Donor / Customer</strong> to personalize blood group tracking, or <strong className="text-[#280D19] dark:text-[#F8EDEF]">Admin Console</strong> to manage inventory, requests, and lab screenings.
              </p>
            </div>
            <HeartbeatMonitor mode={loginMode} />
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#A71940]/15 bg-[#F8EDEF]/75 p-1.5 dark:border-[#D98A9E]/15 dark:bg-[#280D19]/65">
              <button
                type="button"
                onClick={() => {
                  setLoginMode('customer');
                  setLoginError('');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all duration-200 active:scale-[0.98] ${
                  loginMode === 'customer'
                    ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-sm'
                    : 'text-[#5C3244] hover:bg-white/80 hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:bg-[#401426] dark:hover:text-[#F8EDEF]'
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
                    ? 'bg-[#280D19] text-[#F8EDEF] shadow-sm dark:bg-[#A71940]'
                    : 'text-[#5C3244] hover:bg-white/80 hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:bg-[#401426] dark:hover:text-[#F8EDEF]'
                }`}
              >
                <Lock className="h-4 w-4 text-[#D98A9E]" />
                <span>Admin Console</span>
              </button>
            </div>

            {loginMode === 'customer' ? (
              <div key="customer-tab" className="animate-panel-fade mt-5">
                {customerUser ? (
                  <div className="space-y-4 rounded-2xl border border-[#A71940]/20 bg-[#A71940]/8 p-5 dark:border-[#D98A9E]/25 dark:bg-[#280D19]/60">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A71940] to-[#E64B68] text-base font-extrabold text-[#F8EDEF] shadow-sm">
                        {customerUser.bloodGroup || 'All'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#280D19] dark:text-[#F8EDEF]">
                          Welcome, {customerUser.name}
                        </p>
                        <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
                          {customerUser.email} ·{' '}
                          <strong className="text-emerald-600 dark:text-emerald-400">
                            {customerUser.bloodGroup && customerUser.bloodGroup !== 'All' ? `${inventoryByGroup[customerUser.bloodGroup] ?? 0} units ready` : 'Portal account active'}
                          </strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGroup(customerUser.bloodGroup || 'All');
                          scrollToSection('availability');
                        }}
                        className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        <span>{customerUser.bloodGroup && customerUser.bloodGroup !== 'All' ? `Filter ${customerUser.bloodGroup} Stock` : 'View All Blood Stock'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={onCustomerLogout}
                        className="glass-card inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#280D19] transition hover:border-[#E64B68]/40 dark:text-[#F8EDEF]"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                  <form onSubmit={handleCustomerSubmit} className="hidden">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                          Donor &amp; Customer Sign In
                        </h3>
                        <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
                          Personalize your blood group availability view
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onGoToCustomerLogin}
                        className="text-xs font-bold text-[#A71940] hover:underline dark:text-[#E64B68]"
                      >
                        Full View →
                      </button>
                    </div>

                    {loginError && (
                      <div className="rounded-xl border border-[#E64B68]/35 bg-[#A71940]/10 px-3.5 py-2 text-xs font-medium text-[#A71940] dark:text-[#F8EDEF]">
                        {loginError}
                      </div>
                    )}

                    <div>
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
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
                                ? 'bg-gradient-to-br from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-xs scale-105'
                                : 'border border-[#A71940]/15 bg-[#F8EDEF]/70 text-[#280D19] hover:border-[#A71940]/45 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/70 dark:text-[#F8EDEF]'
                            }`}
                          >
                            {grp}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="home-cust-name" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">
                          Full Name
                        </label>
                        <input
                          id="home-cust-name"
                          type="text"
                          value={custName}
                          onChange={(e) => setCustName(e.target.value)}
                          placeholder="e.g. Aarav Mehta"
                          className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3 py-2 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                        />
                      </div>
                      <div>
                        <label htmlFor="home-cust-email" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">
                          Email or Mobile
                        </label>
                        <input
                          id="home-cust-email"
                          type="text"
                          required
                          value={custEmail}
                          onChange={(e) => setCustEmail(e.target.value)}
                          placeholder="donor@example.com"
                          className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3 py-2 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="home-cust-pass" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">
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
                          className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 py-2 pl-3 pr-10 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCustPassword((prev) => !prev)}
                          aria-label={showCustPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#7B5163] hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:text-[#E64B68]"
                        >
                          {showCustPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loginSubmitting}
                      className="btn-crimson group inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-60"
                    >
                      <HeartHandshake className="h-4 w-4 transition-transform group-hover:scale-110" />
                      <span>{loginSubmitting ? 'Signing In...' : 'Sign In as Donor / Customer'}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </form>
                  <div className="space-y-3 rounded-2xl border border-[#A71940]/15 bg-white/55 p-4 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/40">
                    <div>
                      <h3 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">Donor &amp; Customer Sign In</h3>
                      <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">Continue securely with your Google account.</p>
                    </div>
                    <button type="button" onClick={onGoToCustomerLogin} className="btn-crimson group inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold">
                      <span className="font-extrabold">G</span>
                      <span>Continue with Google</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                  </>
                )}
              </div>
            ) : (
              <div key="admin-tab" className="animate-panel-fade mt-5">
                {isAdminAuthenticated ? (
                  <div className="space-y-4 rounded-2xl border border-[#A71940]/20 bg-[#A71940]/8 p-5 dark:border-[#D98A9E]/25 dark:bg-[#280D19]/60">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A71940] to-[#E64B68] text-[#F8EDEF]">
                        <ShieldCheck className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#280D19] dark:text-[#F8EDEF]">Admin Session Active</p>
                        <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
                          You are signed in and ready to manage all 12 clinical tables.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onGoToAdminDashboard}
                      className="btn-crimson group inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
                    >
                      <span>Open Admin Dashboard</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleAdminSubmit} className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                          Administrator Sign In
                        </h3>
                        <p className="text-xs text-[#5C3244] dark:text-[#C9AAB5]">
                          {isSeedMode
                            ? 'Demo Mode: enter any username & 4+ char password'
                            : 'Manage inventory, hospital requests & lab screening'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onGoToAdminLogin}
                        className="text-xs font-bold text-[#A71940] hover:underline dark:text-[#E64B68]"
                      >
                        Full View →
                      </button>
                    </div>

                    {loginError && (
                      <div className="rounded-xl border border-[#E64B68]/35 bg-[#A71940]/10 px-3.5 py-2 text-xs font-medium text-[#A71940] dark:text-[#F8EDEF]">
                        {loginError}
                      </div>
                    )}

                    <div>
                      <label htmlFor="home-admin-user" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">
                        Admin Username
                      </label>
                      <input
                        id="home-admin-user"
                        type="text"
                        required
                        value={adminUsername}
                        onChange={(e) => setAdminUsername(e.target.value)}
                        placeholder="Enter admin username"
                        className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3 py-2 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                      />
                    </div>

                    <div>
                      <label htmlFor="home-admin-pass" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">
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
                          className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 py-2 pl-3 pr-10 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPassword((prev) => !prev)}
                          aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#7B5163] hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:text-[#E64B68]"
                        >
                          {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loginSubmitting}
                      className="btn-crimson group inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-60"
                    >
                      <Lock className="h-4 w-4 text-[#F8EDEF]" />
                      <span>{loginSubmitting ? 'Verifying...' : 'Sign In to Admin Console'}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Deep Burgundy Premium Footer */}
      <footer className="relative z-10 mt-10 border-t border-[#D98A9E]/15 bg-gradient-to-b from-[#401426]/95 to-[#280D19] text-[#F8EDEF] backdrop-blur-lg">
        <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <BloodPulseLogo size="md" variant="admin" />
                <div>
                  <span className="font-display block text-base font-extrabold text-[#F8EDEF]">HemoPulse</span>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#D98A9E]">
                    Blood Bank Network
                  </span>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#C9AAB5]">
                Connecting voluntary donors, partner blood bank centers, and hospital care teams with transparent inventory visibility.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#D98A9E]">
                Platform
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#C9AAB5]">
                {PUBLIC_NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className="transition hover:text-[#F8EDEF]"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#D98A9E]">
                Portals
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#C9AAB5]">
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToLoginTab('customer')}
                    className="transition hover:text-[#F8EDEF]"
                  >
                    Donor &amp; Customer Sign In
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToLoginTab('admin')}
                    className="transition hover:text-[#F8EDEF]"
                  >
                    Administrator Console
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#D98A9E]">
                Network Summary
              </h3>
              <p className="text-xs text-[#C9AAB5]">
                {summary.total_donors ?? 0} registered donors · {summary.total_banks ?? 0} partner blood banks
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('overview')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D98A9E]/25 bg-[#A71940]/25 px-3.5 py-2 text-xs font-semibold text-[#F8EDEF] transition hover:bg-[#A71940]/45"
              >
                Back to Top ↑
              </button>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#D98A9E]/15 pt-6 text-xs text-[#C9AAB5]">
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-4 w-4 text-[#E64B68]" />
              <span>HemoPulse Blood Bank Management System</span>
            </div>
            <span>Clinical inventory &amp; partner directory</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
