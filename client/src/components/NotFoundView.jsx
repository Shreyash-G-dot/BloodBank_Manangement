import { ArrowLeft, Home } from 'lucide-react';
import { ThemeToggle } from '../context/ThemeContext';
import AmbientBackground from './AmbientBackground';
import { BloodPulseLogo } from './LoginVisuals';

export default function NotFoundView({ pathname, onGoHome, onGoBack }) {
  return (
    <div className="relative min-h-screen flex flex-col justify-center px-4 py-16 sm:px-6">
      <AmbientBackground variant="public" />
      <div className="glass-card-strong animate-page-enter relative z-10 mx-auto w-full max-w-lg rounded-3xl p-8 text-center sm:p-10">
        <div className="absolute top-4 right-4">
          <ThemeToggle compact />
        </div>

        <div className="mx-auto flex justify-center">
          <BloodPulseLogo size="lg" variant="customer" />
        </div>

        <p className="mt-5 inline-flex items-center rounded-full border border-[#E64B68]/30 bg-[#A71940]/12 px-3 py-1 text-xs font-bold tracking-wider text-[#A71940] dark:bg-[#E64B68]/20 dark:text-[#F8EDEF]">
          ERROR 404
        </p>

        <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-3xl">
          Page Not Found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
          We couldn&rsquo;t find the page{' '}
          {pathname ? (
            <code className="rounded bg-[#A71940]/10 px-1.5 py-0.5 text-xs text-[#A71940] dark:bg-[#401426] dark:text-[#D98A9E]">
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
            className="glass-card-subtle inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#280D19] transition hover:border-[#E64B68]/45 dark:text-[#F8EDEF]"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <Home className="h-4 w-4" />
            Return to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
