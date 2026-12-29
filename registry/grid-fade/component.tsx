import { useEffect, useRef } from "react";

export interface GridFadeProps {
  /** Grid cell size in px. */
  cellSize?: number;
  /** Illumination lantern radius in px. */
  radius?: number;
  /** Gently drift the light when the pointer is not inside. */
  autoDrift?: boolean;
  /** Accent hue (0–360) for lit grid lines and nodes. */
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
 * GridFade — edge-fading drafting grid illuminated by a pointer-tracking
 * lantern (or a calm figure-eight drift when idle). Pauses offscreen and
 * holds a centered still glow under prefers-reduced-motion.
 */
export function GridFade({
  cellSize = 36,
  radius = 220,
  autoDrift = true,
  hue = 88,
  className,
  style,
}: GridFadeProps) {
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
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const safeCell = Math.max(18, Math.min(90, Number.isFinite(cellSize) ? cellSize : 36));
    const safeRad = Math.max(60, Math.min(500, Number.isFinite(radius) ? radius : 220));
    const safeHue = ((Number.isFinite(hue) ? hue : 88) % 360 + 360) % 360;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      let lx = w * 0.5;
      let ly = h * 0.5;
      if (ptrRef.current.active && !reduced) {
        lx = ptrRef.current.x;
        ly = ptrRef.current.y;
      } else if (autoDrift && !reduced) {
        const tt = t * 0.0008;
        lx = w * (0.5 + 0.24 * Math.sin(tt * 1.3));
        ly = h * (0.5 + 0.18 * Math.sin(tt * 2.1));
      }

      const ox = (w % safeCell) * 0.5;
      const oy = (h % safeCell) * 0.5;

      // Ambient faint base grid
      ctx.strokeStyle = light
        ? `hsla(${safeHue}, 30%, 24%, 0.08)`
        : `hsla(${safeHue}, 45%, 75%, 0.06)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = ox; x <= w; x += safeCell) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = oy; y <= h; y += safeCell) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Soft ambient glow beneath the lantern
      const ambient = ctx.createRadialGradient(lx, ly, 0, lx, ly, safeRad);
      ambient.addColorStop(
        0,
        light ? `hsla(${safeHue}, 75%, 45%, 0.14)` : `hsla(${safeHue}, 90%, 62%, 0.14)`,
      );
      ambient.addColorStop(1, "hsla(0, 0%, 0%, 0)");
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, w, h);

      // Illuminated grid lines clipped to a radial gradient stroke
      const lineGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, safeRad);
      if (light) {
        lineGrad.addColorStop(0, `hsla(${safeHue}, 78%, 30%, 0.72)`);
        lineGrad.addColorStop(0.55, `hsla(${safeHue}, 68%, 36%, 0.26)`);
        lineGrad.addColorStop(1, "hsla(0, 0%, 0%, 0)");
      } else {
        lineGrad.addColorStop(0, `hsla(${safeHue}, 94%, 70%, 0.78)`);
        lineGrad.addColorStop(0.55, `hsla(${safeHue}, 86%, 58%, 0.25)`);
        lineGrad.addColorStop(1, "hsla(0, 0%, 0%, 0)");
      }
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      const minX = Math.max(ox, lx - safeRad - safeCell);
      const maxX = Math.min(w, lx + safeRad + safeCell);
      const minY = Math.max(oy, ly - safeRad - safeCell);
      const maxY = Math.min(h, ly + safeRad + safeCell);

      const startCol = Math.max(0, Math.floor((minX - ox) / safeCell));
      const endCol = Math.ceil((maxX - ox) / safeCell);
      const startRow = Math.max(0, Math.floor((minY - oy) / safeCell));
      const endRow = Math.ceil((maxY - oy) / safeCell);

      for (let c = startCol; c <= endCol; c++) {
        const x = ox + c * safeCell;
        ctx.moveTo(x, Math.max(0, ly - safeRad));
        ctx.lineTo(x, Math.min(h, ly + safeRad));
      }
      for (let r = startRow; r <= endRow; r++) {
        const y = oy + r * safeCell;
        ctx.moveTo(Math.max(0, lx - safeRad), y);
        ctx.lineTo(Math.min(w, lx + safeRad), y);
      }
      ctx.stroke();

      // Lit intersection dots inside lantern radius
      for (let c = startCol; c <= endCol; c++) {
        const x = ox + c * safeCell;
        for (let r = startRow; r <= endRow; r++) {
          const y = oy + r * safeCell;
          const d = Math.hypot(x - lx, y - ly);
          if (d < safeRad * 0.85) {
            const k = 1 - d / (safeRad * 0.85);
            ctx.fillStyle = light
              ? `hsla(${safeHue}, 78%, 28%, ${(k * 0.75).toFixed(3)})`
              : `hsla(${safeHue}, 95%, 74%, ${(k * 0.88).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.2 + k * 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Edge fade vignette via destination-in mask
      ctx.save();
      ctx.globalCompositeOperation = "destination-in";
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.15,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.54,
      );
      vig.addColorStop(0, "rgba(0,0,0,1)");
      vig.addColorStop(0.75, "rgba(0,0,0,0.85)");
      vig.addColorStop(1, "rgba(0,0,0,0.08)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(1800);
    };

    const loop = (now: number) => {
      draw(now);
      if (running) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      const needsLoop = !reduced && (autoDrift || ptrRef.current.active);
      if (running || !needsLoop || !visible || document.hidden) return;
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
      if (!running) draw(1800);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduced) return;
      const rect = canvas.getBoundingClientRect();
      ptrRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
      if (!running) draw(performance.now());
      start();
    };
    const onLeave = () => {
      ptrRef.current.active = false;
      if (!autoDrift) {
        stop();
        draw(1800);
      }
    };
    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(1800);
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
  }, [cellSize, radius, autoDrift, hue]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default GridFade;
