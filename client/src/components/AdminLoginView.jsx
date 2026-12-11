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
import { ThemeToggle } from '../context/ThemeContext';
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
      <AmbientBackground variant="login" />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        {/* Top Navigation Pills */}
        <div className="animate-slide-up mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToPublic}
            className="glass-card group inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[#280D19] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E64B68]/45 hover:text-[#A71940] active:scale-[0.97] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#E64B68] transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Back to Public Portal</span>
          </button>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            {onGoToCustomerLogin && (
              <button
                type="button"
                onClick={onGoToCustomerLogin}
                className="btn-crimson group inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Donor / Customer Login</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            )}
          </div>
        </div>

        <div className="glass-card-strong grid overflow-hidden rounded-3xl md:grid-cols-12">
          {/* Left Deep Burgundy Command Showcase + Live Heartbeat Telemetry */}
          <div className="animate-slide-left relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#280D19] via-[#401426] to-[#280D19] p-6 text-[#F8EDEF] sm:p-7 md:col-span-6">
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
                <span className="inline-flex items-center gap-1 rounded-full bg-[#401426] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D98A9E]">
                  <Lock className="h-3 w-3 text-[#E64B68]" /> Restricted Staff Portal
                </span>
                <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF]">
                  Admin Sign In
                </h1>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#A71940]/25 bg-[#A71940]/10 px-3.5 py-2.5 text-xs text-[#280D19] dark:border-[#D98A9E]/25 dark:bg-[#A71940]/20 dark:text-[#F8EDEF]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E64B68]" />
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
                <div className="animate-panel-fade rounded-xl border border-[#E64B68]/35 bg-[#A71940]/12 px-3.5 py-2.5 text-xs font-medium text-[#A71940] dark:text-[#F8EDEF]">
                  {error}
                </div>
              )}

              <div className="animate-slide-up" style={{ animationDelay: '70ms' }}>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]"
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
                  className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition-all duration-200 focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                />
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '140ms' }}>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]"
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
                    className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 py-2.5 pl-3.5 pr-10 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition-all duration-200 focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#7B5163] transition hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:text-[#E64B68]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-crimson group inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-60"
              >
                <Lock className="h-4 w-4 text-[#F8EDEF]" />
                <span>{submitting ? 'Verifying...' : 'Sign In to Admin Dashboard'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </form>

            {onGoToCustomerLogin && (
              <div className="mt-6 flex items-center justify-between border-t border-[#A71940]/15 pt-4 text-xs text-[#5C3244] dark:border-[#D98A9E]/15 dark:text-[#C9AAB5]">
                <span>Not an administrator?</span>
                <button
                  type="button"
                  onClick={onGoToCustomerLogin}
                  className="font-semibold text-[#A71940] transition hover:underline dark:text-[#E64B68]"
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
