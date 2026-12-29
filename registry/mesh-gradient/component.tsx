import { useEffect, useRef } from "react";

export interface MeshGradientProps {
  /** Drift speed multiplier. 0 renders a static mesh. */
  speed?: number;
  /** Vertex displacement amount (0–1). */
  warp?: number;
  /** Base accent hue (0–360). */
  hue?: number;
  /** Draw subtle deformed mesh isolines over the gradient surface. */
  wireframe?: boolean;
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
 * MeshGradient — warping control-point color mesh on canvas with
 * optional subtle topographic isolines. Adapts to dark and light themes,
 * pauses offscreen, and renders one still frame under reduced motion.
 */
export function MeshGradient({
  speed = 1,
  warp = 0.55,
  hue = 96,
  wireframe = false,
  className,
  style,
}: MeshGradientProps) {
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeWarp = Math.max(0, Math.min(1, Number.isFinite(warp) ? warp : 0.55));
    const safeHue = ((Number.isFinite(hue) ? hue : 96) % 360 + 360) % 360;

    const cols = 5;
    const rows = 4;

    const nodePos = (c: number, r: number, t: number) => {
      const bx = c / (cols - 1);
      const by = r / (rows - 1);
      const edgeX = c === 0 || c === cols - 1 ? 0 : 1;
      const edgeY = r === 0 || r === rows - 1 ? 0 : 1;
      const phase = c * 1.37 + r * 2.11;
      const dx = Math.sin(t * 1.15 + phase) * 0.14 * safeWarp * edgeX;
      const dy = Math.cos(t * 0.92 + phase * 1.3) * 0.16 * safeWarp * edgeY;
      return { x: (bx + dx) * w, y: (by + dy) * h };
    };

    const draw = (timeMs: number) => {
      const t = timeMs * 0.00065 * safeSpeed;

      // Base surface fill
      ctx.fillStyle = light ? `hsl(${safeHue - 10}, 28%, 93%)` : `hsl(${safeHue + 22}, 32%, 7%)`;
      ctx.fillRect(0, 0, w, h);

      // Control nodes radiate overlapping elliptical mesh patches
      const maxDim = Math.max(w, h);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = nodePos(c, r, t);
          const idx = r * cols + c;
          const dh = ((idx * 29) % 76) - 34;
          const hVal = (safeHue + dh + 360) % 360;
          const rad = maxDim * (0.42 + ((idx * 17) % 19) * 0.012);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);

          if (light) {
            const lum = idx % 3 === 0 ? 64 : idx % 2 === 0 ? 74 : 82;
            g.addColorStop(0, `hsla(${hVal}, 68%, ${lum}%, 0.52)`);
            g.addColorStop(0.6, `hsla(${hVal}, 54%, ${lum + 8}%, 0.2)`);
            g.addColorStop(1, "hsla(0, 0%, 100%, 0)");
          } else {
            const lum = idx % 3 === 0 ? 52 : idx % 2 === 0 ? 38 : 26;
            const alpha = idx % 3 === 0 ? 0.34 : 0.28;
            g.addColorStop(0, `hsla(${hVal}, 82%, ${lum}%, ${alpha})`);
            g.addColorStop(0.6, `hsla(${hVal}, 72%, ${Math.max(14, lum - 12)}%, ${alpha * 0.42})`);
            g.addColorStop(1, "hsla(0, 0%, 0%, 0)");
          }
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
      }

      // Optional subtle deformed spline wireframe
      if (wireframe) {
        ctx.strokeStyle = light
          ? `hsla(${safeHue}, 45%, 24%, 0.16)`
          : `hsla(${safeHue}, 85%, 74%, 0.16)`;
        ctx.lineWidth = 1;

        for (let r = 0; r < rows; r++) {
          ctx.beginPath();
          for (let c = 0; c < cols; c++) {
            const p = nodePos(c, r, t);
            if (c === 0) ctx.moveTo(p.x, p.y);
            else {
              const prev = nodePos(c - 1, r, t);
              const mx = (prev.x + p.x) * 0.5;
              const my = (prev.y + p.y) * 0.5;
              ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
              if (c === cols - 1) ctx.lineTo(p.x, p.y);
            }
          }
          ctx.stroke();
        }

        for (let c = 0; c < cols; c++) {
          ctx.beginPath();
          for (let r = 0; r < rows; r++) {
            const p = nodePos(c, r, t);
            if (r === 0) ctx.moveTo(p.x, p.y);
            else {
              const prev = nodePos(c, r - 1, t);
              const mx = (prev.x + p.x) * 0.5;
              const my = (prev.y + p.y) * 0.5;
              ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
              if (r === rows - 1) ctx.lineTo(p.x, p.y);
            }
          }
          ctx.stroke();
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
      draw(3600);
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
      if (!running) draw(3600);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(3600);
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
  }, [speed, warp, hue, wireframe]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default MeshGradient;
