import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import AmbientBackground from './AmbientBackground';
import { BloodPulseLogo, HeartbeatMonitor } from './LoginVisuals';

const ADMIN_SLIDES = [
  {
    src: '/images/admin-lab-photo.jpg',
    badge: 'Operations Hub',
    title: 'Clinical Laboratory & Inventory',
    caption: 'Real-time oversight across blood stock batches, hospital requests, and cold-chain vaults.',
  },
  {
    src: '/images/cold-chain-storage.svg',
    badge: 'Cold-Chain Telemetry',
    title: 'Precision Component Storage',
    caption: 'Monitor 2°C–6°C RBC vaults, -20°C cryo freezers, and expiry alerts in one console.',
  },
  {
    src: '/images/lab-screening.svg',
    badge: 'Safety Verification',
    title: 'Multi-Stage Screening Logs',
    caption: 'Track HIV, Hepatitis, and Malaria test clearances before hospital dispatch.',
  },
];

export default function AdminLoginView({
  onLogin,
  onBackToPublic,
  onGoToCustomerLogin,
  isSeedMode = false,
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % ADMIN_SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const currentSlide = ADMIN_SLIDES[slideIdx];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser) {
      setError('Admin username is required.');
      return;
    }
    if (!password) {
      setError('Admin password is required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onLogin(cleanUser, password);
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center px-4 py-8 sm:px-6">
      <AmbientBackground variant="public" />

      {/* Subtle crimson-slate atmospheric wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-slate-900/10 via-red-100/35 to-rose-50/50"
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        {/* Top Navigation Pills */}
        <div className="animate-slide-up mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToPublic}
            className="group inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50/60 hover:text-red-800 hover:shadow-md active:scale-[0.97]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-red-600 transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Back to Public Portal</span>
          </button>

          {onGoToCustomerLogin && (
            <button
              type="button"
              onClick={onGoToCustomerLogin}
              className="group inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/95 px-4 py-2 text-xs font-semibold text-rose-700 shadow-xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-600 hover:text-white hover:shadow-md hover:shadow-red-600/20 active:scale-[0.97]"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Donor / Customer Login</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          )}
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-2xl shadow-slate-950/15 backdrop-blur-md md:grid-cols-12">
          {/* Left Obsidian-Crimson Command Showcase + Live Heartbeat Telemetry */}
          <div className="animate-slide-left relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-red-950 to-slate-900 p-6 text-white sm:p-7 md:col-span-6">
            {/* Soft glowing crimson & slate orbs */}
            <div className="pointer-events-none absolute -top-24 -right-20 h-60 w-60 rounded-full bg-red-600/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-rose-700/20 blur-3xl" />

            {/* Top Brand Header inside Showcase */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BloodPulseLogo size="md" variant="admin" />
                <div>
                  <span className="block text-sm font-extrabold tracking-tight text-white">
                    HemoPulse Command
                  </span>
                  <span className="block text-[11px] font-medium text-red-300">
                    Administrator &amp; Lab Console
                  </span>
                </div>
              </div>

              <div className="animate-float-slow inline-flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-1.5 text-[11px] font-bold text-red-200 backdrop-blur-xs">
                <Database className="h-3.5 w-3.5 text-red-400" />
                <span>12 Tables</span>
              </div>
            </div>

            {/* Animated Operations Photo Carousel */}
            <div className="relative my-5 h-52 w-full overflow-hidden rounded-2xl border border-red-400/25 bg-slate-950/70 shadow-xl">
              {ADMIN_SLIDES.map((slide, idx) => (
                <img
                  key={slide.src}
                  src={slide.src}
                  alt={slide.title}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                    idx === slideIdx
                      ? 'animate-ken-burns opacity-100 scale-100'
                      : 'pointer-events-none opacity-0 scale-105'
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

              <div className="animate-float-reverse absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-red-600/95 px-3 py-1 text-[11px] font-bold text-white shadow-md backdrop-blur-xs">
                <Activity className="h-3.5 w-3.5" />
                {currentSlide.badge}
              </div>

              <div className="absolute top-3 right-3 flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + ADMIN_SLIDES.length) % ADMIN_SLIDES.length)
                  }
                  className="rounded-lg bg-slate-950/60 p-1.5 text-white/80 backdrop-blur-xs transition hover:bg-red-600 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % ADMIN_SLIDES.length)}
                  className="rounded-lg bg-slate-950/60 p-1.5 text-white/80 backdrop-blur-xs transition hover:bg-red-600 hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="absolute bottom-3 left-3.5 right-3.5">
                <p className="text-sm font-bold text-white">{currentSlide.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-200">
                  {currentSlide.caption}
                </p>
              </div>
            </div>

            {/* Slide Dots */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {ADMIN_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    aria-label={`View slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === slideIdx ? 'w-8 bg-red-400' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-red-200">
                {slideIdx + 1} / {ADMIN_SLIDES.length}
              </span>
            </div>

            {/* Live Heartbeat & Cold-Chain Telemetry GUI */}
            <HeartbeatMonitor mode="admin" />
          </div>

          {/* Right Admin Sign-In Form */}
          <div className="animate-slide-right flex flex-col justify-center p-7 sm:p-9 md:col-span-6">
            <div className="flex items-center gap-3.5">
              <BloodPulseLogo size="md" variant="admin" />
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-300">
                  <Lock className="h-3 w-3 text-red-400" /> Restricted Staff Portal
                </span>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                  Admin Sign In
                </h1>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200/80 bg-red-50/70 px-3.5 py-2.5 text-xs text-red-950">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>
                {isSeedMode ? (
                  <>
                    <strong>Seed Demo Mode is active.</strong> Enter any username and password (4+ characters) to explore the Admin Dashboard with sample data in browser memory.
                  </>
                ) : (
                  'Restricted area. Only authenticated administrators can view the dashboard and manage clinical records.'
                )}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="animate-panel-fade rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="animate-slide-up" style={{ animationDelay: '70ms' }}>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Admin Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '140ms' }}>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 via-red-900 to-red-700 px-4 py-3 text-sm font-bold text-white shadow-md shadow-red-950/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:via-red-600 hover:to-rose-600 hover:shadow-lg hover:shadow-red-600/30 active:scale-[0.98] disabled:opacity-60"
              >
                <Lock className="h-4 w-4 text-red-300 transition-transform duration-200 group-hover:scale-110 group-hover:text-white" />
                <span>{submitting ? 'Verifying...' : 'Sign In to Admin Dashboard'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </form>

            {/* Mobile compact Heartbeat preview removed since showcase is always visible */}

            {onGoToCustomerLogin && (
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>Not an administrator?</span>
                <button
                  type="button"
                  onClick={onGoToCustomerLogin}
                  className="font-semibold text-red-600 transition hover:text-red-700 hover:underline"
                >
                  Go to Customer Login →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
