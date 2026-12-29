import { useEffect, useRef } from "react";

export type StarfieldDirection = "drift" | "warp" | "rise";

export interface StarfieldDriftProps {
  /** Number of dust / star particles. */
  count?: number;
  /** Velocity multiplier. 0 renders a serene static starfield. */
  speed?: number;
  /** Motion vector: diagonal drift, radial warp, or gentle rise. */
  direction?: StarfieldDirection;
  /** Accent hue (0–360) for near-field luminous motes. */
  hue?: number;
  /** Enable subtle brightness twinkling. */
  twinkle?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

interface Star {
  x: number; // 0..1
  y: number; // 0..1
  z: number; // 0.2..1 depth
  phase: number;
  accent: boolean;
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

function createStars(count: number): Star[] {
  const stars: Star[] = [];
  let s = 42917;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  for (let i = 0; i < count; i++) {
    const z = 0.2 + rand() * 0.8;
    stars.push({
      x: rand(),
      y: rand(),
      z,
      phase: rand() * Math.PI * 2,
      accent: rand() < 0.34,
    });
  }
  return stars;
}

/**
 * StarfieldDrift — layered parallax stardust canvas with drift, radial
 * warp, or upward rise motion. Adapts to light and dark surfaces,
 * pauses offscreen, and renders a calm static sky under
 * prefers-reduced-motion.
 */
export function StarfieldDrift({
  count = 90,
  speed = 1,
  direction = "drift",
  hue = 90,
  twinkle = true,
  className,
  style,
}: StarfieldDriftProps) {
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
    let lastTime = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const safeCount = Math.max(0, Math.min(300, Math.round(Number.isFinite(count) ? count : 90)));
    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeHue = ((Number.isFinite(hue) ? hue : 90) % 360 + 360) % 360;
    const stars = createStars(safeCount);

    const stepAndDraw = (now: number, advance: boolean) => {
      const dt = advance && lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      for (const st of stars) {
        let vx = 0;
        let vy = 0;

        if (direction === "drift") {
          vx = 0.035 * st.z * safeSpeed;
          vy = -0.018 * st.z * safeSpeed;
          if (dt > 0) {
            st.x = (st.x + vx * dt + 1) % 1;
            st.y = (st.y + vy * dt + 1) % 1;
          }
        } else if (direction === "rise") {
          vx = Math.sin(now * 0.0005 + st.phase) * 0.008 * st.z * safeSpeed;
          vy = -0.045 * st.z * safeSpeed;
          if (dt > 0) {
            st.x = (st.x + vx * dt + 1) % 1;
            st.y = (st.y + vy * dt + 1) % 1;
          }
        } else {
          // radial warp out from center
          const dx = st.x - 0.5;
          const dy = st.y - 0.5;
          const dist = Math.hypot(dx, dy) || 0.01;
          const rate = (0.04 + dist * 0.24) * st.z * safeSpeed;
          vx = (dx / dist) * rate;
          vy = (dy / dist) * rate;
          if (dt > 0) {
            st.x += vx * dt;
            st.y += vy * dt;
            if (st.x < -0.04 || st.x > 1.04 || st.y < -0.04 || st.y > 1.04) {
              // Respawn near inner ring
              const a = st.phase + now * 0.001;
              const r0 = 0.04 + (st.z * 0.14);
              st.x = 0.5 + Math.cos(a) * r0;
              st.y = 0.5 + Math.sin(a) * r0;
            }
          }
        }

        const px = st.x * w;
        const py = st.y * h;
        const pulse = twinkle && !reduced ? 0.65 + 0.35 * Math.sin(now * 0.0022 * st.z + st.phase) : 0.85;
        const alpha = (0.22 + st.z * 0.68) * pulse;
        const r = 0.7 + st.z * 1.65;

        const color = st.accent
          ? light
            ? `hsla(${safeHue}, 72%, 32%, ${alpha})`
            : `hsla(${safeHue}, 92%, 72%, ${alpha})`
          : light
            ? `hsla(${safeHue + 20}, 28%, 22%, ${alpha * 0.72})`
            : `hsla(${safeHue + 10}, 30%, 92%, ${alpha * 0.78})`;

        // Subtle directional streak proportional to depth & speed
        if (safeSpeed > 0.25 && !reduced) {
          const streakScale = direction === "warp" ? 24 : 18;
          const sx = px - vx * w * 0.028 * streakScale;
          const sy = py - vy * h * 0.028 * streakScale;
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(0.8, r * 0.8);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(px, py);
          ctx.stroke();
        }

        // Core star/mote
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();

        // Soft glow for nearest accent motes
        if (st.accent && st.z > 0.72) {
          const g = ctx.createRadialGradient(px, py, 0, px, py, r * 4.2);
          g.addColorStop(
            0,
            light
              ? `hsla(${safeHue}, 70%, 36%, ${alpha * 0.32})`
              : `hsla(${safeHue}, 92%, 70%, ${alpha * 0.4})`,
          );
          g.addColorStop(1, "hsla(0, 0%, 0%, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, r * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle vignette focus in warp mode
      if (direction === "warp") {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.22);
        g.addColorStop(
          0,
          light ? `hsla(${safeHue}, 50%, 40%, 0.08)` : `hsla(${safeHue}, 85%, 65%, 0.1)`,
        );
        g.addColorStop(1, "hsla(0, 0%, 0%, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stepAndDraw(1600, false);
    };

    const loop = (t: number) => {
      stepAndDraw(t, true);
      if (running) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || safeSpeed === 0 || !visible || document.hidden) return;
      running = true;
      lastTime = 0;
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
      if (!running) stepAndDraw(1600, false);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        stepAndDraw(1600, false);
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
  }, [count, speed, direction, hue, twinkle]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default StarfieldDrift;
