import { useEffect, useRef } from "react";

export interface DotGridWaveProps {
  /** Distance between grid dots in px. */
  spacing?: number;
  /** Vertical wave amplitude in px. */
  amplitude?: number;
  /** Wave speed multiplier. 0 renders a static frame. */
  speed?: number;
  /** Accent hue (0–360) for wave crests. */
  hue?: number;
  /** Base dot radius in px. */
  dotSize?: number;
  /** Subtle pointer ripple on desktop hover. */
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

function isLightSurface(el: HTMLElement): boolean {
  const theme = document.documentElement.dataset.theme;
  if (theme === "light") return true;
  if (theme === "dark") return false;
  const color = getComputedStyle(el).color;
  const m = color.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return false;
  const lum = 0.2126 * Number(m[0]) + 0.7152 * Number(m[1]) + 0.0722 * Number(m[2]);
  return lum < 128;
}

/**
 * DotGridWave — a canvas lattice of dots animated by interfering
 * harmonic wave fronts. Crests bloom with accent color; pointer adds a
 * gentle local ripple. Pauses offscreen and renders a sculpted still
 * frame under prefers-reduced-motion.
 */
export function DotGridWave({
  spacing = 26,
  amplitude = 14,
  speed = 1,
  hue = 92,
  dotSize = 2.1,
  interactive = true,
  className,
  style,
}: DotGridWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    let light = isLightSurface(canvas);
    let raf = 0;
    let running = false;
    let visible = true;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const safeSpacing = Math.max(12, Number.isFinite(spacing) ? spacing : 26);
    const safeAmp = Math.max(0, Math.min(60, Number.isFinite(amplitude) ? amplitude : 14));
    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeHue = ((Number.isFinite(hue) ? hue : 92) % 360 + 360) % 360;
    const safeDot = Math.max(0.8, Math.min(6, Number.isFinite(dotSize) ? dotSize : 2.1));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const time = t * 0.0014 * safeSpeed;
      const cols = Math.ceil(w / safeSpacing) + 2;
      const rows = Math.ceil(h / safeSpacing) + 2;
      const offsetX = (w - (cols - 1) * safeSpacing) * 0.5;
      const offsetY = (h - (rows - 1) * safeSpacing) * 0.5;
      const ptr = pointerRef.current;

      for (let r = 0; r < rows; r++) {
        const gy = offsetY + r * safeSpacing;
        for (let c = 0; c < cols; c++) {
          const gx = offsetX + c * safeSpacing;
          const nx = gx / Math.max(w, 1);
          const ny = gy / Math.max(h, 1);

          // Dual interfering wave fronts for organic topography
          const w1 = Math.sin(nx * 7.2 - time * 1.15 + ny * 2.4);
          const w2 = Math.cos(ny * 5.8 + time * 0.85 - nx * 3.1);
          let wave = (w1 * 0.62 + w2 * 0.38); // roughly [-1, 1]

          // Optional gentle pointer impulse
          if (interactive && !reduced && ptr.active) {
            const dx = gx - ptr.x;
            const dy = gy - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 140) {
              const falloff = 1 - dist / 140;
              wave += Math.sin(dist * 0.06 - time * 3.2) * falloff * falloff * 0.85;
            }
          }

          const clamped = Math.max(-1, Math.min(1, wave));
          const norm = (clamped + 1) * 0.5; // 0..1
          const y = gy - clamped * safeAmp;
          const radius = safeDot * (0.55 + norm * 1.05);

          if (light) {
            const lightness = 44 - norm * 18;
            const alpha = 0.2 + norm * 0.68;
            ctx.fillStyle = `hsla(${safeHue}, ${48 + norm * 32}%, ${lightness}%, ${alpha})`;
          } else {
            const lightness = 42 + norm * 34;
            const alpha = 0.16 + norm * 0.76;
            ctx.fillStyle = `hsla(${safeHue}, ${55 + norm * 35}%, ${lightness}%, ${alpha})`;
          }

          ctx.beginPath();
          ctx.arc(gx, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(2400);
    };

    const loop = (t: number) => {
      draw(t);
      if (running) raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduced || safeSpeed === 0 || !visible || document.hidden) return;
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

    const mo = new MutationObserver(() => {
      light = isLightSurface(canvas);
      if (!running) draw(2400);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(2400);
      } else {
        start();
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!interactive || e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMotion);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMotion);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [spacing, amplitude, speed, hue, dotSize, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default DotGridWave;
