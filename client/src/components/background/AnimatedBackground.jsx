import { useEffect, useRef } from 'react';
import AmbientGlow from './AmbientGlow';
import FloatingParticles from './FloatingParticles';
import GradientMesh from './GradientMesh';
import MedicalNetworkPattern from './MedicalNetworkPattern';

export default function AnimatedBackground({ variant = 'admin' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || variant === 'admin') return undefined;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let rafId = 0;
    const parallaxStrength = variant === 'login' ? 14 : 7;

    const onPointerMove = (e) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        el.style.setProperty('--mx', `${e.clientX}px`);
        el.style.setProperty('--my', `${e.clientY}px`);
        el.style.setProperty('--px', `${(-nx * parallaxStrength).toFixed(1)}px`);
        el.style.setProperty('--py', `${(-ny * parallaxStrength).toFixed(1)}px`);
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        '--mx': '50%',
        '--my': '28%',
        '--px': '0px',
        '--py': '0px',
        contain: 'strict',
        transform: 'translateZ(0)',
      }}
    >
      <GradientMesh variant={variant} />
      <AmbientGlow variant={variant} />
      <MedicalNetworkPattern variant={variant} />
      <FloatingParticles variant={variant} />
    </div>
  );
}
