import { useEffect, useRef } from "react";

export interface AuroraFieldProps {
  /** Animation speed multiplier. 0 = still. */
  speed?: number;
  /** Glow intensity, 0–1. */
  intensity?: number;
  /** Base hue (0–360) the palette drifts around. */
  hue?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * AuroraField — a slow, breathing aurora rendered on canvas.
 * Pauses when offscreen or when the tab is hidden; renders one static
 * frame under prefers-reduced-motion. Fills its parent (position it
 * absolutely behind hero content).
 */
export function AuroraField({
  speed = 1,
  intensity = 0.8,
  hue = 140,
  className,
  style,
}: AuroraFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motion.matches;
    let raf = 0;
    let running = false;
    let visible = false;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced || speed === 0) draw(4000);
    };

    // Three drifting radial blooms on slow Lissajous paths + a grain of
    // vertical light streaks. Cheap: no per-pixel work.
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const tt = t * 0.00008 * Math.max(speed, 0.0001);
      const blooms = [
        { x: 0.28 + 0.16 * Math.sin(tt * 1.7), y: 0.32 + 0.12 * Math.cos(tt * 1.3), r: 0.62, dh: 0 },
        { x: 0.72 + 0.14 * Math.cos(tt * 1.1 + 2), y: 0.24 + 0.16 * Math.sin(tt * 1.5 + 1), r: 0.55, dh: 55 },
        { x: 0.52 + 0.2 * Math.sin(tt * 0.9 + 4), y: 0.78 + 0.1 * Math.cos(tt * 1.9), r: 0.7, dh: -45 },
      ];
      ctx.globalCompositeOperation = "lighter";
      for (const b of blooms) {
        const radius = Math.max(w, h) * b.r;
        const g = ctx.createRadialGradient(b.x * w, b.y * h, 0, b.x * w, b.y * h, radius);
        const a = 0.34 * intensity;
        g.addColorStop(0, `hsla(${hue + b.dh}, 90%, 62%, ${a})`);
        g.addColorStop(0.55, `hsla(${hue + b.dh}, 85%, 45%, ${a * 0.38})`);
        g.addColorStop(1, "hsla(0, 0%, 0%, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (t: number) => {
      draw(t);
      if (running) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || speed === 0 || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    const onMotion = () => {
      reduced = motion.matches;
      if (reduced) {
        stop();
        draw(4000);
      } else {
        start();
      }
    };
    motion.addEventListener("change", onMotion);
    resize();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      motion.removeEventListener("change", onMotion);
    };
  }, [speed, intensity, hue]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", ...style }}
    />
  );
}

export default AuroraField;
