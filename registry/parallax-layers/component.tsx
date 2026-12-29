import { useEffect, useRef, useState } from "react";

export type ParallaxDirection = "vertical" | "horizontal";

export interface ParallaxLayersProps {
  /** Maximum travel distance in px across depth planes. */
  depth?: number;
  /** Primary scroll parallax travel axis. */
  direction?: ParallaxDirection;
  /** Add subtle micro-parallax from pointer position on desktop. */
  pointerAssist?: boolean;
  /** Stage height in px. */
  height?: number;
  /** Optional custom layer nodes (back -> mid -> front). */
  layers?: React.ReactNode[];
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ParallaxLayers — three-plane depth composition driven by scroll
 * progress and optional pointer assist. Attaches scroll listeners only
 * while visible on screen (true offscreen pause) and rests centered
 * under prefers-reduced-motion.
 */
export function ParallaxLayers({
  depth = 36,
  direction = "vertical",
  pointerAssist = true,
  height = 220,
  layers,
  className,
  style,
}: ParallaxLayersProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scrollShift, setScrollShift] = useState(0); // -1..1
  const [ptr, setPtr] = useState({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) {
        setScrollShift(0);
        setPtr({ x: 0, y: 0 });
      }
    };
    mq.addEventListener("change", onMotion);

    const el = stageRef.current;
    if (!el || mq.matches) {
      return () => mq.removeEventListener("change", onMotion);
    }

    let raf = 0;
    let listening = false;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const center = rect.top + rect.height * 0.5;
      // Normalized -1 (bottom of viewport) to +1 (top of viewport)
      const norm = Math.max(-1, Math.min(1, ((vh * 0.5 - center) / (vh * 0.65))));
      setScrollShift(norm);
    };

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    const attach = () => {
      if (listening) return;
      listening = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      update();
    };
    const detach = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) attach();
        else detach();
      },
      { threshold: 0.01 },
    );
    io.observe(el);

    return () => {
      detach();
      io.disconnect();
      mq.removeEventListener("change", onMotion);
    };
  }, []);

  const safeDepth = Math.max(0, Math.min(90, Number.isFinite(depth) ? depth : 36));
  const safeHeight = Math.max(150, Math.min(420, Number.isFinite(height) ? height : 220));

  const layerTransform = (factor: number): string => {
    if (reduced || safeDepth === 0) return "translate3d(0, 0, 0)";
    const scrollPx = scrollShift * safeDepth * factor;
    const sx = direction === "horizontal" ? scrollPx : 0;
    const sy = direction === "vertical" ? scrollPx : 0;
    const px = pointerAssist ? ptr.x * safeDepth * 0.35 * factor : 0;
    const py = pointerAssist ? ptr.y * safeDepth * 0.35 * factor : 0;
    return `translate3d(${(sx + px).toFixed(1)}px, ${(sy + py).toFixed(1)}px, 0)`;
  };

  const onMove = (e: React.PointerEvent) => {
    if (!pointerAssist || reduced || e.pointerType === "touch") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPtr({
      x: ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2,
    });
  };
  const onLeave = () => setPtr({ x: 0, y: 0 });

  const defaultBack = (
    <div
      style={{
        position: "absolute",
        inset: -28,
        backgroundImage:
          "linear-gradient(to right, color-mix(in srgb, currentColor 11%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, currentColor 11%, transparent) 1px, transparent 1px)",
        backgroundSize: "34px 34px",
        opacity: 0.7,
      }}
    />
  );

  const defaultMid = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 196,
          height: 112,
          borderRadius: 16,
          border: "1px dashed var(--accent-ink, var(--kinely-accent, #bef264))",
          background: "var(--chip, color-mix(in srgb, currentColor 8%, transparent))",
          transform: "translate(-36px, -16px)",
          padding: "10px 12px",
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          fontSize: 10.5,
          letterSpacing: "0.1em",
          color: "var(--accent-ink, var(--kinely-accent, #bef264))",
        }}
      >
        Z-PLANE // 0.6×
      </div>
    </div>
  );

  const defaultFront = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "min(248px, 78%)",
          borderRadius: 14,
          border: "1px solid color-mix(in srgb, currentColor 22%, transparent)",
          background: "var(--surface, #141b13)",
          padding: "14px 16px",
          transform: "translate(22px, 16px)",
          boxShadow: "0 14px 28px rgba(0, 0, 0, 0.22)",
          textAlign: "left",
        }}
      >
        <span
          style={{
            display: "block",
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 10.5,
            letterSpacing: "0.1em",
            color: "var(--accent-ink, var(--kinely-accent, #bef264))",
            marginBottom: 4,
          }}
        >
          FOREGROUND // 1.2×
        </span>
        <strong style={{ display: "block", fontSize: 15.5, lineHeight: 1.25 }}>
          Parallax depth planes
        </strong>
        <span style={{ display: "block", fontSize: 12.5, opacity: 0.72, marginTop: 3 }}>
          Scroll or glide across to shift layers.
        </span>
      </div>
    </div>
  );

  const planes = layers && layers.length > 0 ? layers : [defaultBack, defaultMid, defaultFront];
  const factors = planes.length === 1 ? [1] : planes.map((_, i) => -0.45 + (i / (planes.length - 1)) * 1.45);

  return (
    <div
      ref={stageRef}
      className={className}
      tabIndex={0}
      role="region"
      aria-label="Parallax depth layers"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onBlur={onLeave}
      style={{
        position: "relative",
        width: "100%",
        height: safeHeight,
        borderRadius: 16,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 3%, transparent)",
        overflow: "hidden",
        outlineOffset: 4,
        ...style,
      }}
    >
      {planes.map((node, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            transform: layerTransform(factors[i]),
            transition: reduced ? "none" : "transform 120ms ease-out",
            willChange: reduced ? "auto" : "transform",
          }}
        >
          {node}
        </div>
      ))}
    </div>
  );
}

export default ParallaxLayers;
