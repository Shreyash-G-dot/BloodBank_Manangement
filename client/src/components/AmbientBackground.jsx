import { useEffect, useRef } from 'react';

export default function AmbientBackground({ variant = 'public' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    let rafId = 0;
    const onPointerMove = (e) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        el.style.setProperty('--mx', `${e.clientX}px`);
        el.style.setProperty('--my', `${e.clientY}px`);
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isPublic = variant === 'public';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{ '--mx': '50%', '--my': '28%' }}
    >
      {/* Base soft clinical atmospheric gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-100/80 via-teal-50/45 to-sky-50/60" />

      {/* Subtle clinical dot-matrix texture */}
      <div
        className="absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage: 'radial-gradient(rgba(13, 148, 136, 0.22) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Interactive soft cursor spotlight */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isPublic
            ? 'radial-gradient(620px circle at var(--mx) var(--my), rgba(13, 148, 136, 0.085), rgba(225, 29, 72, 0.03) 42%, transparent 72%)'
            : 'radial-gradient(560px circle at var(--mx) var(--my), rgba(13, 148, 136, 0.07), rgba(2, 132, 199, 0.03) 45%, transparent 70%)',
        }}
      />

      {/* Soft ambient color orbs in corners */}
      <div className="animate-float-slow absolute -top-28 -right-24 h-[420px] w-[420px] rounded-full bg-teal-200/30 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-[380px] w-[380px] rounded-full bg-sky-200/30 blur-3xl" />
      {isPublic && (
        <div className="absolute top-1/2 -right-28 h-[320px] w-[320px] -translate-y-1/2 rounded-full bg-rose-200/20 blur-3xl" />
      )}

      {/* Subtle HemoPulse Blood Drop & ECG Watermark (Top Right) */}
      <svg
        viewBox="0 0 280 280"
        fill="none"
        className={`absolute -right-10 top-14 h-72 w-72 ${
          isPublic ? 'opacity-[0.07]' : 'opacity-[0.045]'
        }`}
      >
        <circle cx="140" cy="140" r="118" stroke="#0D9488" strokeWidth="2" strokeDasharray="8 8" />
        <circle cx="140" cy="140" r="88" stroke="#0284C7" strokeWidth="1.5" />
        <path
          d="M140 72C140 72 184 118 184 148C184 172.3 164.3 192 140 192C115.7 192 96 172.3 96 148C96 118 140 72 140 72Z"
          fill="#0D9488"
        />
        <path
          d="M106 148H126L134 134L142 162L150 138L156 148H174"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Subtle Medical Cross & Network Crest (Bottom Left) */}
      <svg
        viewBox="0 0 240 240"
        fill="none"
        className={`absolute -left-8 bottom-8 h-64 w-64 ${
          isPublic ? 'opacity-[0.065]' : 'opacity-[0.045]'
        }`}
      >
        <rect x="40" y="40" width="160" height="160" rx="44" stroke="#0D9488" strokeWidth="2" />
        <path
          d="M120 78V162M78 120H162"
          stroke="#E11D48"
          strokeWidth="16"
          strokeLinecap="round"
        />
      </svg>

      {/* Faint Vector Illustration Backdrop Accent (Public & Login) */}
      {isPublic && (
        <img
          src="/images/blood-compatibility.svg"
          alt=""
          className="absolute bottom-24 right-6 hidden w-80 rounded-3xl opacity-[0.065] blur-[0.5px] xl:block"
          style={{
            maskImage: 'radial-gradient(circle at center, black 40%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 80%)',
          }}
        />
      )}
    </div>
  );
}
