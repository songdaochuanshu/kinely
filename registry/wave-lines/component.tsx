import { useEffect, useRef } from "react";

export interface WaveLinesProps {
  /** Number of layered contour lines. */
  lines?: number;
  /** Vertical wave amplitude in px. */
  amplitude?: number;
  /** Flow speed multiplier. 0 = static contours. */
  speed?: number;
  /** Accent hue (0–360). */
  hue?: number;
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
  return 0.2126 * Number(m[0]) + 0.7152 * Number(m[1]) + 0.0722 * Number(m[2]) < 128;
}

/**
 * WaveLines — multi-layer harmonic contour lines flowing smoothly across
 * canvas with progressive phase offset. Adapts to dark and light themes,
 * pauses offscreen, and renders a sculpted static frame under
 * prefers-reduced-motion.
 */
export function WaveLines({
  lines = 13,
  amplitude = 34,
  speed = 1,
  hue = 92,
  className,
  style,
}: WaveLinesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    const safeLines = Math.max(3, Math.min(30, Math.round(Number.isFinite(lines) ? lines : 13)));
    const safeAmp = Math.max(0, Math.min(96, Number.isFinite(amplitude) ? amplitude : 34));
    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeHue = ((Number.isFinite(hue) ? hue : 92) % 360 + 360) % 360;

    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = timeMs * 0.0011 * safeSpeed;
      const stepX = Math.max(8, Math.floor(w / 96));
      const bandHeight = h * 0.52;
      const startY = (h - bandHeight) * 0.5;

      for (let i = 0; i < safeLines; i++) {
        const frac = safeLines === 1 ? 0.5 : i / (safeLines - 1);
        const baseY = startY + frac * bandHeight;
        const phase = i * 0.34;
        const centerWeight = 1 - Math.abs(frac - 0.5) * 1.55;
        const alpha = Math.max(0.12, 0.18 + centerWeight * 0.62);
        const dh = (frac - 0.5) * 34;

        ctx.beginPath();
        for (let x = 0; x <= w + stepX; x += stepX) {
          const nx = x / Math.max(1, w);
          // Pinch slightly near left/right edges for clean framing
          const envelope = 0.35 + 0.65 * Math.sin(Math.min(1, Math.max(0, nx)) * Math.PI);
          const y1 = Math.sin(nx * 5.6 + t + phase) * safeAmp * 0.68;
          const y2 = Math.cos(nx * 9.2 - t * 0.72 + phase * 1.4) * safeAmp * 0.32;
          const y = baseY + (y1 + y2) * envelope;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = light
          ? `hsla(${safeHue + dh}, 68%, ${32 + (1 - frac) * 10}%, ${alpha.toFixed(3)})`
          : `hsla(${safeHue + dh}, 88%, ${56 + centerWeight * 18}%, ${alpha.toFixed(3)})`;
        ctx.lineWidth = i === Math.floor(safeLines / 2) ? 2 : 1.25;
        ctx.stroke();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(2800);
    };

    const loop = (now: number) => {
      draw(now);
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
      if (!running) draw(2800);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(2800);
      } else {
        start();
      }
    };

    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMotion);

    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMotion);
    };
  }, [lines, amplitude, speed, hue]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default WaveLines;
