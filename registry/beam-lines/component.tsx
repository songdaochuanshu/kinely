import { useEffect, useRef } from "react";

export interface BeamLinesProps {
  /** Number of concurrent light beams gliding along the grid. */
  beams?: number;
  /** Travel speed multiplier. 0 renders a frozen frame. */
  speed?: number;
  /** Grid rotation angle in degrees. */
  angle?: number;
  /** Accent hue (0–360) for beam heads and trails. */
  hue?: number;
  /** Spacing between background guide tracks in px. */
  gridSize?: number;
  className?: string;
  style?: React.CSSProperties;
}

interface BeamSeed {
  axis: 0 | 1; // 0 = horizontal track, 1 = vertical track
  track: number;
  dir: 1 | -1;
  offset: number;
  vel: number;
  length: number;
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

function makeSeeds(count: number): BeamSeed[] {
  const out: BeamSeed[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic golden-ratio sequence so layout never jumps on re-render
    const f1 = (i * 0.61803398875) % 1;
    const f2 = ((i + 3) * 0.38196601125) % 1;
    out.push({
      axis: i % 2 === 0 ? 0 : 1,
      track: i * 3 + 1,
      dir: i % 3 === 0 ? -1 : 1,
      offset: f1,
      vel: 0.55 + f2 * 0.9,
      length: 110 + f1 * 150,
    });
  }
  return out;
}

/**
 * BeamLines — architectural drafting grid with luminous energy beams
 * gliding along tilted tracks and sparking softly at intersections.
 * Pauses offscreen and falls back to a crisp static frame under
 * prefers-reduced-motion.
 */
export function BeamLines({
  beams = 7,
  speed = 1,
  angle = -18,
  hue = 86,
  gridSize = 44,
  className,
  style,
}: BeamLinesProps) {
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

    const safeCount = Math.max(0, Math.min(24, Math.round(Number.isFinite(beams) ? beams : 7)));
    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeAngle = ((Number.isFinite(angle) ? angle : -18) * Math.PI) / 180;
    const safeHue = ((Number.isFinite(hue) ? hue : 86) % 360 + 360) % 360;
    const safeGrid = Math.max(24, Math.min(96, Number.isFinite(gridSize) ? gridSize : 44));
    const seeds = makeSeeds(safeCount);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const diag = Math.hypot(w, h) + safeGrid * 2;
      const half = diag * 0.5;
      const cols = Math.ceil(diag / safeGrid);
      const rows = Math.ceil(diag / safeGrid);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(safeAngle);

      // Base architectural tracks
      ctx.strokeStyle = light
        ? `hsla(${safeHue}, 35%, 24%, 0.11)`
        : `hsla(${safeHue}, 50%, 75%, 0.08)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = -Math.ceil(cols / 2); i <= Math.ceil(cols / 2); i++) {
        const x = i * safeGrid;
        ctx.moveTo(x, -half);
        ctx.lineTo(x, half);
      }
      for (let j = -Math.ceil(rows / 2); j <= Math.ceil(rows / 2); j++) {
        const y = j * safeGrid;
        ctx.moveTo(-half, y);
        ctx.lineTo(half, y);
      }
      ctx.stroke();

      // Subtle crosshair nodes at intersections
      ctx.fillStyle = light
        ? `hsla(${safeHue}, 45%, 28%, 0.16)`
        : `hsla(${safeHue}, 65%, 70%, 0.14)`;
      for (let i = -Math.ceil(cols / 2); i <= Math.ceil(cols / 2); i += 2) {
        for (let j = -Math.ceil(rows / 2); j <= Math.ceil(rows / 2); j += 2) {
          ctx.fillRect(i * safeGrid - 1, j * safeGrid - 1, 2, 2);
        }
      }

      // Gliding light beams
      const span = diag + 260;
      const colSpan = Math.max(1, Math.floor(cols * 0.7));
      const rowSpan = Math.max(1, Math.floor(rows * 0.7));

      for (const b of seeds) {
        const travel = (b.offset + t * 0.00018 * safeSpeed * b.vel) % 1;
        const pos = (b.dir === 1 ? travel : 1 - travel) * span - span * 0.5;
        const tail = pos - b.dir * b.length;

        const headColor = light
          ? `hsla(${safeHue}, 75%, 34%, 0.92)`
          : `hsla(${safeHue}, 92%, 72%, 0.95)`;
        const midColor = light
          ? `hsla(${safeHue}, 68%, 40%, 0.35)`
          : `hsla(${safeHue}, 86%, 60%, 0.38)`;
        const tailColor = `hsla(${safeHue}, 80%, 55%, 0)`;

        if (b.axis === 0) {
          const trackIdx = (b.track % rowSpan) - Math.floor(rowSpan / 2);
          const y = trackIdx * safeGrid;
          const g = ctx.createLinearGradient(tail, y, pos, y);
          g.addColorStop(0, tailColor);
          g.addColorStop(0.7, midColor);
          g.addColorStop(1, headColor);

          ctx.strokeStyle = g;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tail, y);
          ctx.lineTo(pos, y);
          ctx.stroke();

          // Soft head glow
          const glow = ctx.createRadialGradient(pos, y, 0, pos, y, 16);
          glow.addColorStop(0, headColor);
          glow.addColorStop(1, tailColor);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pos, y, 16, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const trackIdx = (b.track % colSpan) - Math.floor(colSpan / 2);
          const x = trackIdx * safeGrid;
          const g = ctx.createLinearGradient(x, tail, x, pos);
          g.addColorStop(0, tailColor);
          g.addColorStop(0.7, midColor);
          g.addColorStop(1, headColor);

          ctx.strokeStyle = g;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x, tail);
          ctx.lineTo(x, pos);
          ctx.stroke();

          const glow = ctx.createRadialGradient(x, pos, 0, x, pos, 16);
          glow.addColorStop(0, headColor);
          glow.addColorStop(1, tailColor);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, pos, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(3200);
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
      if (!running) draw(3200);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(3200);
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
  }, [beams, speed, angle, hue, gridSize]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default BeamLines;
