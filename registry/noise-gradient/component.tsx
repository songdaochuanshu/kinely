import { useEffect, useRef } from "react";

export interface NoiseGradientProps {
  /** Mesh drift speed multiplier. 0 renders a static canvas. */
  speed?: number;
  /** Film grain intensity, 0–0.4. */
  grain?: number;
  /** Primary palette hue (0–360). */
  hue?: number;
  /** Gradient contrast & bloom intensity, 0.3–1.2. */
  contrast?: number;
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

function createNoiseTile(light: boolean): HTMLCanvasElement {
  const size = 128;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext("2d");
  if (!tctx) return tile;
  const img = tctx.createImageData(size, size);
  const data = img.data;
  // Deterministic LCG noise so grain looks consistent and never flashes
  let seed = 133791;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = seed >>> 24;
    if (light) {
      data[i] = 28;
      data[i + 1] = 38;
      data[i + 2] = 18;
      data[i + 3] = v;
    } else {
      data[i] = 235;
      data[i + 1] = 246;
      data[i + 2] = 212;
      data[i + 3] = v;
    }
  }
  tctx.putImageData(img, 0, 0);
  return tile;
}

/**
 * NoiseGradient — organic drifting gradient mesh topped with tactile
 * tiled film grain. Uses a pre-baked 128px noise tile for cheap 60fps
 * rendering. Pauses offscreen and renders statically under
 * prefers-reduced-motion.
 */
export function NoiseGradient({
  speed = 1,
  grain = 0.16,
  hue = 112,
  contrast = 0.85,
  className,
  style,
}: NoiseGradientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    let light = isLightSurface(canvas);
    let noisePattern = ctx.createPattern(createNoiseTile(light), "repeat");
    let raf = 0;
    let running = false;
    let visible = true;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1);
    const safeGrain = Math.max(0, Math.min(0.45, Number.isFinite(grain) ? grain : 0.16));
    const safeHue = ((Number.isFinite(hue) ? hue : 112) % 360 + 360) % 360;
    const safeContrast = Math.max(0.2, Math.min(1.4, Number.isFinite(contrast) ? contrast : 0.85));

    const draw = (t: number) => {
      const tt = t * 0.00028 * safeSpeed;

      // Base tonal canvas
      const baseGrad = ctx.createLinearGradient(0, 0, w, h);
      if (light) {
        baseGrad.addColorStop(0, `hsl(${safeHue - 18}, 26%, 92%)`);
        baseGrad.addColorStop(1, `hsl(${safeHue + 14}, 24%, 86%)`);
      } else {
        baseGrad.addColorStop(0, `hsl(${safeHue + 18}, 30%, 6%)`);
        baseGrad.addColorStop(1, `hsl(${safeHue - 12}, 26%, 9%)`);
      }
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      // Four slow-folding organic color pools
      const pools = [
        { x: 0.22 + 0.18 * Math.sin(tt * 1.3), y: 0.3 + 0.2 * Math.cos(tt * 0.9), r: 0.72, dh: -24, sat: 82 },
        { x: 0.78 + 0.16 * Math.cos(tt * 1.0 + 1.4), y: 0.28 + 0.18 * Math.sin(tt * 1.2 + 0.8), r: 0.64, dh: 34, sat: 72 },
        { x: 0.52 + 0.22 * Math.sin(tt * 0.8 + 3.1), y: 0.76 + 0.16 * Math.cos(tt * 1.1 + 2.0), r: 0.76, dh: 0, sat: 88 },
        { x: 0.14 + 0.14 * Math.cos(tt * 1.5 + 4.4), y: 0.8 + 0.12 * Math.sin(tt * 0.7 + 1.1), r: 0.54, dh: -40, sat: 66 },
      ];

      ctx.globalCompositeOperation = light ? "multiply" : "screen";
      const dim = Math.max(w, h);
      for (const p of pools) {
        const cx = p.x * w;
        const cy = p.y * h;
        const rad = dim * p.r;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const hVal = (safeHue + p.dh + 360) % 360;
        if (light) {
          const alpha = 0.28 * safeContrast;
          g.addColorStop(0, `hsla(${hVal}, ${p.sat}%, 64%, ${alpha})`);
          g.addColorStop(0.55, `hsla(${hVal}, ${p.sat - 12}%, 74%, ${alpha * 0.45})`);
          g.addColorStop(1, "hsla(0, 0%, 100%, 0)");
        } else {
          const alpha = 0.42 * safeContrast;
          g.addColorStop(0, `hsla(${hVal}, ${p.sat}%, 52%, ${alpha})`);
          g.addColorStop(0.55, `hsla(${hVal}, ${p.sat - 10}%, 34%, ${alpha * 0.42})`);
          g.addColorStop(1, "hsla(0, 0%, 0%, 0)");
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = "source-over";

      // Tiled micro-grain overlay with slow organic drift
      if (safeGrain > 0 && noisePattern) {
        ctx.save();
        ctx.globalAlpha = safeGrain;
        const ox = Math.floor((t * 0.018 * safeSpeed) % 128);
        const oy = Math.floor((t * 0.011 * safeSpeed) % 128);
        ctx.translate(-ox, -oy);
        ctx.fillStyle = noisePattern;
        ctx.fillRect(ox, oy, w + 128, h + 128);
        ctx.restore();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(4800);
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
      noisePattern = ctx.createPattern(createNoiseTile(light), "repeat");
      if (!running) draw(4800);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stop();
        draw(4800);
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
  }, [speed, grain, hue, contrast]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", minHeight: 180, ...style }}
    />
  );
}

export default NoiseGradient;
