import { useEffect, useRef } from 'react';
import type { SlideVisualMode } from '../data/anniversaryData';

interface SlideVisualCanvasProps {
  mode: SlideVisualMode;
  accentColor: string;
  reducedMotion: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  rot: number;
  vRot: number;
  life?: number;
  maxLife?: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(-s * 1.2, -s * 0.1, -s * 1.1, -s * 1.1, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 1.1, -s * 1.1, s * 1.2, -s * 0.1, 0, s * 0.65);
  ctx.closePath();
  ctx.fill();
}

function drawPetal(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.72, size * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
    ctx.lineTo(Math.cos(a + Math.PI / 4) * size * 0.28, Math.sin(a + Math.PI / 4) * size * 0.28);
  }
  ctx.closePath();
  ctx.fill();
}

export function SlideVisualCanvas({ mode, accentColor, reducedMotion }: SlideVisualCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef(mode);
  const colorRef = useRef(accentColor);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const ripplesRef = useRef<Ripple[]>([]);
  const burstRef = useRef<Particle[]>([]);

  useEffect(() => {
    modeRef.current = mode;
    // Trigger gentle burst on mode switch for fireworks / celebrate moods
    const canvas = canvasRef.current;
    if (canvas && (mode === 'fireworks' || mode === 'celebrate') && !reducedMotion) {
      const cx = canvas.clientWidth * (0.28 + Math.random() * 0.44);
      const cy = canvas.clientHeight * (0.22 + Math.random() * 0.32);
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const speed = 1.4 + Math.random() * 2.6;
        burstRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          size: 2.2 + Math.random() * 2.8,
          alpha: 0.95,
          phase: 0,
          rot: 0,
          vRot: 0,
          life: 0,
          maxLife: 55 + Math.random() * 30,
        });
      }
    }
  }, [mode, reducedMotion]);

  useEffect(() => {
    colorRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const parentEl = canvas.parentElement;
    const onPointerMove = (e: PointerEvent) => {
      if (!parentEl) return;
      const rect = parentEl.getBoundingClientRect();
      pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!parentEl) return;
      const rect = parentEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      ripplesRef.current.push({ x, y, r: 8, alpha: 0.55 });
      if (!reducedMotion) {
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          const spd = 1 + Math.random() * 1.8;
          burstRef.current.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 2.5 + Math.random() * 2,
            alpha: 0.85,
            phase: 0,
            rot: 0,
            vRot: 0,
            life: 0,
            maxLife: 40 + Math.random() * 20,
          });
        }
      }
    };

    parentEl?.addEventListener('pointermove', onPointerMove, { passive: true });
    parentEl?.addEventListener('pointerleave', onPointerLeave, { passive: true });
    parentEl?.addEventListener('pointerdown', onPointerDown, { passive: true });

    // Seed gentle base particles
    const COUNT = 34;
    const particles: Particle[] = Array.from({ length: COUNT }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      size: 4 + Math.random() * 9,
      alpha: 0.16 + Math.random() * 0.38,
      phase: (i / COUNT) * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.02,
    }));

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      const t = frame * 0.016;
      const m = modeRef.current;
      const ink = colorRef.current;
      ctx.clearRect(0, 0, width, height);

      // Periodic ambient firework blooms for midnight / celebrate slides
      if ((m === 'fireworks' || m === 'celebrate') && !reducedMotion && frame % 110 === 0) {
        const fx = width * (0.18 + Math.random() * 0.64);
        const fy = height * (0.18 + Math.random() * 0.42);
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2;
          const spd = 1.2 + Math.random() * 2.2;
          burstRef.current.push({
            x: fx,
            y: fy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 2 + Math.random() * 2.4,
            alpha: 0.9,
            phase: 0,
            rot: 0,
            vRot: 0,
            life: 0,
            maxLife: 52 + Math.random() * 26,
          });
        }
      }

      // Draw gentle constellation connecting lines
      if (m === 'constellation') {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        for (let i = 0; i < 18; i++) {
          const a = particles[i];
          for (let j = i + 1; j < 18; j++) {
            const b = particles[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 150) {
              ctx.globalAlpha = (1 - dist / 150) * 0.24;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw rotating 12-month ring visualization for Slide 7
      if (m === 'months') {
        const cx = width * 0.78;
        const cy = height * 0.52;
        const ringR = Math.min(width, height) * 0.26;
        ctx.save();
        ctx.strokeStyle = ink;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2 + (reducedMotion ? 0 : t * 0.25);
          const px = cx + Math.cos(a) * ringR;
          const py = cy + Math.sin(a) * ringR;
          ctx.fillStyle = ink;
          ctx.globalAlpha = 0.35 + Math.sin(t * 2 + k) * 0.2;
          ctx.beginPath();
          ctx.arc(px, py, 5 + (k % 3), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Update & draw base particles
      ctx.fillStyle = ink;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          if (m === 'hearts' || m === 'heartsRise' || m === 'lanterns') {
            p.y -= 0.45 + (p.size / 22);
            p.x += Math.sin(t + p.phase) * 0.35;
          } else if (m === 'petals' || m === 'blossoms') {
            p.y += 0.55 + (p.size / 28);
            p.x += Math.sin(t * 0.9 + p.phase) * 0.65;
            p.rot += p.vRot;
          } else if (m === 'drift') {
            p.x += 0.45;
            p.y += 0.25;
          } else {
            p.x += p.vx + Math.sin(t + p.phase) * 0.16;
            p.y += p.vy + Math.cos(t * 0.8 + p.phase) * 0.16;
          }

          // Subtle interactive pointer attraction/ripple drift
          if (pointerRef.current.active) {
            const dx = pointerRef.current.x - p.x;
            const dy = pointerRef.current.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170 && dist > 8) {
              p.x -= (dx / dist) * 0.55;
              p.y -= (dy / dist) * 0.55;
            }
          }

          if (p.x < -30) p.x = width + 25;
          if (p.x > width + 30) p.x = -25;
          if (p.y < -30) p.y = height + 25;
          if (p.y > height + 30) p.y = -25;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha * (0.75 + Math.sin(t * 1.8 + p.phase) * 0.25);

        if (m === 'hearts' || m === 'heartsRise') {
          drawHeart(ctx, p.size * 1.15);
        } else if (m === 'petals' || m === 'blossoms') {
          drawPetal(ctx, p.size * 1.2);
        } else if (m === 'sparkles' || m === 'fireworks' || m === 'celebrate') {
          drawStar(ctx, p.size * 0.9);
        } else if (m === 'lanterns') {
          ctx.beginPath();
          ctx.roundRect(-p.size * 0.42, -p.size * 0.58, p.size * 0.84, p.size * 1.16, 4);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw click/tap ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.r += 3.2;
        rp.alpha *= 0.93;
        if (rp.alpha < 0.02) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = ink;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw firework/tap bursts
      for (let i = burstRef.current.length - 1; i >= 0; i--) {
        const b = burstRef.current[i];
        b.life = (b.life ?? 0) + 1;
        if (b.life >= (b.maxLife ?? 50)) {
          burstRef.current.splice(i, 1);
          continue;
        }
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.032; // soft gravity
        b.vx *= 0.985;
        const fade = 1 - b.life / (b.maxLife ?? 50);
        ctx.save();
        ctx.fillStyle = ink;
        ctx.globalAlpha = b.alpha * fade;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size * fade + 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      parentEl?.removeEventListener('pointermove', onPointerMove);
      parentEl?.removeEventListener('pointerleave', onPointerLeave);
      parentEl?.removeEventListener('pointerdown', onPointerDown);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}
