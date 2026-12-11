import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

function createCell(width, height, index, total) {
  const mod = index % 10;
  // ~50% RBCs, ~20% WBCs, ~30% Platelets
  const kind = mod < 5 ? 'rbc' : mod < 7 ? 'wbc' : 'platelet';
  const seed = (index + 1) / (total + 1);

  const radius =
    kind === 'rbc'
      ? 11 + (index % 4) * 3.5
      : kind === 'wbc'
        ? 15 + (index % 3) * 4
        : 4.5 + (index % 3) * 1.8;

  return {
    kind,
    x: ((index * 137.5) % 100) * (width / 100),
    y: ((index * 73.1) % 100) * (height / 100),
    vx:
      kind === 'platelet'
        ? 0.42 + seed * 0.28
        : kind === 'rbc'
          ? 0.28 + seed * 0.22
          : 0.18 + seed * 0.15,
    vyBase: (seed - 0.5) * 0.08,
    phase: index * 0.9,
    waveAmp: 0.18 + (index % 3) * 0.08,
    angle: (index * 47) % 360,
    spin: ((index % 2 === 0 ? 1 : -1) * (0.004 + (index % 3) * 0.002)),
    tilt: 0.68 + (index % 4) * 0.07,
    r: radius,
    alpha:
      kind === 'rbc'
        ? 0.17 + (index % 4) * 0.025
        : kind === 'wbc'
          ? 0.14 + (index % 3) * 0.025
          : 0.18 + (index % 3) * 0.03,
  };
}

function drawRBC(ctx, cell, alphaScale) {
  const a = cell.alpha * alphaScale;
  ctx.save();
  ctx.translate(cell.x, cell.y);
  ctx.rotate(cell.angle);
  ctx.scale(1, cell.tilt);

  // Outer biconcave disc
  const outer = ctx.createRadialGradient(0, 0, cell.r * 0.15, 0, 0, cell.r);
  outer.addColorStop(0, `rgba(230, 75, 104, ${(a * 0.25).toFixed(3)})`);
  outer.addColorStop(0.55, `rgba(167, 25, 64, ${(a * 0.85).toFixed(3)})`);
  outer.addColorStop(0.88, `rgba(230, 75, 104, ${(a * 0.95).toFixed(3)})`);
  outer.addColorStop(1, `rgba(167, 25, 64, 0)`);

  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(0, 0, cell.r, 0, Math.PI * 2);
  ctx.fill();

  // Soft inner concave highlight
  ctx.strokeStyle = `rgba(248, 237, 239, ${(a * 0.38).toFixed(3)})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, cell.r * 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawWBC(ctx, cell, alphaScale) {
  const a = cell.alpha * alphaScale;
  ctx.save();
  ctx.translate(cell.x, cell.y);
  ctx.rotate(cell.angle);

  // Translucent leukocyte cytoplasm in Soft Rose / Ivory
  const body = ctx.createRadialGradient(0, 0, cell.r * 0.1, 0, 0, cell.r);
  body.addColorStop(0, `rgba(248, 237, 239, ${(a * 0.85).toFixed(3)})`);
  body.addColorStop(0.7, `rgba(217, 138, 158, ${(a * 0.55).toFixed(3)})`);
  body.addColorStop(1, `rgba(217, 138, 158, 0)`);

  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, cell.r, 0, Math.PI * 2);
  ctx.fill();

  // Subtle membrane rim
  ctx.strokeStyle = `rgba(217, 138, 158, ${(a * 0.65).toFixed(3)})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, cell.r * 0.88, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle multi-lobed nucleus
  ctx.fillStyle = `rgba(167, 25, 64, ${(a * 0.48).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(-cell.r * 0.22, -cell.r * 0.08, cell.r * 0.24, 0, Math.PI * 2);
  ctx.arc(cell.r * 0.16, cell.r * 0.12, cell.r * 0.22, 0, Math.PI * 2);
  ctx.arc(cell.r * 0.05, -cell.r * 0.22, cell.r * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPlatelet(ctx, cell, alphaScale) {
  const a = cell.alpha * alphaScale;
  ctx.save();
  ctx.translate(cell.x, cell.y);
  ctx.rotate(cell.angle);

  ctx.fillStyle = `rgba(217, 138, 158, ${(a * 0.72).toFixed(3)})`;
  ctx.strokeStyle = `rgba(230, 75, 104, ${(a * 0.5).toFixed(3)})`;
  ctx.lineWidth = 0.8;

  ctx.beginPath();
  ctx.ellipse(0, 0, cell.r * 1.4, cell.r * 0.75, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export default function FloatingParticles({ variant = 'admin' }) {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const isMobile = width < 768;

    const cellCount =
      variant === 'login'
        ? isMobile
          ? 16
          : 34
        : variant === 'admin'
          ? isMobile
            ? 12
            : 26
          : isMobile
            ? 14
            : 28;

    // Restrained on admin so charts & numbers stay crystal clear
    const modeBoost = isDark ? 1.05 : 0.78;
    const alphaScale = (variant === 'login' ? 1.15 : variant === 'admin' ? 0.75 : 0.95) * modeBoost;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const cells = Array.from({ length: cellCount }, (_, i) =>
      createCell(width, height, i, cellCount)
    );

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < cells.length; i += 1) {
        const c = cells[i];
        if (c.kind === 'rbc') {
          drawRBC(ctx, c, alphaScale);
        } else if (c.kind === 'wbc') {
          drawWBC(ctx, c, alphaScale);
        } else {
          drawPlatelet(ctx, c, alphaScale);
        }
      }
    };

    drawFrame();
    if (reducedMotion || variant === 'admin') {
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let frameTime = 0;
    const tick = (now) => {
      if (!document.hidden) {
        // Gentle ~30fps cap on public/admin for buttery scrolling performance
        if (now - frameTime >= 30) {
          frameTime = now;
          const t = now * 0.001;
          for (let i = 0; i < cells.length; i += 1) {
            const c = cells[i];
            c.x += c.vx;
            c.y += c.vyBase + Math.sin(t * 0.9 + c.phase) * c.waveAmp;
            c.angle += c.spin;

            if (c.x > width + 36) c.x = -36;
            if (c.x < -36) c.x = width + 36;
            if (c.y > height + 36) c.y = -36;
            if (c.y < -36) c.y = height + 36;
          }
          drawFrame();
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [variant, isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
