import { Heart, ShieldCheck, ThermometerSnowflake } from 'lucide-react';

export function BloodPulseLogo({ size = 'md', variant = 'customer', pulse = true }) {
  const dims = size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  const isAdmin = variant === 'admin';

  return (
    <div className={`relative flex ${dims} shrink-0 items-center justify-center`}>
      {pulse && (
        <span
          className={`animate-pulse-soft absolute inset-0 rounded-2xl ${
            isAdmin ? 'bg-[#A71940]/45' : 'bg-[#E64B68]/40'
          }`}
        />
      )}
      <div
        className="relative flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#A71940] via-[#E64B68] to-[#401426] shadow-lg shadow-[#A71940]/35 ring-1 ring-[#D98A9E]/35 transition-transform duration-300 hover:scale-105"
      >
        <svg viewBox="0 0 48 48" fill="none" className="h-7 w-7">
          <path
            d="M24 6C24 6 37 19.5 37 28.5C37 35.9558 31.1797 42 24 42C16.8203 42 11 35.9558 11 28.5C11 19.5 24 6 24 6Z"
            fill="#F8EDEF"
            fillOpacity="0.18"
            stroke="#F8EDEF"
            strokeWidth="2.2"
          />
          <path
            d="M13 28.5H18.5L21 22.5L24.2 34L27.2 24.5L29.5 28.5H35"
            stroke="#F8EDEF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export function HeartbeatMonitor({ mode = 'customer' }) {
  const isAdmin = mode === 'admin';

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#D98A9E]/25 bg-gradient-to-br from-[#280D19]/95 via-[#401426]/90 to-[#280D19]/95 p-4 text-[#F8EDEF] shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E64B68]/50 hover:shadow-[#A71940]/30">
      {/* Subtle oscilloscope grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(217, 138, 158, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 138, 158, 0.25) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#A71940]/30 text-[#E64B68] ring-1 ring-[#E64B68]/35">
            <Heart className="animate-heartbeat h-4 w-4 fill-[#E64B68] text-[#D98A9E]" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#D98A9E]">
              {isAdmin ? 'Network Telemetry' : 'Live Donor Pulse'}
            </p>
            <p className="text-xs font-semibold text-[#F8EDEF]">
              {isAdmin ? 'Cold-Chain & Lab Active' : 'Normal Sinus Rhythm'}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-baseline justify-end gap-1">
            <span className="text-xl font-extrabold tabular-nums text-[#E64B68]">
              {isAdmin ? '68' : '72'}
            </span>
            <span className="text-[10px] font-bold text-[#D98A9E]">BPM</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE ECG
          </span>
        </div>
      </div>

      {/* Continuous Animated ECG Waveform */}
      <div className="relative mt-3 h-14 w-full overflow-hidden rounded-xl bg-[#280D19]/90 px-2 py-1 ring-1 ring-[#E64B68]/25">
        <svg viewBox="0 0 420 60" fill="none" className="h-full w-full" preserveAspectRatio="none">
          <path
            d="M0 34 H55 L65 28 L72 36 L82 10 L91 50 L99 22 L107 34 H175 L185 28 L192 36 L202 10 L211 50 L219 22 L227 34 H295 L305 28 L312 36 L322 10 L331 50 L339 22 L347 34 H420"
            stroke="#D98A9E"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0 34 H55 L65 28 L72 36 L82 10 L91 50 L99 22 L107 34 H175 L185 28 L192 36 L202 10 L211 50 L219 22 L227 34 H295 L305 28 L312 36 L322 10 L331 50 L339 22 L347 34 H420"
            stroke="#E64B68"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-ecg-trace"
          />
        </svg>
      </div>

      {/* Vitals / Telemetry Chips */}
      <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold">
        {isAdmin ? (
          <>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#A71940]/25 px-2 py-1 text-[#F8EDEF] ring-1 ring-[#D98A9E]/25">
              <ThermometerSnowflake className="h-3 w-3 text-[#D98A9E]" />
              Vault: 4.2°C
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-emerald-300 ring-1 ring-emerald-400/25">
              <ShieldCheck className="h-3 w-3" />
              100% Screened
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#A71940]/25 px-2 py-1 text-[#F8EDEF] ring-1 ring-[#D98A9E]/25">
              SpO₂: 99%
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#E64B68]/20 px-2 py-1 text-[#F8EDEF] ring-1 ring-[#D98A9E]/25">
              Hb Target: ≥ 12.5 g/dL
            </span>
          </>
        )}
      </div>
    </div>
  );
}
