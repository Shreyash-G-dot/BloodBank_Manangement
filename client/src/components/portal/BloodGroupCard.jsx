import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Editable target stock (in units) per blood group
export const BLOOD_GROUP_TARGETS = {
  'A+': 50,
  'A-': 30,
  'B+': 45,
  'B-': 30,
  'AB+': 35,
  'AB-': 25,
  'O+': 55,
  'O-': 35,
};

function getBagStatus(units) {
  if (units <= 0) {
    return {
      label: 'Unavailable',
      isLowStock: false,
      tagCls: 'border-white/15 bg-[#240914]/90 text-[#C9AAB5]',
      dotCls: 'bg-[#C9AAB5]',
    };
  }
  if (units <= 10) {
    return {
      label: 'Critical',
      isLowStock: true,
      tagCls: 'border-amber-500/40 bg-amber-950/85 text-amber-200',
      dotCls: 'bg-amber-400',
    };
  }
  if (units < 18) {
    return {
      label: 'Low Stock',
      isLowStock: true,
      tagCls: 'border-amber-500/40 bg-amber-950/85 text-amber-200',
      dotCls: 'bg-amber-400',
    };
  }
  return {
    label: 'Available',
    isLowStock: false,
    tagCls: 'border-emerald-500/35 bg-emerald-950/80 text-emerald-300',
    dotCls: 'bg-emerald-400',
  };
}

function useSmoothCount(target, active, reducedMotion, duration = 1100) {
  const [displayValue, setDisplayValue] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    if (!active) return undefined;

    const to = Math.max(0, Math.round(Number(target) || 0));
    if (reducedMotion) {
      currentRef.current = to;
      setDisplayValue(to);
      return undefined;
    }

    const from = currentRef.current;
    if (from === to) {
      setDisplayValue(to);
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(from + (to - from) * eased);
      currentRef.current = next;
      setDisplayValue(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, active, reducedMotion, duration]);

  return displayValue;
}

export default function BloodGroupCard({
  item,
  index = 0,
  inView = true,
  updatedLabel,
  onClick,
}) {
  const reducedMotion = useReducedMotion();
  const units = Number(item.total_units || 0);
  const target = BLOOD_GROUP_TARGETS[item.blood_group] ?? 40;
  const targetPct = Math.min(100, Math.max(0, Math.round((units / target) * 100)));
  const fillPct = inView ? targetPct : 0;

  const animatedUnits = useSmoothCount(units, inView, reducedMotion, 1200);
  const status = getBagStatus(units);

  const centerText =
    item.bank_count !== null && item.bank_count !== undefined
      ? `${item.bank_count} ${item.bank_count === 1 ? 'center' : 'centers'}`
      : 'Network total';

  return (
    <motion.button
      type="button"
      layout={!reducedMotion}
      onClick={onClick}
      initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      animate={
        inView
          ? { opacity: 1, y: 0 }
          : reducedMotion
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: 20 }
      }
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      whileHover={reducedMotion ? undefined : { y: -4, rotate: -0.6 }}
      transition={{
        opacity: { duration: 0.42, delay: inView ? index * 0.06 : 0 },
        y: { duration: 0.42, delay: inView ? index * 0.06 : 0, ease: [0.22, 1, 0.36, 1] },
        layout: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
      }}
      style={{
        background: 'linear-gradient(165deg, #3A1020 0%, #2A0A17 100%)',
        border: status.isLowStock ? undefined : '1px solid rgba(255, 200, 210, 0.12)',
      }}
      className={`blood-bag-card group relative flex min-h-[228px] w-full flex-col justify-between overflow-hidden rounded-[20px] p-5 pt-6 text-left shadow-[0_14px_32px_-12px_rgba(10,2,6,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E64B68] focus-visible:ring-offset-2 focus-visible:ring-offset-[#280D19] ${
        status.isLowStock
          ? 'animate-amber-pulse border border-amber-500/35'
          : 'hover:border-[rgba(255,200,210,0.28)]'
      }`}
    >
      {/* Blood Bag Top-Center Hanging Slot Notch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-1/2 z-20 -translate-x-1/2"
      >
        <div
          className="h-2.5 w-11 rounded-full border border-[rgba(255,200,210,0.16)] bg-[#1A050D] shadow-[inset_0_1px_3px_rgba(0,0,0,0.85)]"
        />
      </div>

      {/* Liquid Fill Rising From Bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden"
        style={{
          height: `${fillPct}%`,
          transition: reducedMotion
            ? 'none'
            : 'height 1200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Back Wave (#9F1239) */}
        <svg
          viewBox="0 0 400 28"
          preserveAspectRatio="none"
          className="blood-wave-b absolute -top-4 left-0 h-5 w-[200%]"
        >
          <path
            d="M0 14 Q 50 2 100 14 T 200 14 T 300 14 T 400 14 L 400 28 L 0 28 Z"
            fill="#9F1239"
            fillOpacity="0.38"
          />
        </svg>

        {/* Front Wave (#C8294A) */}
        <svg
          viewBox="0 0 400 28"
          preserveAspectRatio="none"
          className="blood-wave-a absolute -top-3 left-0 h-5 w-[200%]"
        >
          <path
            d="M0 14 Q 50 24 100 14 T 200 14 T 300 14 T 400 14 L 400 28 L 0 28 Z"
            fill="#C8294A"
            fillOpacity="0.28"
          />
        </svg>

        {/* Liquid Body */}
        <div
          className="h-full w-full"
          style={{
            background:
              'linear-gradient(180deg, rgba(200, 41, 74, 0.32) 0%, rgba(159, 18, 57, 0.44) 100%)',
          }}
        />
      </div>

      {/* Right-Edge Measuring Marks (25%, 50%, 75%) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-2.5 z-10 w-6"
      >
        {[75, 50, 25].map((mark) => (
          <div
            key={mark}
            style={{ bottom: `${mark}%` }}
            className="absolute right-0 flex items-center gap-1"
          >
            <span className="text-[9px] font-medium tabular-nums text-[rgba(255,200,210,0.3)]">
              {mark}
            </span>
            <span className="h-[1px] w-2 bg-[rgba(255,200,210,0.24)]" />
          </div>
        ))}
      </div>

      {/* Top Row: Blood Group + Center Count (Left) & Tilted Printed Tag (Right) */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div>
          <span className="font-display block text-3xl font-extrabold leading-none tracking-tight text-[#F8EDEF]">
            {item.blood_group}
          </span>
          <span className="mt-1.5 block text-xs font-medium text-[#C9AAB5]">
            {centerText}
          </span>
        </div>

        <span
          className={`inline-flex -rotate-2 items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-bold tracking-wide shadow-sm ${status.tagCls}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotCls}`} />
          {status.label}
        </span>
      </div>

      {/* Lower Row: Large Unit Count + Hover "View details ->" */}
      <div className="relative z-10 mt-7 flex items-baseline justify-between gap-2 pr-4">
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-4xl font-extrabold tabular-nums tracking-tight text-[#F8EDEF]">
            {animatedUnits}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#C9AAB5]">
            units
          </span>
        </div>

        <span className="inline-flex translate-x-2 items-center gap-1 text-xs font-semibold text-[#F8EDEF] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
          View details →
        </span>
      </div>

      {/* Footer: Updated Time & % of Target */}
      <div className="relative z-10 mt-4 flex items-center justify-between border-t border-[rgba(255,200,210,0.1)] pt-2.5 text-[11px] text-[#C9AAB5]">
        <span>Updated {updatedLabel}</span>
        <span className="font-semibold tabular-nums">{targetPct}% of target</span>
      </div>
    </motion.button>
  );
}
