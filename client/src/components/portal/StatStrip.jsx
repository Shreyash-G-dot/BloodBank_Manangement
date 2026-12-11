import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Building2, CheckCircle2, Droplets, Hospital, Users } from 'lucide-react';
import { useInViewOnce } from './useScrollReveal';

function DelayedCounter({ target, active, delayMs = 0, reducedMotion, duration = 700 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    const to = Math.max(0, Math.round(Number(target) || 0));
    if (reducedMotion) {
      setValue(to);
      return undefined;
    }

    let rafId = 0;
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(to * eased));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, active, delayMs, reducedMotion, duration]);

  return <>{value}</>;
}

// 4-beat ECG path across 0..1000 viewBox (one beat centered in each of the 4 columns: 125, 375, 625, 875)
const ECG_PATH =
  'M 0 38 H 88 L 100 32 L 109 42 L 119 10 L 128 58 L 137 28 L 146 38 ' +
  'H 338 L 350 32 L 359 42 L 369 10 L 378 58 L 387 28 L 396 38 ' +
  'H 588 L 600 32 L 609 42 L 619 10 L 628 58 L 637 28 L 646 38 ' +
  'H 838 L 850 32 L 859 42 L 869 10 L 878 58 L 887 28 L 896 38 H 1000';

export default function StatStrip({ summary = {} }) {
  const [stripRef, inView] = useInViewOnce({ threshold: 0.18 });
  const reducedMotion = useReducedMotion();
  const hasFulfilled = typeof summary.fulfilled_requests === 'number';

  const items = [
    {
      icon: Users,
      value: summary.total_donors ?? 0,
      label: 'Registered Donors',
      sublabel: 'Voluntary donors in network',
      delayMs: 180,
    },
    {
      icon: Building2,
      value: summary.total_banks ?? 0,
      label: 'Partner Blood Banks',
      sublabel: 'Connected regional facilities',
      delayMs: 520,
    },
    {
      icon: hasFulfilled ? CheckCircle2 : Hospital,
      value: hasFulfilled ? summary.fulfilled_requests : (summary.total_hospitals ?? 0),
      label: hasFulfilled ? 'Requests Fulfilled' : 'Partner Hospitals',
      sublabel: hasFulfilled ? 'Completed blood requests' : 'Connected care institutions',
      delayMs: 880,
    },
    {
      icon: Droplets,
      value: 8,
      label: 'Blood Groups Supported',
      sublabel: 'Full ABO & RhD tracking',
      delayMs: 1220,
    },
  ];

  return (
    <motion.div
      ref={stripRef}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: 'linear-gradient(165deg, #3A1020 0%, #2A0A17 100%)',
        border: '1px solid rgba(255, 200, 210, 0.12)',
      }}
      className="relative overflow-hidden rounded-[20px] shadow-[0_14px_34px_-12px_rgba(10,2,6,0.65)]"
    >
      {/* Top Bar: Single LIVE RECORD indicator at top-right */}
      <div className="relative z-10 flex items-center justify-end border-b border-[rgba(255,200,210,0.08)] px-6 py-3">
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#D98A9E]">
          <span className="relative flex h-2 w-2">
            {!reducedMotion && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          LIVE RECORD
        </span>
      </div>

      {/* Thin Crimson Heartbeat (ECG) Line Across Upper Band (Desktop Only so it stays clear of text) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 hidden h-16 lg:block"
      >
        <svg
          viewBox="0 0 1000 68"
          fill="none"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          {/* Base faint ECG draw on scroll-in (1.5s) */}
          <motion.path
            d={ECG_PATH}
            stroke="#C8294A"
            strokeOpacity="0.32"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reducedMotion ? 1 : 0 }}
            animate={inView ? { pathLength: 1 } : { pathLength: reducedMotion ? 1 : 0 }}
            transition={{ duration: reducedMotion ? 0 : 1.5, ease: 'easeInOut' }}
          />

          {/* Travelling light pulse along the ECG line every 4s after initial draw */}
          {inView && !reducedMotion && (
            <motion.path
              d={ECG_PATH}
              stroke="#F8EDEF"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="65 1300"
              initial={{ strokeDashoffset: 1365, opacity: 0 }}
              animate={{
                strokeDashoffset: [1365, 0],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 2.2,
                delay: 1.7,
                repeat: Infinity,
                repeatDelay: 1.8,
                ease: 'linear',
              }}
            />
          )}
        </svg>
      </div>

      {/* 4-Column Stat Strip */}
      <div className="relative z-10 grid grid-cols-1 divide-y divide-[rgba(255,200,210,0.12)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {items.map((item, idx) => {
          const Icon = item.icon;
          const tabletBorder =
            idx < 2 ? 'sm:border-b sm:border-[rgba(255,200,210,0.12)] lg:border-b-0' : '';
          const tabletRight =
            idx % 2 === 0 ? 'sm:border-r sm:border-[rgba(255,200,210,0.12)] lg:border-r-0' : '';

          return (
            <div
              key={item.label}
              className={`relative px-6 py-7 sm:py-8 ${tabletBorder} ${tabletRight}`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(255,200,210,0.16)] bg-[#240813]/80 text-[#D98A9E]">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
              </div>

              <p className="font-display mt-7 text-4xl font-extrabold tabular-nums tracking-tight text-[#F8EDEF] sm:text-[42px] sm:leading-none">
                <DelayedCounter
                  target={item.value}
                  active={inView}
                  delayMs={item.delayMs}
                  reducedMotion={reducedMotion}
                />
              </p>

              <p className="mt-2.5 text-sm font-bold text-[#F8EDEF]">{item.label}</p>
              <p className="mt-0.5 text-xs text-[#C9AAB5]">{item.sublabel}</p>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
