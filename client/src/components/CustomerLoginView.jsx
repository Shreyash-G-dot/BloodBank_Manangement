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
      <AmbientBackground variant="public" />

      {/* Subtle crimson atmospheric wash for blood-red login identity */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-rose-100/55 via-red-50/35 to-white/60"
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        {/* Top Navigation Pills */}
        <div className="animate-slide-up mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToPublic}
            className="group inline-flex items-center gap-2 rounded-xl border border-rose-200/90 bg-white/95 px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50/60 hover:text-red-800 hover:shadow-md active:scale-[0.97]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-red-600 transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Back to Public Portal</span>
          </button>

          <button
            type="button"
            onClick={onGoToAdminLogin}
            className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-md hover:shadow-red-600/20 active:scale-[0.97]"
          >
            <Lock className="h-3.5 w-3.5 text-rose-400 group-hover:text-white" />
            <span>Switch to Admin Login</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-rose-200/90 bg-white/95 shadow-2xl shadow-red-950/10 backdrop-blur-md md:grid-cols-12">
          {/* Left Blood-Red Showcase + Live Heartbeat GUI */}
          <div className="animate-slide-left relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-red-950 via-rose-950 to-slate-950 p-6 text-white sm:p-7 md:col-span-6">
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
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-700 ring-1 ring-red-200">
                  <Sparkles className="h-3 w-3 text-red-600" />
                  Donor &amp; Customer Portal
                </span>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                  Customer Sign In
                </h1>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Sign in as a blood donor or patient family member to personalize blood group availability alerts and view nearby centers.
            </p>

            {/* Interactive Blood Group Quick-Select Pills */}
            <div className="mt-4">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
                          ? 'bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-sm shadow-red-600/30 scale-105'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700'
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
                <div className="animate-panel-fade rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="animate-slide-up" style={{ animationDelay: '60ms' }}>
                <label
                  htmlFor="customer-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '120ms' }}>
                <label
                  htmlFor="customer-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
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
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 hover:border-red-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '180ms' }}>
                <label
                  htmlFor="customer-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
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
                className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-red-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/35 active:scale-[0.98] disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                <span>{submitting ? 'Signing In...' : 'Enter Donor Portal'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </form>

            {/* Mobile compact Heartbeat preview removed since showcase is always visible */}

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-medium text-red-700">
                <Droplets className="h-3.5 w-3.5 fill-red-500 text-red-600" />
                Blood-Red Donor Session
              </span>
              <button
                type="button"
                onClick={onGoToAdminLogin}
                className="inline-flex items-center gap-1 font-semibold text-slate-700 transition hover:text-red-700 hover:underline"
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
