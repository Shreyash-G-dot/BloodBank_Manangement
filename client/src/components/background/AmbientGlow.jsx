import { useTheme } from '../../context/ThemeContext';

export default function AmbientGlow({ variant = 'admin' }) {
  const { isDark } = useTheme();
  const isLogin = variant === 'login';
  const isAdmin = variant === 'admin';

  const cellOpacity = isLogin ? 'opacity-100' : isAdmin ? 'opacity-55' : 'opacity-80';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Interactive Cursor Spotlight */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? isLogin
              ? 'radial-gradient(680px circle at var(--mx) var(--my), rgba(230, 75, 104, 0.12), rgba(167, 25, 64, 0.06) 44%, transparent 72%)'
              : isAdmin
                ? 'radial-gradient(560px circle at var(--mx) var(--my), rgba(230, 75, 104, 0.08), rgba(167, 25, 64, 0.035) 44%, transparent 72%)'
                : 'radial-gradient(640px circle at var(--mx) var(--my), rgba(230, 75, 104, 0.1), rgba(167, 25, 64, 0.045) 44%, transparent 72%)'
            : isLogin
              ? 'radial-gradient(680px circle at var(--mx) var(--my), rgba(167, 25, 64, 0.09), rgba(217, 138, 158, 0.05) 44%, transparent 72%)'
              : isAdmin
                ? 'radial-gradient(560px circle at var(--mx) var(--my), rgba(167, 25, 64, 0.055), rgba(217, 138, 158, 0.03) 44%, transparent 72%)'
                : 'radial-gradient(620px circle at var(--mx) var(--my), rgba(167, 25, 64, 0.07), rgba(217, 138, 158, 0.035) 44%, transparent 72%)',
        }}
      />

      {/* Soft Ambient Light Orbs */}
      <div
        className={`${isAdmin ? '' : 'animate-float-slow '}absolute -top-24 left-[18%] h-72 w-72 rounded-full`}
        style={{
          background: isDark
            ? isLogin
              ? 'radial-gradient(circle, rgba(230,75,104,0.18) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(167,25,64,0.16) 0%, transparent 70%)'
            : isLogin
              ? 'radial-gradient(circle, rgba(167,25,64,0.12) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(167,25,64,0.08) 0%, transparent 70%)',
        }}
      />
      <div
        className={`${isAdmin ? '' : 'animate-float-reverse '}absolute -bottom-24 right-[15%] h-80 w-80 rounded-full`}
        style={{
          background: isDark
            ? isLogin
              ? 'radial-gradient(circle, rgba(167,25,64,0.22) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(230,75,104,0.12) 0%, transparent 70%)'
            : isLogin
              ? 'radial-gradient(circle, rgba(230,75,104,0.12) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(217,138,158,0.16) 0%, transparent 70%)',
        }}
      />

      {/* Abstract Blood-Cell-Inspired Translucent Concave Ring Shapes */}
      <div className={`absolute inset-0 ${cellOpacity}`}>
        {/* Top-Right Concave Ring */}
        <div
          className={`${isAdmin ? '' : 'animate-cell-float will-change-transform '}absolute -top-10 right-[6%] h-44 w-44 rounded-full`}
          style={{
            background: isDark
              ? 'radial-gradient(circle at 38% 38%, rgba(248,237,239,0.08) 0%, rgba(167,25,64,0.14) 48%, rgba(230,75,104,0.18) 72%, transparent 76%)'
              : 'radial-gradient(circle at 38% 38%, rgba(255,255,255,0.28) 0%, rgba(167,25,64,0.08) 48%, rgba(230,75,104,0.12) 72%, transparent 76%)',
            boxShadow: 'inset 0 0 24px rgba(167, 25, 64, 0.12)',
          }}
        />

        {/* Bottom-Left Concave Ring */}
        <div
          className={`${isAdmin ? '' : 'animate-cell-float-slow will-change-transform '}absolute -bottom-12 left-[4%] h-52 w-52 rounded-full`}
          style={{
            background: isDark
              ? 'radial-gradient(circle at 60% 42%, rgba(248,237,239,0.06) 0%, rgba(230,75,104,0.1) 50%, rgba(167,25,64,0.16) 74%, transparent 78%)'
              : 'radial-gradient(circle at 60% 42%, rgba(255,255,255,0.25) 0%, rgba(230,75,104,0.07) 50%, rgba(167,25,64,0.11) 74%, transparent 78%)',
            boxShadow: 'inset 0 0 28px rgba(167, 25, 64, 0.1)',
          }}
        />

        {/* Mid-Left Subtle Soft Rose Ring */}
        <div
          className={`${isAdmin ? '' : 'animate-cell-float will-change-transform '}absolute top-[38%] -left-14 h-36 w-36 rounded-full`}
          style={{
            animationDuration: '28s',
            background: isDark
              ? 'radial-gradient(circle at 45% 45%, rgba(217,138,158,0.1) 0%, rgba(167,25,64,0.12) 54%, rgba(64,20,38,0.16) 74%, transparent 78%)'
              : 'radial-gradient(circle at 45% 45%, rgba(255,255,255,0.26) 0%, rgba(217,138,158,0.12) 54%, rgba(167,25,64,0.09) 74%, transparent 78%)',
          }}
        />

        {/* Mid-Right Translucent Cell */}
        <div
          className={`${isAdmin ? '' : 'animate-cell-float-slow will-change-transform '}absolute bottom-[26%] -right-10 h-32 w-32 rounded-full`}
          style={{
            background: isDark
              ? 'radial-gradient(circle at 40% 40%, rgba(248,237,239,0.07) 0%, rgba(230,75,104,0.1) 52%, rgba(167,25,64,0.14) 74%, transparent 78%)'
              : 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.24) 0%, rgba(167,25,64,0.07) 52%, rgba(230,75,104,0.1) 74%, transparent 78%)',
          }}
        />
      </div>
    </div>
  );
}
