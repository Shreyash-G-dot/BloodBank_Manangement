import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Eye,
  EyeOff,
  Heart,
  HeartHandshake,
  Lock,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { BLOOD_GROUPS } from '../config/entities';
import { ThemeToggle } from '../context/ThemeContext';
import AmbientBackground from './AmbientBackground';
import { BloodPulseLogo, HeartbeatMonitor } from './LoginVisuals';

const CUSTOMER_SLIDES = [
  {
    src: '/images/donor-care-photo.jpg',
    badge: 'Donor Care Lounge',
    title: 'Comfortable Donation Centers',
    caption: 'Calm clinical suites, sterile single-use kits, and ~30-minute guided visits.',
  },
  {
    src: '/images/donation-drive.svg',
    badge: 'Life-Saving Impact',
    title: '1 Donation Saves Up to 3 Lives',
    caption: 'Track your blood group demand, upcoming donation drives, and regional centers.',
  },
  {
    src: '/images/donor-readiness.svg',
    badge: 'Donor Wellness',
    title: 'Guided Eligibility & Safety',
    caption: 'Verify readiness in seconds and connect directly with verified blood banks.',
  },
];

export default function CustomerLoginView({
  onCustomerLogin,
  onBackToPublic,
  onGoToAdminLogin,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % CUSTOMER_SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const currentSlide = CUSTOMER_SLIDES[slideIdx];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Email or phone number is required.');
      return;
    }
    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onCustomerLogin({
        name: name.trim() || cleanEmail.split('@')[0] || 'Donor Member',
        email: cleanEmail,
        bloodGroup,
      });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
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
            <button
              type="button"
              onClick={onGoToAdminLogin}
              className="btn-crimson group inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Lock className="h-3.5 w-3.5 text-[#F8EDEF]" />
              <span>Switch to Admin Login</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        <div className="glass-card-strong grid overflow-hidden rounded-3xl md:grid-cols-12">
          {/* Left Deep Burgundy Showcase + Live Heartbeat GUI */}
          <div className="animate-slide-left relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#280D19] via-[#401426] to-[#280D19] p-6 text-[#F8EDEF] sm:p-7 md:col-span-6">
            {/* Soft glowing red orbs */}
            <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-red-600/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-60 w-60 rounded-full bg-rose-500/20 blur-3xl" />

            {/* Top Brand Header inside Showcase */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BloodPulseLogo size="md" variant="customer" />
                <div>
                  <span className="block text-sm font-extrabold tracking-tight text-white">
                    HemoPulse Donor Care
                  </span>
                  <span className="block text-[11px] font-medium text-rose-300">
                    Every Drop Beats With Hope
                  </span>
                </div>
              </div>

              {/* Floating Blood Group Pill */}
              <div className="animate-float-slow rounded-xl border border-red-400/35 bg-red-500/20 px-3 py-1.5 text-center backdrop-blur-xs">
                <span className="block text-xs font-extrabold text-white">{bloodGroup}</span>
                <span className="block text-[9px] font-semibold uppercase tracking-wider text-rose-200">
                  Selected
                </span>
              </div>
            </div>

            {/* Animated Photo Carousel */}
            <div className="relative my-5 h-52 w-full overflow-hidden rounded-2xl border border-red-400/25 bg-slate-950/60 shadow-xl">
              {CUSTOMER_SLIDES.map((slide, idx) => (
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
              <div className="absolute inset-0 bg-gradient-to-t from-red-950/90 via-slate-950/25 to-transparent" />

              <div className="animate-float-reverse absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-red-600/95 px-3 py-1 text-[11px] font-bold text-white shadow-md backdrop-blur-xs">
                <Heart className="animate-heartbeat h-3 w-3 fill-white" />
                {currentSlide.badge}
              </div>

              {/* Carousel Prev/Next Controls */}
              <div className="absolute top-3 right-3 flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + CUSTOMER_SLIDES.length) % CUSTOMER_SLIDES.length)
                  }
                  className="rounded-lg bg-slate-950/60 p-1.5 text-white/80 backdrop-blur-xs transition hover:bg-red-600 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % CUSTOMER_SLIDES.length)}
                  className="rounded-lg bg-slate-950/60 p-1.5 text-white/80 backdrop-blur-xs transition hover:bg-red-600 hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="absolute bottom-3 left-3.5 right-3.5">
                <p className="text-sm font-bold text-white">{currentSlide.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-rose-100/90">
                  {currentSlide.caption}
                </p>
              </div>
            </div>

            {/* Slide Dots */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {CUSTOMER_SLIDES.map((s, idx) => (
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
              <span className="text-[11px] font-semibold text-rose-200">
                {slideIdx + 1} / {CUSTOMER_SLIDES.length}
              </span>
            </div>

            {/* Live Heartbeat & ECG GUI */}
            <HeartbeatMonitor mode="customer" />
          </div>

          {/* Right Customer Sign-In Form */}
          <div className="animate-slide-right flex flex-col justify-center p-7 sm:p-9 md:col-span-6">
            <div className="flex items-center gap-3.5">
              <BloodPulseLogo size="md" variant="customer" />
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#A71940]/20 bg-[#A71940]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A71940] dark:border-[#D98A9E]/25 dark:bg-[#A71940]/25 dark:text-[#D98A9E]">
                  <Sparkles className="h-3 w-3 text-[#E64B68]" />
                  Donor &amp; Customer Portal
                </span>
                <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF]">
                  Customer Sign In
                </h1>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
              Sign in as a blood donor or patient family member to personalize blood group availability alerts and view nearby centers.
            </p>

            {/* Interactive Blood Group Quick-Select Pills */}
            <div className="mt-4">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
                Select Your Blood Group
              </span>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {BLOOD_GROUPS.map((grp) => {
                  const active = bloodGroup === grp;
                  return (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setBloodGroup(grp)}
                      className={`rounded-xl py-1.5 text-xs font-extrabold transition-all duration-200 active:scale-95 ${
                        active
                          ? 'bg-gradient-to-br from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-sm scale-105'
                          : 'border border-[#A71940]/15 bg-[#F8EDEF]/70 text-[#280D19] hover:border-[#A71940]/45 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/70 dark:text-[#F8EDEF]'
                      }`}
                    >
                      {grp}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="animate-panel-fade rounded-xl border border-[#E64B68]/35 bg-[#A71940]/12 px-3.5 py-2.5 text-xs font-medium text-[#A71940] dark:text-[#F8EDEF]">
                  {error}
                </div>
              )}

              <div className="animate-slide-up" style={{ animationDelay: '60ms' }}>
                <label
                  htmlFor="customer-name"
                  className="mb-1.5 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]"
                >
                  Full Name
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition-all duration-200 focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                />
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '120ms' }}>
                <label
                  htmlFor="customer-email"
                  className="mb-1.5 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]"
                >
                  Email or Mobile Number
                </label>
                <input
                  id="customer-email"
                  type="text"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="donor@example.com"
                  className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#280D19] placeholder:text-[#7B5163]/60 transition-all duration-200 focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/60 dark:focus:border-[#E64B68]"
                />
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '180ms' }}>
                <label
                  htmlFor="customer-password"
                  className="mb-1.5 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="customer-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
                className="btn-crimson group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                <span>{submitting ? 'Signing In...' : 'Enter Donor Portal'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-[#A71940]/15 pt-4 text-xs text-[#5C3244] dark:border-[#D98A9E]/15 dark:text-[#C9AAB5]">
              <span className="flex items-center gap-1.5 font-medium text-[#A71940] dark:text-[#D98A9E]">
                <Droplets className="h-3.5 w-3.5 fill-[#E64B68] text-[#E64B68]" />
                Crimson Donor Session
              </span>
              <button
                type="button"
                onClick={onGoToAdminLogin}
                className="inline-flex items-center gap-1 font-semibold text-[#280D19] transition hover:text-[#A71940] hover:underline dark:text-[#F8EDEF] dark:hover:text-[#E64B68]"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                Staff / Admin Login →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
