import { ArrowLeft, Droplets, Home } from 'lucide-react';
import AmbientBackground from './AmbientBackground';

export default function NotFoundView({ pathname, onGoHome, onGoBack }) {
  return (
    <div className="relative min-h-screen flex flex-col justify-center px-4 py-16 sm:px-6">
      <AmbientBackground variant="public" />
      <div className="animate-page-enter relative z-10 mx-auto w-full max-w-lg rounded-2xl border border-slate-200/90 bg-white/95 p-8 text-center shadow-sm backdrop-blur-xs sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xs">
          <Droplets className="h-6 w-6" />
        </div>

        <p className="mt-5 inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold tracking-wider text-rose-700 ring-1 ring-inset ring-rose-200">
          ERROR 404
        </p>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Page Not Found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          We couldn&rsquo;t find the page{' '}
          {pathname ? (
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
              {pathname}
            </code>
          ) : (
            'you requested'
          )}
          . It may have been moved or the URL may be incorrect.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
          >
            <Home className="h-4 w-4" />
            Return to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
