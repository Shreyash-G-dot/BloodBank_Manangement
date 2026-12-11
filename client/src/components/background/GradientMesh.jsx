import { useTheme } from '../../context/ThemeContext';

export default function GradientMesh({ variant = 'admin' }) {
  const { isDark } = useTheme();
  const isLogin = variant === 'login';
  const isAdmin = variant === 'admin';

  const crimsonOpacity = isDark
    ? isLogin ? 0.32 : isAdmin ? 0.22 : 0.28
    : isLogin ? 0.16 : isAdmin ? 0.1 : 0.14;
  const rubyOpacity = isDark
    ? isLogin ? 0.24 : isAdmin ? 0.15 : 0.2
    : isLogin ? 0.14 : isAdmin ? 0.08 : 0.11;
  const roseOpacity = isDark
    ? isLogin ? 0.16 : 0.11
    : isLogin ? 0.45 : 0.35;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Layered Deep Burgundy (Dark) / Warm Ivory-Rose (Light) Base */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #280D19 0%, #361021 48%, #401426 100%)'
            : 'linear-gradient(135deg, #F8EDEF 0%, #F5E4E8 52%, #EED6DC 100%)',
        }}
      />

      {/* Crimson Ambient Light Source — Top-Left Organic Drift */}
      <div
        className={`${isAdmin ? '' : 'animate-mesh-x will-change-transform '}absolute -top-[16%] -left-[10%] h-[72vh] w-[72vw] max-w-[920px] rounded-full`}
        style={{
          background: `radial-gradient(circle at center, rgba(167, 25, 64, ${crimsonOpacity}) 0%, rgba(64, 20, 38, ${
            crimsonOpacity * 0.45
          }) 42%, transparent 72%)`,
        }}
      />

      {/* Ruby Ambient Light Source — Bottom-Right Organic Drift */}
      <div
        className={`${isAdmin ? '' : 'animate-mesh-y will-change-transform '}absolute -right-[12%] -bottom-[14%] h-[74vh] w-[74vw] max-w-[940px] rounded-full`}
        style={{
          background: `radial-gradient(circle at center, rgba(230, 75, 104, ${rubyOpacity}) 0%, rgba(167, 25, 64, ${
            rubyOpacity * 0.45
          }) 38%, transparent 72%)`,
        }}
      />

      {/* Soft Rose Center-Right Ambient Wash */}
      <div
        className={`${isAdmin ? '' : 'animate-mesh-rose will-change-transform '}absolute top-[12%] right-[6%] h-[58vh] w-[58vw] max-w-[780px] rounded-full`}
        style={{
          background: isDark
            ? `radial-gradient(circle at center, rgba(217, 138, 158, ${roseOpacity}) 0%, rgba(167, 25, 64, 0.08) 50%, transparent 75%)`
            : `radial-gradient(circle at center, rgba(255, 255, 255, ${roseOpacity}) 0%, rgba(217, 138, 158, 0.14) 50%, transparent 75%)`,
        }}
      />

      {/* Subtle Deep Wine Highlight (Bottom Left) */}
      <div
        className={`${isAdmin ? '' : 'animate-mesh-x will-change-transform '}absolute -bottom-[12%] left-[8%] h-[50vh] w-[50vw] max-w-[680px] rounded-full`}
        style={{
          animationDuration: '29s',
          background: `radial-gradient(circle at center, rgba(167, 25, 64, ${
            crimsonOpacity * 0.6
          }) 0%, rgba(217, 138, 158, 0.05) 48%, transparent 74%)`,
        }}
      />
    </div>
  );
}
