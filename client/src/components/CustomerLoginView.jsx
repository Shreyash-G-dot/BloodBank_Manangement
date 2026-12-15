import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Heart,
  HeartHandshake,
  Lock,
  Sparkles,
} from 'lucide-react';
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);
  const [accountMode, setAccountMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const customerLoginRef = useRef(onCustomerLogin);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const googleConfigured = Boolean(googleClientId && !googleClientId.startsWith('your-') && !googleClientId.startsWith('CHANGE_ME'));

  useEffect(() => { customerLoginRef.current = onCustomerLogin; }, [onCustomerLogin]);

  useEffect(() => {
    let cancelled = false;
    const mountButton = () => {
      if (cancelled || !window.google?.accounts?.id) return;
      if (!googleConfigured) return;
      const target = document.getElementById('google-signin-button');
      if (!target) return;
      const credentialCallback = async ({ credential }) => {
        if (!credential) { setError('Google did not return a sign-in credential. Please try again.'); return; }
        setError(''); setSubmitting(true);
        try { await customerLoginRef.current({ credential }); }
        catch (err) { setError(err.message || 'Google sign-in failed.'); }
        finally { setSubmitting(false); }
      };
      window.__bloodBankGoogleCredentialCallback = credentialCallback;
      if (window.__bloodBankGoogleClientId !== googleClientId) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => window.__bloodBankGoogleCredentialCallback?.(response),
          auto_select: false,
        });
        window.__bloodBankGoogleClientId = googleClientId;
      }
      window.google.accounts.id.renderButton(target, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', width: Math.min(360, target.clientWidth || 360) });
    };
    if (window.google?.accounts?.id) mountButton();
    else {
      let script = document.querySelector('script[data-google-identity]');
      if (!script) { script = document.createElement('script'); script.src='https://accounts.google.com/gsi/client'; script.async=true; script.defer=true; script.dataset.googleIdentity='true'; document.head.appendChild(script); }
      script.addEventListener('load', mountButton);
      script.addEventListener('error', () => setError('Could not load Google sign-in. Check your connection and retry.'));
      return () => { cancelled=true; script.removeEventListener('load',mountButton); };
    }
    return () => { cancelled=true; };
  }, [googleClientId, googleConfigured]);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % CUSTOMER_SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const currentSlide = CUSTOMER_SLIDES[slideIdx];

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onCustomerLogin({
        action: accountMode === 'register' ? 'register' : 'login',
        name: fullName.trim(),
        email: email.trim(),
        password,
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
                <span className="block text-xs font-extrabold text-white">All</span>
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

            <div className="mt-5 space-y-4">
              {error && (
                <div className="animate-panel-fade rounded-xl border border-[#E64B68]/35 bg-[#A71940]/12 px-3.5 py-2.5 text-xs font-medium text-[#A71940] dark:text-[#F8EDEF]">
                  {error}
                </div>
              )}

              <p className="text-center text-xs text-[#5C3244] dark:text-[#C9AAB5]">{submitting ? 'Signing in securely…' : 'Continue securely with your Google account'}</p>
              {googleConfigured ? (
                <div id="google-signin-button" aria-busy={submitting} className={`flex min-h-11 justify-center ${submitting ? 'pointer-events-none opacity-60' : ''}`} />
              ) : (
                <div className="space-y-2">
                  <button type="button" onClick={() => setError('Google sign-in is not configured yet. Add the same real client ID to server/.env and client/.env.')} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
                    <span className="font-bold text-blue-600">G</span>
                    Continue with Google
                  </button>
                  <p className="text-center text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">Google sign-in needs a client ID configured by the site owner.</p>
                </div>
              )}
            </div>

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
              <span className="h-px flex-1 bg-[#A71940]/15 dark:bg-[#D98A9E]/20" />
              Or use email
              <span className="h-px flex-1 bg-[#A71940]/15 dark:bg-[#D98A9E]/20" />
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-3">
              {accountMode === 'register' && (
                <div>
                  <label htmlFor="customer-full-name" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">Full name</label>
                  <input id="customer-full-name" autoComplete="name" required maxLength={255} value={fullName} onChange={(event) => setFullName(event.target.value)} className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#280D19] focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF]" />
                </div>
              )}
              <div>
                <label htmlFor="customer-account-email" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">Email</label>
                <input id="customer-account-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#280D19] focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF]" />
              </div>
              <div>
                <label htmlFor="customer-account-password" className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">Password</label>
                <input id="customer-account-password" type="password" autoComplete={accountMode === 'register' ? 'new-password' : 'current-password'} required minLength={accountMode === 'register' ? 12 : 1} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#280D19] focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/75 dark:text-[#F8EDEF]" />
                {accountMode === 'register' && <p className="mt-1 text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">Use at least 12 characters. Choose a password that is not common or based on your name/email.</p>}
              </div>
              <button type="submit" disabled={submitting} className="btn-crimson inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-60">
                {submitting ? 'Please wait…' : accountMode === 'register' ? 'Create donor portal account' : 'Sign in with email'}
              </button>
              <p className="text-center text-xs text-[#5C3244] dark:text-[#C9AAB5]">
                {accountMode === 'register' ? 'Already have an account?' : 'New to the donor portal?'}{' '}
                <button type="button" onClick={() => { setAccountMode(accountMode === 'register' ? 'login' : 'register'); setError(''); }} className="font-bold text-[#A71940] hover:underline dark:text-[#E64B68]">
                  {accountMode === 'register' ? 'Sign in' : 'Create an account'}
                </button>
              </p>
              <p className="text-center text-[10px] leading-relaxed text-[#7B5163] dark:text-[#C9AAB5]">Email/password accounts are separate from existing clinical donor records. Use Google or contact staff if you need help linking a clinical record.</p>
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
