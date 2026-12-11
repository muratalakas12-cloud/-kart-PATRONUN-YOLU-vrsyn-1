import { useEffect, useRef } from 'react';

export interface ConfettiBurstEvent {
  id: string;
  intensity: 'sparkle' | 'mega';
}

interface ConfettiBurstProps {
  burst: ConfettiBurstEvent | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  life: number;
  maxLife: number;
  shape: 'rect' | 'circle';
}

const CONFETTI_COLORS = [
  '#FBBF24', // Gold
  '#F97316', // Coral Orange
  '#10B981', // Emerald
  '#38BDF8', // Sky
  '#FB7185', // Rose
  '#FFFDF7', // Cream
  '#A78BFA', // Soft Violet
];

export function ConfettiBurst({ burst }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!burst) return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnWave = (count: number, originXRatio: number, originYRatio: number, spreadAngle: number, baseAngle: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * spreadAngle;
        const speed = (burst.intensity === 'mega' ? 9 : 7) + Math.random() * 9;
        particlesRef.current.push({
          x: w * originXRatio + (Math.random() - 0.5) * 40,
          y: h * originYRatio + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: 7 + Math.random() * 6,
          h: 5 + Math.random() * 5,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.22,
          tiltAngle: Math.random() * Math.PI,
          tiltSpeed: 0.08 + Math.random() * 0.12,
          life: 0,
          maxLife: burst.intensity === 'mega' ? 140 + Math.random() * 40 : 105 + Math.random() * 30,
          shape: Math.random() < 0.22 ? 'circle' : 'rect',
        });
      }
    };

    if (burst.intensity === 'mega') {
      spawnWave(38, 0.18, 0.72, 0.9, -Math.PI * 0.34);
      spawnWave(38, 0.82, 0.72, 0.9, -Math.PI * 0.66);
      spawnWave(28, 0.5, 0.22, Math.PI * 1.4, Math.PI * 0.5);
    } else {
      spawnWave(26, 0.3, 0.65, 0.9, -Math.PI * 0.4);
      spawnWave(26, 0.7, 0.65, 0.9, -Math.PI * 0.6);
    }

    let secondaryTimer: number | null = null;
    if (burst.intensity === 'mega') {
      secondaryTimer = window.setTimeout(() => {
        spawnWave(32, 0.5, 0.42, Math.PI * 1.8, -Math.PI * 0.5);
      }, 220);
    }

    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife || p.y > h + 40) continue;

        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.28; // gravity
        p.x += p.vx + Math.sin(p.life * 0.08) * 0.6;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.tiltAngle += p.tiltSpeed;

        const fadeStart = p.maxLife * 0.7;
        const alpha =
          p.life > fadeStart
            ? Math.max(0, 1 - (p.life - fadeStart) / (p.maxLife - fadeStart))
            : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tiltAngle))));
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
        next.push(p);
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafRef.current = null;
      }
    };

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      if (secondaryTimer !== null) window.clearTimeout(secondaryTimer);
    };
  }, [burst]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 w-full h-full"
    />
  );
}
