import { useEffect, useRef } from "react";

export interface SpotlightHeroProps {
  /** Number of overhead volumetric light cones (1–3). */
  beams?: number;
  /** Cone spread width ratio (0.15–0.65). */
  spread?: number;
  /** Beam brightness intensity (0.2–1). */
  intensity?: number;
  /** Beam hue (0–360). */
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
 * SpotlightHero — overhead volumetric stage spotlight cones that track
 * the pointer smoothly across the hero floor (or pan gently when idle),
 * illuminating suspended dust motes. Pauses offscreen and holds still
 * under prefers-reduced-motion.
 */
export function SpotlightHero({
  beams = 2,
  spread = 0.36,
  intensity = 0.8,
  hue = 88,
  className,
  style,
}: SpotlightHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0.5, y: 0.78, active: false });
  const smoothRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.78 });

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

    const safeBeams = Math.max(1, Math.min(3, Math.round(Number.isFinite(beams) ? beams : 2)));
    const safeSpread = Math.max(0.12, Math.min(0.75, Number.isFinite(spread) ? spread : 0.36));
    const safeInt = Math.max(0.15, Math.min(1, Number.isFinite(intensity) ? intensity : 0.8));
    const safeHue = ((Number.isFinite(hue) ? hue : 88) % 360 + 360) % 360;

    // Deterministic suspended stage dust motes
    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 37 + 13) % 97) / 97,
      y: ((i * 53 + 29) % 89) / 89,
      r: 1 + (i % 3) * 0.65,
      p: i * 0.8,
    }));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      let tx = 0.5;
      let ty = 0.82;
      if (targetRef.current.active && !reduced) {
        tx = targetRef.current.x;
        ty = Math.max(0.35, targetRef.current.y);
      } else if (!reduced) {
        tx = 0.5 + 0.22 * Math.sin(t * 0.00075);
        ty = 0.8 + 0.06 * Math.cos(t * 0.0011);
      }

      smoothRef.current.x += (tx - smoothRef.current.x) * 0.08;
      smoothRef.current.y += (ty - smoothRef.current.y) * 0.08;

      const fx = smoothRef.current.x * w;
      const fy = smoothRef.current.y * h;
      const coneHalfW = w * safeSpread * 0.5;

      ctx.globalCompositeOperation = light ? "source-over" : "lighter";

      for (let b = 0; b < safeBeams; b++) {
        const emitterX =
          safeBeams === 1
            ? w * 0.5
            : w * (0.22 + (b / (safeBeams - 1)) * 0.56);
        const emitterY = -18;
        const aimX = fx + (b - (safeBeams - 1) * 0.5) * 44;
        const aimY = fy;
        const bHue = (safeHue + b * 16) % 360;

        const g = ctx.createLinearGradient(emitterX, 0, aimX, aimY);
        const a0 = (light ? 0.26 : 0.34) * safeInt;
        g.addColorStop(
          0,
          light ? `hsla(${bHue}, 75%, 36%, ${a0})` : `hsla(${bHue}, 94%, 70%, ${a0})`,
        );
        g.addColorStop(
          0.68,
          light ? `hsla(${bHue}, 68%, 42%, ${a0 * 0.42})` : `hsla(${bHue}, 88%, 58%, ${a0 * 0.4})`,
        );
        g.addColorStop(1, `hsla(${bHue}, 80%, 50%, 0)`);

        ctx.beginPath();
        ctx.moveTo(emitterX - 10, emitterY);
        ctx.lineTo(emitterX + 10, emitterY);
        ctx.lineTo(aimX + coneHalfW, h + 20);
        ctx.lineTo(aimX - coneHalfW, h + 20);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
      }

      // Elliptical focal floor pool
      const poolR = Math.max(80, coneHalfW * 1.15);
      const pool = ctx.createRadialGradient(fx, fy, 0, fx, fy, poolR);
      pool.addColorStop(
        0,
        light
          ? `hsla(${safeHue}, 76%, 38%, ${0.24 * safeInt})`
          : `hsla(${safeHue}, 95%, 68%, ${0.28 * safeInt})`,
      );
      pool.addColorStop(1, "hsla(0, 0%, 0%, 0)");
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(1.4, 0.48);
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(0, 0, poolR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Suspended motes brighten when inside the beam cone
      for (const m of motes) {
        const mx = ((m.x + (reduced ? 0 : Math.sin(t * 0.0004 + m.p) * 0.025) + 1) % 1) * w;
        const my = ((m.y - (reduced ? 0 : (t * 0.000018) % 1) + 1) % 1) * h;
        const dist = Math.abs(mx - fx);
        const inside = Math.max(0, 1 - dist / Math.max(1, coneHalfW * 1.2));
        if (inside > 0.08) {
          ctx.fillStyle = light
            ? `hsla(${safeHue}, 72%, 30%, ${(inside * 0.55 * safeInt).toFixed(3)})`
            : `hsla(${safeHue}, 94%, 76%, ${(inside * 0.72 * safeInt).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(mx, my, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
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
      draw(2100);
    };

    const loop = (now: number) => {
      draw(now);
      if (running) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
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
      if (!running) draw(2100);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      targetRef.current = {
        x: Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / Math.max(1, rect.width))),
        y: Math.max(0.2, Math.min(0.95, (e.clientY - rect.top) / Math.max(1, rect.height))),
        active: true,
      };
    };
    const onLeave = () => {
      targetRef.current.active = false;
    };
    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        smoothRef.current = { x: 0.5, y: 0.8 };
        draw(2100);
      } else {
        start();
      }
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMotion);

    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMotion);
    };
  }, [beams, spread, intensity, hue]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default SpotlightHero;
