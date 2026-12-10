import { useState } from 'react';
import { ArrowLeft, Droplets, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';

export default function AdminLoginView({ onLogin, onBackToPublic, isSeedMode = false }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-slate-100 flex flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <button
          type="button"
          onClick={onBackToPublic}
          className="mb-5 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Blood Portal
        </button>

        <div className="grid overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm md:grid-cols-12">
          <div className="hidden flex-col justify-between border-r border-slate-100 bg-gradient-to-br from-teal-50/70 via-white to-sky-50/60 p-7 md:col-span-6 md:flex">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100/80 px-2.5 py-1 text-[11px] font-semibold text-teal-800">
                <Droplets className="h-3.5 w-3.5 text-teal-700" />
                HemoPulse Operations
              </span>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Centralized Blood Bank Management
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Manage blood inventory batches, donor records, hospital requests, lab screening results, and dispatch transactions in one secure console.
              </p>
            </div>
            <div className="my-5 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs">
              <img
                src="/images/hero-blood-bank.svg"
                alt="HemoPulse blood bank operations illustration"
                className="h-auto w-full object-cover"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              12-table clinical schema · Real-time inventory & expiry tracking
            </p>
          </div>

          <div className="p-7 sm:p-8 md:col-span-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
              <Droplets className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Admin Sign In</h1>
              <p className="text-xs text-slate-500">
                HemoPulse Operations & Database Console
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-teal-100 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>
              {isSeedMode ? (
                <>
                  <strong>Seed Demo Mode is active.</strong> Enter any username and password (4+ characters) to explore the Admin Dashboard with sample data in browser memory.
                </>
              ) : (
                'Restricted area. Only authenticated administrators can view the dashboard and manage records.'
              )}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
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
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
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
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Verifying...' : 'Sign In to Admin Dashboard'}
            </button>
          </form>
          </div>
        </div>
      </div>
    </div>
  );
}
