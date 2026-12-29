import { useEffect, useRef } from "react";

export interface ParticleNetworkProps {
  /** Number of drifting graph nodes. */
  nodes?: number;
  /** Max distance in px for drawing connecting edges. */
  linkDistance?: number;
  /** Node drift speed multiplier. 0 = static graph. */
  speed?: number;
  /** Accent hue (0–360). */
  hue?: number;
  className?: string;
  style?: React.CSSProperties;
}

interface GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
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

function seedNodes(count: number): GraphNode[] {
  const list: GraphNode[] = [];
  let s = 918273;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  for (let i = 0; i < count; i++) {
    const ang = rand() * Math.PI * 2;
    const spd = 16 + rand() * 26;
    list.push({
      x: rand(),
      y: rand(),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 1.5 + rand() * 1.8,
      accent: rand() < 0.45,
    });
  }
  return list;
}

/**
 * ParticleNetwork — drifting constellation graph connecting nearby
 * nodes with distance-weighted hairlines and linking softly to a desktop
 * pointer. Pauses offscreen and renders a static network under
 * prefers-reduced-motion.
 */
export function ParticleNetwork({
  nodes = 42,
  linkDistance = 125,
  speed = 1,
  hue = 90,
  className,
  style,
}: ParticleNetworkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ptrRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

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

    const safeCount = Math.max(4, Math.min(110, Math.round(Number.isFinite(nodes) ? nodes : 42)));
    const safeLink = Math.max(40, Math.min(240, Number.isFinite(linkDistance) ? linkDistance : 125));
    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeHue = ((Number.isFinite(hue) ? hue : 90) % 360 + 360) % 360;
    const pts = seedNodes(safeCount);

    const stepAndDraw = (now: number, advance: boolean) => {
      const dt = advance && lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;
      ctx.clearRect(0, 0, w, h);

      if (dt > 0 && safeSpeed > 0) {
        const invW = 1 / Math.max(1, w);
        const invH = 1 / Math.max(1, h);
        for (const p of pts) {
          p.x += p.vx * safeSpeed * dt * invW;
          p.y += p.vy * safeSpeed * dt * invH;
          if (p.x < 0 || p.x > 1) {
            p.vx *= -1;
            p.x = Math.max(0, Math.min(1, p.x));
          }
          if (p.y < 0 || p.y > 1) {
            p.vy *= -1;
            p.y = Math.max(0, Math.min(1, p.y));
          }
        }
      }

      // Draw proximity edges
      const linkSq = safeLink * safeLink;
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        const ax = pts[i].x * w;
        const ay = pts[i].y * h;
        for (let j = i + 1; j < pts.length; j++) {
          const bx = pts[j].x * w;
          const by = pts[j].y * h;
          const dx = ax - bx;
          const dy = ay - by;
          const dSq = dx * dx + dy * dy;
          if (dSq < linkSq) {
            const k = 1 - Math.sqrt(dSq) / safeLink;
            ctx.strokeStyle = light
              ? `hsla(${safeHue}, 62%, 30%, ${(k * 0.36).toFixed(3)})`
              : `hsla(${safeHue}, 85%, 68%, ${(k * 0.38).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        // Connect nearby nodes to desktop pointer
        if (ptrRef.current.active && !reduced) {
          const dx = ax - ptrRef.current.x;
          const dy = ay - ptrRef.current.y;
          const dSq = dx * dx + dy * dy;
          const ptrRad = safeLink * 1.25;
          if (dSq < ptrRad * ptrRad) {
            const k = 1 - Math.sqrt(dSq) / ptrRad;
            ctx.strokeStyle = light
              ? `hsla(${safeHue}, 78%, 32%, ${(k * 0.6).toFixed(3)})`
              : `hsla(${safeHue}, 94%, 72%, ${(k * 0.65).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ptrRef.current.x, ptrRef.current.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const p of pts) {
        const px = p.x * w;
        const py = p.y * h;
        ctx.fillStyle = p.accent
          ? light
            ? `hsla(${safeHue}, 74%, 32%, 0.85)`
            : `hsla(${safeHue}, 92%, 72%, 0.9)`
          : light
            ? `hsla(${safeHue}, 25%, 24%, 0.5)`
            : `hsla(${safeHue}, 30%, 88%, 0.55)`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stepAndDraw(1000, false);
    };

    const loop = (now: number) => {
      stepAndDraw(now, true);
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
      if (!running) stepAndDraw(1000, false);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      ptrRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onLeave = () => {
      ptrRef.current.active = false;
    };
    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        stepAndDraw(1000, false);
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
  }, [nodes, linkDistance, speed, hue]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default ParticleNetwork;
