import { useEffect, useRef } from "react";

export interface OrbitRingsProps {
  /** Number of concentric orbital tracks. */
  rings?: number;
  /** Angular rotation speed multiplier. 0 = static astrolabe frame. */
  speed?: number;
  /** Perspective vertical compression, 0 (circle) to 0.75 (tilted disc). */
  tilt?: number;
  /** Accent hue (0–360) for active arcs and orbital nodes. */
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
 * OrbitRings — concentric precision orbital tracks with sweeping
 * luminous arcs and orbiting satellite nodes. Adapts automatically to
 * light and dark themes, pauses offscreen, and freezes cleanly under
 * prefers-reduced-motion.
 */
export function OrbitRings({
  rings = 5,
  speed = 1,
  tilt = 0.42,
  hue = 88,
  className,
  style,
}: OrbitRingsProps) {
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

    const safeRings = Math.max(1, Math.min(12, Math.round(Number.isFinite(rings) ? rings : 5)));
    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeTilt = Math.max(0, Math.min(0.8, Number.isFinite(tilt) ? tilt : 0.42));
    const safeHue = ((Number.isFinite(hue) ? hue : 88) % 360 + 360) % 360;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.52;
      const maxR = Math.min(w * 0.44, h * (0.44 / Math.max(0.32, 1 - safeTilt * 0.65)));
      const minR = Math.max(24, maxR * 0.24);
      const scaleY = 1 - safeTilt;

      // Soft focal ambient halo at center
      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.55);
      if (light) {
        coreGlow.addColorStop(0, `hsla(${safeHue}, 65%, 45%, 0.16)`);
        coreGlow.addColorStop(1, "hsla(0, 0%, 0%, 0)");
      } else {
        coreGlow.addColorStop(0, `hsla(${safeHue}, 90%, 60%, 0.18)`);
        coreGlow.addColorStop(1, "hsla(0, 0%, 0%, 0)");
      }
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, w, h);

      // Center precision crosshair
      ctx.strokeStyle = light
        ? `hsla(${safeHue}, 45%, 24%, 0.25)`
        : `hsla(${safeHue}, 75%, 72%, 0.28)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx, cy + 8);
      ctx.stroke();

      for (let i = 0; i < safeRings; i++) {
        const frac = safeRings === 1 ? 0.5 : i / (safeRings - 1);
        const rx = minR + frac * (maxR - minR);
        const ry = rx * scaleY;
        const dir = i % 2 === 0 ? 1 : -1;
        const omega = (0.38 - frac * 0.22) * dir;
        const angle = i * 1.45 + t * 0.0009 * safeSpeed * omega;

        // Dashed/solid orbital track
        ctx.save();
        ctx.beginPath();
        if (i % 2 === 1) ctx.setLineDash([4, 6]);
        ctx.ellipse(cx, cy, rx, ry, -0.14, 0, Math.PI * 2);
        ctx.strokeStyle = light
          ? `hsla(${safeHue}, 36%, 24%, ${0.14 + (1 - frac) * 0.1})`
          : `hsla(${safeHue}, 65%, 75%, ${0.12 + (1 - frac) * 0.12})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Sweeping luminous arc segment on the rotated ellipse
        const tiltRot = -0.14;
        const arcLen = 0.65 + (i % 3) * 0.25;
        const steps = 22;
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const a = angle - dir * arcLen * (1 - s / steps);
          const lx = Math.cos(a) * rx;
          const ly = Math.sin(a) * ry;
          const px = cx + lx * Math.cos(tiltRot) - ly * Math.sin(tiltRot);
          const py = cy + lx * Math.sin(tiltRot) + ly * Math.cos(tiltRot);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = light
          ? `hsla(${safeHue}, 72%, 34%, ${0.42 + (1 - frac) * 0.36})`
          : `hsla(${safeHue}, 92%, 68%, ${0.45 + (1 - frac) * 0.42})`;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.stroke();

        // Primary satellite node + opposite dim counterweight
        const nodes = [
          { a: angle, r: 3.4 + (1 - frac) * 1.4, primary: true },
          { a: angle + Math.PI, r: 2, primary: false },
        ];
        for (const n of nodes) {
          const lx = Math.cos(n.a) * rx;
          const ly = Math.sin(n.a) * ry;
          const px = cx + lx * Math.cos(tiltRot) - ly * Math.sin(tiltRot);
          const py = cy + lx * Math.sin(tiltRot) + ly * Math.cos(tiltRot);

          if (n.primary) {
            const halo = ctx.createRadialGradient(px, py, 0, px, py, n.r * 3.8);
            halo.addColorStop(
              0,
              light ? `hsla(${safeHue}, 75%, 36%, 0.45)` : `hsla(${safeHue}, 95%, 72%, 0.55)`,
            );
            halo.addColorStop(1, "hsla(0, 0%, 0%, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(px, py, n.r * 3.8, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = n.primary
            ? light
              ? `hsl(${safeHue}, 74%, 30%)`
              : `hsl(${safeHue}, 92%, 74%)`
            : light
              ? `hsla(${safeHue}, 40%, 28%, 0.42)`
              : `hsla(${safeHue}, 70%, 75%, 0.4)`;
          ctx.beginPath();
          ctx.arc(px, py, n.r, 0, Math.PI * 2);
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
      draw(5200);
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
      if (!running) draw(5200);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(5200);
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
  }, [rings, speed, tilt, hue]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default OrbitRings;
