import { Activity, ShieldCheck } from 'lucide-react';

export default function AnatomicalHeartVisual() {
  return (
    <div
      className="relative mx-auto flex w-full max-w-[540px] items-center justify-center py-6 sm:py-8"
      aria-label="3D Anatomical Human Heart Visualization"
    >
      {/* Soft crimson & dark wine ambient aura */}
      <div
        aria-hidden="true"
        className="animate-heart-aura pointer-events-none absolute inset-4 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 52% 48%, rgba(230, 75, 104, 0.28) 0%, rgba(167, 25, 64, 0.22) 38%, rgba(40, 13, 25, 0) 72%)',
        }}
      />

      {/* Subtle orbital clinical rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 480"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45 dark:opacity-55"
      >
        <circle
          cx="240"
          cy="240"
          r="210"
          stroke="url(#heartOrbit1)"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle
          cx="240"
          cy="240"
          r="168"
          stroke="url(#heartOrbit2)"
          strokeWidth="1"
          strokeDasharray="3 8"
        />
        {/* Subtle background ECG waveform */}
        <path
          d="M24 258 H95 L112 246 L124 268 L142 204 L158 298 L174 234 L188 258 H292 L308 246 L320 268 L338 204 L354 298 L370 234 L384 258 H456"
          stroke="#E64B68"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-ecg-trace"
        />
        <defs>
          <linearGradient id="heartOrbit1" x1="0" y1="0" x2="480" y2="480" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E64B68" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#D98A9E" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#A71940" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="heartOrbit2" x1="480" y1="0" x2="0" y2="480" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D98A9E" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#A71940" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>

      {/* Tiny floating rose/ruby particles around the heart */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="animate-float-slow absolute top-14 left-12 h-2 w-2 rounded-full bg-[#E64B68]/60 shadow-sm shadow-[#E64B68]/40" />
        <span className="animate-float-reverse absolute top-24 right-14 h-2.5 w-2.5 rounded-full bg-[#D98A9E]/55" />
        <span
          className="animate-float-slow absolute bottom-20 left-16 h-1.5 w-1.5 rounded-full bg-[#F8EDEF]/60"
          style={{ animationDelay: '-2s' }}
        />
        <span
          className="animate-float-reverse absolute bottom-14 right-16 h-2 w-2 rounded-full bg-[#A71940]/70"
          style={{ animationDelay: '-3.5s' }}
        />
      </div>

      {/* Main Floating + Beating 3D Anatomical Human Heart */}
      <div className="animate-heart-float relative z-10 w-[270px] sm:w-[330px] lg:w-[360px]">
        <div className="animate-heart-beat">
          <svg
            viewBox="0 0 400 420"
            fill="none"
            className="h-auto w-full drop-shadow-[0_28px_42px_rgba(40,13,25,0.55)]"
          >
            <defs>
              {/* Primary 3D Myocardium Gradient */}
              <radialGradient id="heartBody3D" cx="38%" cy="36%" r="68%" fx="34%" fy="30%">
                <stop offset="0%" stopColor="#F06A82" />
                <stop offset="28%" stopColor="#C9244D" />
                <stop offset="65%" stopColor="#7A112D" />
                <stop offset="100%" stopColor="#3B0918" />
              </radialGradient>

              {/* Right Ventricle / Atrium Depth */}
              <radialGradient id="heartChamberDeep" cx="45%" cy="40%" r="65%">
                <stop offset="0%" stopColor="#B81D45" />
                <stop offset="55%" stopColor="#6D0F28" />
                <stop offset="100%" stopColor="#2F0713" />
              </radialGradient>

              {/* Aortic Arch 3D Tubular Gradient */}
              <linearGradient id="aortaGrad" x1="145" y1="32" x2="255" y2="175" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E64B68" />
                <stop offset="45%" stopColor="#A71940" />
                <stop offset="100%" stopColor="#4A0B1D" />
              </linearGradient>

              {/* Superior Vena Cava (Deoxygenated Venous Deep Wine/Plum) */}
              <linearGradient id="venaCavaGrad" x1="100" y1="45" x2="150" y2="175" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6E3554" />
                <stop offset="50%" stopColor="#4D1933" />
                <stop offset="100%" stopColor="#2A0C1A" />
              </linearGradient>

              {/* Pulmonary Trunk */}
              <linearGradient id="pulmonaryGrad" x1="175" y1="88" x2="285" y2="180" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#9E3B59" />
                <stop offset="55%" stopColor="#661934" />
                <stop offset="100%" stopColor="#350A19" />
              </linearGradient>

              {/* Specular Gloss Highlight */}
              <radialGradient id="specularGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F8EDEF" stopOpacity="0.48" />
                <stop offset="60%" stopColor="#D98A9E" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#D98A9E" stopOpacity="0" />
              </radialGradient>

              {/* Coronary Artery Glow */}
              <linearGradient id="coronaryGrad" x1="190" y1="150" x2="245" y2="335" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F8EDEF" stopOpacity="0.72" />
                <stop offset="50%" stopColor="#E64B68" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#A71940" stopOpacity="0.45" />
              </linearGradient>
            </defs>

            {/* Superior Vena Cava (Left anatomical vessel, viewer's left) */}
            <path
              d="M112 66 C112 58, 146 58, 146 66 L150 156 C150 168, 114 168, 112 156 Z"
              fill="url(#venaCavaGrad)"
              stroke="#D98A9E"
              strokeOpacity="0.25"
              strokeWidth="1.5"
            />
            {/* Vena Cava Top Lumen */}
            <ellipse cx="129" cy="65" rx="17" ry="6.5" fill="#280D19" stroke="#D98A9E" strokeOpacity="0.35" strokeWidth="1.5" />

            {/* Inferior Vena Cava Hint */}
            <path
              d="M118 280 L114 342 C114 348, 142 348, 144 342 L146 290 Z"
              fill="url(#venaCavaGrad)"
              opacity="0.9"
            />

            {/* Aortic Arch + 3 Superior Arterial Branches */}
            {/* Brachiocephalic Artery */}
            <path
              d="M174 42 C174 36, 194 36, 194 42 L195 82 L175 82 Z"
              fill="url(#aortaGrad)"
            />
            <ellipse cx="184" cy="41" rx="10" ry="4" fill="#3B0918" stroke="#E64B68" strokeOpacity="0.5" strokeWidth="1.2" />

            {/* Left Common Carotid Artery */}
            <path
              d="M204 30 C204 25, 222 25, 222 30 L221 76 L203 76 Z"
              fill="url(#aortaGrad)"
            />
            <ellipse cx="213" cy="29" rx="9" ry="3.6" fill="#3B0918" stroke="#E64B68" strokeOpacity="0.5" strokeWidth="1.2" />

            {/* Left Subclavian Artery */}
            <path
              d="M232 38 C232 33, 248 33, 248 38 L244 86 L228 84 Z"
              fill="url(#aortaGrad)"
            />
            <ellipse cx="240" cy="37" rx="8" ry="3.4" fill="#3B0918" stroke="#E64B68" strokeOpacity="0.5" strokeWidth="1.2" />

            {/* Main Aortic Arch */}
            <path
              d="M164 152 C158 104, 174 68, 212 68 C252 68, 272 100, 266 154 L238 158 C240 120, 228 102, 210 102 C192 102, 186 120, 190 156 Z"
              fill="url(#aortaGrad)"
              stroke="#E64B68"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            {/* Aorta Specular Ridge */}
            <path
              d="M176 116 C182 86, 206 76, 232 82"
              stroke="#F8EDEF"
              strokeOpacity="0.35"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Right Atrium Auricle */}
            <path
              d="M104 166 C92 184, 90 218, 108 242 C122 258, 152 248, 158 220 C162 195, 148 156, 122 154 C113 154, 108 160, 104 166 Z"
              fill="url(#heartChamberDeep)"
              stroke="#D98A9E"
              strokeOpacity="0.2"
              strokeWidth="1.5"
            />

            {/* Pulmonary Artery Trunk & Bifurcation */}
            <path
              d="M178 192 C176 154, 186 122, 224 114 C254 108, 294 114, 306 126 C312 132, 308 146, 296 146 C276 146, 252 142, 234 148 C214 154, 212 174, 214 196 Z"
              fill="url(#pulmonaryGrad)"
              stroke="#D98A9E"
              strokeOpacity="0.28"
              strokeWidth="1.4"
            />
            {/* Left Pulmonary Artery Opening */}
            <ellipse cx="302" cy="135" rx="7" ry="10" fill="#280D19" stroke="#D98A9E" strokeOpacity="0.4" strokeWidth="1.3" />

            {/* Left Atrium & Pulmonary Veins Hint */}
            <path
              d="M256 156 C278 154, 302 172, 302 198 C302 218, 282 232, 258 224 Z"
              fill="url(#heartChamberDeep)"
            />

            {/* Main Ventricular Myocardium (Left & Right Ventricles) */}
            <path
              d="M142 162 C110 176, 94 214, 104 258 C114 302, 152 342, 212 372 C236 384, 254 388, 266 376 C286 356, 314 302, 310 244 C306 196, 276 164, 232 160 C196 156, 166 152, 142 162 Z"
              fill="url(#heartBody3D)"
              stroke="#E64B68"
              strokeOpacity="0.32"
              strokeWidth="1.8"
            />

            {/* Subtle Interventricular Sulcus (3D anatomical contour) */}
            <path
              d="M198 164 C190 218, 206 286, 246 368"
              stroke="#280D19"
              strokeOpacity="0.45"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* 3D Specular Highlights on Left & Right Ventricles */}
            <ellipse
              cx="248"
              cy="242"
              rx="36"
              ry="56"
              transform="rotate(-14 248 242)"
              fill="url(#specularGlow)"
            />
            <ellipse
              cx="148"
              cy="236"
              rx="22"
              ry="34"
              transform="rotate(12 148 236)"
              fill="url(#specularGlow)"
              opacity="0.65"
            />

            {/* Coronary Arterial Tree (LAD & Circumflex branches) */}
            <path
              d="M196 166 C192 204, 204 252, 236 322 M200 218 C176 232, 154 258, 146 286 M206 254 C228 264, 258 276, 278 296 M218 286 C198 302, 182 318, 174 336"
              stroke="url(#coronaryGrad)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M150 184 C140 212, 134 242, 138 274 M254 190 C272 214, 282 240, 280 268"
              stroke="#D98A9E"
              strokeOpacity="0.45"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Subtle Floating Telemetry Chips (Positioned cleanly on corners, never obstructing text) */}
      <div className="glass-card-strong animate-float-slow absolute bottom-4 left-2 z-20 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 sm:left-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-sm">
          <Activity className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#A71940] dark:text-[#D98A9E]">
            Live Cardiac Pulse
          </p>
          <p className="text-xs font-extrabold tabular-nums text-[#280D19] dark:text-[#F8EDEF]">
            72 BPM · Normal Sinus
          </p>
        </div>
      </div>

      <div className="glass-card-strong animate-float-reverse absolute top-4 right-2 z-20 hidden items-center gap-2 rounded-2xl px-3.5 py-2 sm:flex sm:right-4">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <ShieldCheck className="h-4 w-4 text-[#A71940] dark:text-[#E64B68]" />
        <span className="text-xs font-bold text-[#280D19] dark:text-[#F8EDEF]">
          24/7 Cold-Chain Active
        </span>
      </div>
    </div>
  );
}
