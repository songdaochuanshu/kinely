import { useEffect, useRef } from "react";

export interface AuroraRibbonsProps {
  /** Number of distinct silk aurora curtains. */
  ribbons?: number;
  /** Sway speed multiplier. 0 = static curtains. */
  speed?: number;
  /** Base palette hue (0–360). */
  hue?: number;
  /** Vertical curtain drop height in px. */
  curtainHeight?: number;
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
 * AuroraRibbons — distinct silk-like aurora curtains (sharp luminous
 * spine + vertical fade veil, unlike diffuse fog fields) swaying across
 * canvas. Pauses offscreen and renders statically under reduced motion.
 */
export function AuroraRibbons({
  ribbons = 4,
  speed = 1,
  hue = 118,
  curtainHeight = 74,
  className,
  style,
}: AuroraRibbonsProps) {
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

    const safeCount = Math.max(1, Math.min(8, Math.round(Number.isFinite(ribbons) ? ribbons : 4)));
    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeHue = ((Number.isFinite(hue) ? hue : 118) % 360 + 360) % 360;
    const safeCurtain = Math.max(24, Math.min(180, Number.isFinite(curtainHeight) ? curtainHeight : 74));

    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = timeMs * 0.00085 * safeSpeed;
      const cols = Math.max(36, Math.floor(w / 14));
      const dx = w / cols;

      ctx.globalCompositeOperation = light ? "source-over" : "lighter";

      for (let r = 0; r < safeCount; r++) {
        const frac = safeCount === 1 ? 0.5 : r / (safeCount - 1);
        const baseY = h * (0.34 + frac * 0.34);
        const rHue = (safeHue + (r - 1.5) * 22 + 360) % 360;
        const phase = r * 1.65;
        const pts: { x: number; y: number }[] = [];

        for (let i = 0; i <= cols; i++) {
          const x = i * dx;
          const nx = i / cols;
          const y =
            baseY +
            Math.sin(nx * 4.4 + t * (0.9 + r * 0.14) + phase) * (22 + r * 6) +
            Math.cos(nx * 8.2 - t * 0.65 + phase * 1.7) * 11;
          pts.push({ x, y });
        }

        // Filled upward aurora veil above the ribbon spine
        const minY = Math.min(...pts.map((p) => p.y)) - safeCurtain;
        const maxY = Math.max(...pts.map((p) => p.y)) + 8;
        const veil = ctx.createLinearGradient(0, minY, 0, maxY);
        if (light) {
          veil.addColorStop(0, `hsla(${rHue}, 65%, 45%, 0)`);
          veil.addColorStop(0.65, `hsla(${rHue}, 68%, 42%, 0.14)`);
          veil.addColorStop(1, `hsla(${rHue}, 76%, 34%, 0.34)`);
        } else {
          veil.addColorStop(0, `hsla(${rHue}, 90%, 62%, 0)`);
          veil.addColorStop(0.65, `hsla(${rHue}, 88%, 56%, 0.14)`);
          veil.addColorStop(1, `hsla(${rHue}, 94%, 68%, 0.38)`);
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y - safeCurtain);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y - safeCurtain * (0.72 + 0.28 * Math.sin(i * 0.25 + t)));
        }
        for (let i = pts.length - 1; i >= 0; i--) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
        ctx.fillStyle = veil;
        ctx.fill();

        // Crisp luminous bottom spine edge
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
          else ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = light
          ? `hsla(${rHue}, 76%, 30%, 0.62)`
          : `hsla(${rHue}, 95%, 74%, 0.72)`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(4100);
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
      if (!running) draw(4100);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(4100);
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
  }, [ribbons, speed, hue, curtainHeight]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default AuroraRibbons;
