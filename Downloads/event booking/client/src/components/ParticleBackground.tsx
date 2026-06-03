import { useRef, useEffect, useCallback } from "react";

interface Particle {
  x: number;
  y: number;
  radius: number;
  color: string;
  speedY: number;
  swayAmplitude: number;
  swayFrequency: number;
  phase: number;
  opacity: number;
}

interface EqBar {
  x: number;
  width: number;
  targetHeight: number;
  currentHeight: number;
  color: string;
  nextChangeAt: number;
}

const NEON_COLORS = [
  "rgba(168, 85, 247,",   // purple
  "rgba(59, 130, 246,",    // blue
  "rgba(34, 211, 238,",    // cyan
  "rgba(236, 72, 153,",    // pink
  "rgba(139, 92, 246,",    // violet
];

const EQ_COLORS = [
  "rgba(168, 85, 247,",
  "rgba(59, 130, 246,",
  "rgba(34, 211, 238,",
  "rgba(139, 92, 246,",
];

const PARTICLE_COUNT = 60;
const EQ_BAR_COUNT = 24;

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const barsRef = useRef<EqBar[]>([]);
  const timeRef = useRef(0);

  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        radius: Math.random() * 2.5 + 0.5,
        color: NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)],
        speedY: Math.random() * 0.3 + 0.1,
        swayAmplitude: Math.random() * 30 + 10,
        swayFrequency: Math.random() * 0.002 + 0.001,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.6 + 0.2,
      });
    }
    particlesRef.current = particles;
  }, []);

  const initBars = useCallback((w: number, h: number) => {
    const bars: EqBar[] = [];
    const totalWidth = w * 0.6;
    const startX = (w - totalWidth) / 2;
    const barWidth = totalWidth / EQ_BAR_COUNT - 3;

    for (let i = 0; i < EQ_BAR_COUNT; i++) {
      bars.push({
        x: startX + i * (barWidth + 3),
        width: barWidth,
        targetHeight: Math.random() * (h * 0.12) + 10,
        currentHeight: 10,
        color: EQ_COLORS[Math.floor(Math.random() * EQ_COLORS.length)],
        nextChangeAt: Date.now() + Math.random() * 500,
      });
    }
    barsRef.current = bars;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * window.devicePixelRatio;
      canvas.height = h * window.devicePixelRatio;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      initParticles(w, h);
      initBars(w, h);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      timeRef.current += 1;
      ctx.clearRect(0, 0, w, h);

      // Draw particles
      const particles = particlesRef.current;
      for (const p of particles) {
        p.y -= p.speedY;
        const swayX =
          Math.sin(timeRef.current * p.swayFrequency * 60 + p.phase) *
          p.swayAmplitude *
          0.02;
        p.x += swayX;

        // Twinkle effect
        const twinkle =
          0.5 + 0.5 * Math.sin(timeRef.current * 0.03 + p.phase);
        const alpha = p.opacity * (0.5 + twinkle * 0.5);

        // Wrap around
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        // Glow
        const gradient = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          p.radius * 4,
        );
        gradient.addColorStop(0, `${p.color} ${alpha})`);
        gradient.addColorStop(1, `${p.color} 0)`);
        ctx.beginPath();
        ctx.fillStyle = gradient;
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.fillStyle = `${p.color} ${alpha})`;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw equalizer bars
      const now = Date.now();
      const bars = barsRef.current;
      for (const bar of bars) {
        // Smoothly interpolate towards target
        bar.currentHeight += (bar.targetHeight - bar.currentHeight) * 0.08;

        // Pick new random target periodically
        if (now > bar.nextChangeAt) {
          bar.targetHeight = Math.random() * (h * 0.15) + 8;
          bar.nextChangeAt = now + Math.random() * 400 + 100;
        }

        const bh = bar.currentHeight;
        const by = h - bh;

        // Bar gradient
        const barGrad = ctx.createLinearGradient(bar.x, h, bar.x, by);
        barGrad.addColorStop(0, `${bar.color} 0.25)`);
        barGrad.addColorStop(0.5, `${bar.color} 0.12)`);
        barGrad.addColorStop(1, `${bar.color} 0.02)`);

        ctx.beginPath();
        ctx.fillStyle = barGrad;
        ctx.roundRect(bar.x, by, bar.width, bh, [2, 2, 0, 0]);
        ctx.fill();

        // Bright tip
        ctx.beginPath();
        ctx.fillStyle = `${bar.color} 0.5)`;
        ctx.roundRect(bar.x, by, bar.width, 2, [1, 1, 0, 0]);
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    animationRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [initParticles, initBars]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
