import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface ArenaCanvasHandle {
  emitBurst: (normX: number, normY: number, color: string, count?: number) => void;
  emitSlash: (normX: number, normY: number, color: string) => void;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface SlashWave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

const POOL_SIZE = 120;
const SLASH_POOL_SIZE = 8;

export const ArenaCanvas = forwardRef<ArenaCanvasHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>(
    Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#f59e0b',
    }))
  );
  const slashesRef = useRef<SlashWave[]>(
    Array.from({ length: SLASH_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 10,
      maxRadius: 90,
      life: 0,
      maxLife: 0.35,
      color: '#38bdf8',
    }))
  );
  const cursorRef = useRef(0);
  const slashCursorRef = useRef(0);

  useImperativeHandle(ref, () => ({
    emitBurst(normX: number, normY: number, color: string, count = 20) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const px = normX * w;
      const py = normY * h;
      const pool = particlesRef.current;

      for (let i = 0; i < count; i++) {
        const idx = cursorRef.current % POOL_SIZE;
        cursorRef.current++;
        const p = pool[idx];
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 110 + Math.random() * 240;
        p.active = true;
        p.x = px;
        p.y = py;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 40;
        p.life = 0;
        p.maxLife = 0.45 + Math.random() * 0.3;
        p.size = 2.5 + Math.random() * 3.5;
        p.color = color;
      }
    },
    emitSlash(normX: number, normY: number, color: string) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const pool = slashesRef.current;
      const idx = slashCursorRef.current % SLASH_POOL_SIZE;
      slashCursorRef.current++;
      const s = pool[idx];
      s.active = true;
      s.x = normX * w;
      s.y = normY * h;
      s.radius = 12;
      s.maxRadius = 110;
      s.life = 0;
      s.maxLife = 0.32;
      s.color = color;
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const slashes = slashesRef.current;
      for (let i = 0; i < SLASH_POOL_SIZE; i++) {
        const s = slashes[i];
        if (!s.active) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }
        const progress = s.life / s.maxLife;
        const r = s.radius + (s.maxRadius - s.radius) * (1 - Math.pow(1 - progress, 3));
        ctx.save();
        ctx.globalAlpha = 1 - progress;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 4 * (1 - progress);
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const pool = particlesRef.current;
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.vy += 320 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="arena-fx-canvas"
      className="pointer-events-none absolute inset-0 h-full w-full z-20"
    />
  );
});

ArenaCanvas.displayName = 'ArenaCanvas';
