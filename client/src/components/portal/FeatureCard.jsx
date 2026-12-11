import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const ACCENTS = {
  crimson: {
    color: '#E64B68',
    tabCls: 'border-[#E64B68]/35 bg-[#4D1529] text-[#F8EDEF]',
    dotCls: 'bg-[#E64B68]',
    circleStroke: 'rgba(230, 75, 104, 0.55)',
    underlineCls: 'bg-[#E64B68]',
  },
  teal: {
    color: '#2DD4BF',
    tabCls: 'border-teal-400/35 bg-[#123533] text-teal-200',
    dotCls: 'bg-teal-400',
    circleStroke: 'rgba(45, 212, 191, 0.5)',
    underlineCls: 'bg-teal-400',
  },
  rose: {
    color: '#F472B6',
    tabCls: 'border-pink-300/35 bg-[#471732] text-pink-200',
    dotCls: 'bg-pink-300',
    circleStroke: 'rgba(244, 114, 182, 0.5)',
    underlineCls: 'bg-pink-300',
  },
  amber: {
    color: '#FBBF24',
    tabCls: 'border-amber-400/35 bg-[#42270E] text-amber-200',
    dotCls: 'bg-amber-400',
    circleStroke: 'rgba(251, 191, 36, 0.5)',
    underlineCls: 'bg-amber-400',
  },
};

function AnimatedFeatureIcon({ kind, color, playKey, reducedMotion }) {
  if (kind === 'lightning') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <motion.path
          key={playKey}
          d="M13 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13 2Z"
          stroke={color}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reducedMotion || playKey === 0 ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.4 }}
          animate={
            reducedMotion || playKey === 0
              ? { pathLength: 1, opacity: 1 }
              : { pathLength: [0, 1], opacity: [0.4, 1, 0.35, 1] }
          }
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
      </svg>
    );
  }

  if (kind === 'network') {
    const nodes = [
      { cx: 12, cy: 5, delay: 0 },
      { cx: 5, cy: 19, delay: 0.14 },
      { cx: 19, cy: 19, delay: 0.28 },
    ];
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="M12 7.5V12M12 12L6.8 16.8M12 12L17.2 16.8"
          stroke={color}
          strokeOpacity="0.65"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {nodes.map((n, i) => (
          <motion.circle
            key={`${playKey}-${i}`}
            cx={n.cx}
            cy={n.cy}
            r="2.4"
            stroke={color}
            strokeWidth="1.8"
            fill={color}
            initial={{ fillOpacity: 0.12, scale: 1 }}
            animate={
              reducedMotion || playKey === 0
                ? { fillOpacity: 0.15, scale: 1 }
                : { fillOpacity: [0.15, 0.9, 0.2], scale: [1, 1.25, 1] }
            }
            transition={{ duration: 0.4, delay: n.delay }}
          />
        ))}
      </svg>
    );
  }

  if (kind === 'eye') {
    return (
      <motion.svg
        key={playKey}
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5"
        initial={{ scaleY: 1 }}
        animate={
          reducedMotion || playKey === 0
            ? { scaleY: 1 }
            : { scaleY: [1, 0.12, 1] }
        }
        transition={{ duration: 0.36, ease: 'easeInOut' }}
      >
        <path
          d="M2.5 12C4.8 7.6 8.2 5.5 12 5.5C15.8 5.5 19.2 7.6 21.5 12C19.2 16.4 15.8 18.5 12 18.5C8.2 18.5 4.8 16.4 2.5 12Z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="2.7" stroke={color} strokeWidth="1.8" />
      </motion.svg>
    );
  }

  // clipboard
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <rect
        x="5"
        y="4.5"
        width="14"
        height="16.5"
        rx="2.5"
        stroke={color}
        strokeWidth="1.8"
      />
      <path
        d="M9 4.5C9 3.4 9.9 2.5 11 2.5H13C14.1 2.5 15 3.4 15 4.5V6H9V4.5Z"
        stroke={color}
        strokeWidth="1.6"
      />
      <motion.path
        key={playKey}
        d="M8.8 13.4L11 15.6L15.4 10.8"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion || playKey === 0 ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      />
    </svg>
  );
}

function WatermarkIcon({ kind, color }) {
  if (kind === 'lightning') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-28 w-28">
        <path
          d="M13 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13 2Z"
          stroke={color}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'network') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-28 w-28">
        <path d="M12 7.5V12M12 12L6.8 16.8M12 12L17.2 16.8" stroke={color} strokeWidth="1.4" />
        <circle cx="12" cy="5" r="2.4" stroke={color} strokeWidth="1.4" />
        <circle cx="5" cy="19" r="2.4" stroke={color} strokeWidth="1.4" />
        <circle cx="19" cy="19" r="2.4" stroke={color} strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === 'eye') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-28 w-28">
        <path
          d="M2.5 12C4.8 7.6 8.2 5.5 12 5.5C15.8 5.5 19.2 7.6 21.5 12C19.2 16.4 15.8 18.5 12 18.5C8.2 18.5 4.8 16.4 2.5 12Z"
          stroke={color}
          strokeWidth="1.4"
        />
        <circle cx="12" cy="12" r="2.7" stroke={color} strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-28 w-28">
      <rect x="5" y="4.5" width="14" height="16.5" rx="2.5" stroke={color} strokeWidth="1.4" />
      <path d="M8.8 13.4L11 15.6L15.4 10.8" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function FeatureCard({
  number = '01',
  title,
  description,
  iconKind = 'lightning',
  accent = 'crimson',
  index = 0,
  inView = true,
}) {
  const reducedMotion = useReducedMotion();
  const [playKey, setPlayKey] = useState(0);
  const [touchPlayed, setTouchPlayed] = useState(false);
  const theme = ACCENTS[accent] || ACCENTS.crimson;

  // On touch screens, play the icon action once when the card comes into view
  useEffect(() => {
    if (!inView || touchPlayed || reducedMotion) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches) {
      setTouchPlayed(true);
      setPlayKey((k) => k + 1);
    }
  }, [inView, touchPlayed, reducedMotion]);

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      transition={{
        duration: 0.42,
        delay: inView ? index * 0.08 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      onHoverStart={() => {
        if (!reducedMotion) {
          setPlayKey((k) => k + 1);
        }
      }}
      className="group relative pt-4"
    >
      {/* Top Folder Tab */}
      <div
        className={`relative z-0 ml-5 inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 px-3 py-1 text-[11px] font-extrabold tracking-wider transition-transform duration-200 group-hover:-translate-y-1 ${theme.tabCls}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${theme.dotCls}`} />
        <span>{number}</span>
      </div>

      {/* Patient File Card Body */}
      <div
        style={{
          background: 'linear-gradient(165deg, #3A1020 0%, #2A0A17 100%)',
          border: '1px solid rgba(255, 200, 210, 0.12)',
        }}
        className="relative z-10 h-full overflow-hidden rounded-[20px] rounded-tl-xl p-6 shadow-[0_14px_32px_-12px_rgba(10,2,6,0.65)] transition-colors duration-200 group-hover:border-[rgba(255,200,210,0.24)]"
      >
        {/* Faint Large Watermark Icon in Bottom Right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-4 opacity-[0.045] transition-opacity duration-300 group-hover:opacity-[0.075]"
        >
          <WatermarkIcon kind={iconKind} color={theme.color} />
        </div>

        {/* Icon Inside Hand-Drawn Style Circle */}
        <div className="relative z-10 flex h-12 w-12 items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M24 3.5C35.2 3.1 44.3 12.1 44.5 23.6C44.7 35.1 35.8 44.4 24.3 44.5C12.8 44.6 3.7 35.9 3.5 24.4C3.3 13.1 12.1 4.1 23.1 3.6"
              stroke={theme.circleStroke}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="4 2.5"
            />
          </svg>
          <AnimatedFeatureIcon
            kind={iconKind}
            color={theme.color}
            playKey={playKey}
            reducedMotion={reducedMotion}
          />
        </div>

        <h3 className="font-display relative z-10 mt-4 text-base font-extrabold text-[#F8EDEF]">
          {title}
        </h3>

        {/* Short Accent Underline That Stretches on Hover */}
        <div
          className={`relative z-10 mt-2 h-[2px] w-8 rounded-full transition-all duration-300 group-hover:w-14 ${theme.underlineCls}`}
        />

        <p className="relative z-10 mt-3 text-xs leading-relaxed text-[#D98A9E]">
          {description}
        </p>
      </div>
    </motion.div>
  );
}
