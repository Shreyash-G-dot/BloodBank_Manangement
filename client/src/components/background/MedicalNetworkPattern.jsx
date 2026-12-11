import { useTheme } from '../../context/ThemeContext';

export default function MedicalNetworkPattern({ variant = 'admin' }) {
  const { isDark } = useTheme();
  const isLogin = variant === 'login';
  const isAdmin = variant === 'admin';

  const gridOpacity = isLogin ? 'opacity-[0.38]' : isAdmin ? 'opacity-[0.26]' : 'opacity-[0.3]';
  const svgOpacity = isDark
    ? isLogin ? 'opacity-[0.14]' : isAdmin ? 'opacity-[0.07]' : 'opacity-[0.09]'
    : isLogin ? 'opacity-[0.08]' : isAdmin ? 'opacity-[0.045]' : 'opacity-[0.06]';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden transition-transform duration-300 ease-out"
      style={{
        transform: 'translate3d(var(--px, 0px), var(--py, 0px), 0)',
      }}
    >
      {/* Fine Clinical Grid & Dot Texture */}
      <div
        className={`absolute inset-0 ${gridOpacity}`}
        style={{
          backgroundImage: isAdmin
            ? isDark
              ? 'linear-gradient(to right, rgba(217, 138, 158, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 138, 158, 0.06) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(167, 25, 64, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(167, 25, 64, 0.04) 1px, transparent 1px)'
            : isDark
              ? 'radial-gradient(rgba(217, 138, 158, 0.22) 1px, transparent 1px)'
              : 'radial-gradient(rgba(167, 25, 64, 0.16) 1px, transparent 1px)',
          backgroundSize: isAdmin ? '38px 38px' : '28px 28px',
        }}
      />

      {/* Flowing Light Trails Along Subtle Medical Paths */}
      <svg
        viewBox="0 0 1200 720"
        fill="none"
        preserveAspectRatio="none"
        className={`absolute inset-0 h-full w-full ${isLogin ? 'opacity-45' : 'opacity-28'}`}
      >
        <path
          d="M-60 540 C 240 440, 480 610, 760 470 C 960 370, 1100 420, 1260 320"
          stroke="url(#trailRuby)"
          strokeWidth="1.5"
          className={isAdmin ? '' : 'animate-light-trail'}
        />
        <path
          d="M-40 210 C 260 310, 520 140, 820 260 C 1020 340, 1120 200, 1260 150"
          stroke="url(#trailCrimson)"
          strokeWidth="1.25"
          className={isAdmin ? '' : 'animate-light-trail'}
          style={{ animationDuration: '19s', animationDelay: '-5s' }}
        />
        <defs>
          <linearGradient id="trailRuby" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E64B68" stopOpacity="0" />
            <stop offset="50%" stopColor="#E64B68" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#E64B68" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trailCrimson" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D98A9E" stopOpacity="0" />
            <stop offset="50%" stopColor="#A71940" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#D98A9E" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Top-Right Connected Network & Blood Drop Crest */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className={`absolute -right-12 top-14 h-80 w-80 ${svgOpacity}`}
      >
        <circle cx="180" cy="180" r="142" stroke="#E64B68" strokeWidth="1.5" strokeDasharray="6 8" />
        <circle cx="180" cy="180" r="102" stroke="#D98A9E" strokeWidth="1.5" strokeDasharray="3 6" />
        <circle cx="180" cy="38" r="5" fill="#E64B68" />
        <circle cx="282" cy="180" r="5" fill="#A71940" />
        <circle cx="180" cy="282" r="4" fill="#D98A9E" />
        <path
          d="M180 100C180 100 226 148 226 182C226 207.4 205.4 228 180 228C154.6 228 134 207.4 134 182C134 148 180 100 180 100Z"
          fill="#A71940"
        />
        <path
          d="M144 182H164L173 166L182 197L191 172L197 182H216"
          stroke="#F8EDEF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom-Left Medical Cross & Network Nodes */}
      <svg
        viewBox="0 0 260 260"
        fill="none"
        className={`absolute -left-10 bottom-10 h-64 w-64 ${svgOpacity}`}
      >
        <rect x="44" y="44" width="172" height="172" rx="48" stroke="#D98A9E" strokeWidth="2" />
        <path
          d="M130 86V174M86 130H174"
          stroke="#A71940"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <circle cx="44" cy="130" r="6" fill="#E64B68" />
        <circle cx="216" cy="130" r="6" fill="#E64B68" />
        <circle cx="130" cy="44" r="6" fill="#D98A9E" />
        <circle cx="130" cy="216" r="6" fill="#D98A9E" />
      </svg>
    </div>
  );
}
