import { useEffect, useRef, useState } from "react";

export type GlowButtonSize = "sm" | "md" | "lg";

export interface GlowButtonProps {
  /** Button label. */
  label?: string;
  /** Ambient and pointer glow intensity (0.2–1). */
  intensity?: number;
  /** Orbiting aura cycle duration in seconds; 0 = static glow. */
  speed?: number;
  /** Padding & font size preset. */
  size?: GlowButtonSize;
  href?: string;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-glow-spin {
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to { transform: translate(-50%, -50%) rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .kn-glow-orb { animation: none !important; }
}
`;

const SIZES: Record<GlowButtonSize, { pad: string; fontSize: number }> = {
  sm: { pad: "10px 20px", fontSize: 14 },
  md: { pad: "13px 28px", fontSize: 15.5 },
  lg: { pad: "16px 34px", fontSize: 17 },
};

/**
 * GlowButton — precision pill button surrounded by an orbiting luminous
 * border aura plus interactive pointer highlight. Pauses its ambient
 * rotation when offscreen or hidden; renders a calm static glow under
 * prefers-reduced-motion.
 */
export function GlowButton({
  label = "Launch Kinely",
  intensity = 0.85,
  speed = 4,
  size = "md",
  href,
  onClick,
  className,
  style,
}: GlowButtonProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = wrapRef.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => setVisible(entry.isIntersecting),
        { threshold: 0.05 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  const safeIntensity = Math.max(0.1, Math.min(1, Number.isFinite(intensity) ? intensity : 0.85));
  const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 4);
  const animate = !reduced && safeSpeed > 0;
  const running = animate && visible && tabVisible;
  const sz = SIZES[size] ?? SIZES.md;

  const onMove = (e: React.PointerEvent) => {
    const el = wrapRef.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - r.left) / Math.max(1, r.width)) * 100,
      y: ((e.clientY - r.top) / Math.max(1, r.height)) * 100,
      active: true,
    });
  };
  const onLeave = () => setSpot((s) => ({ ...s, active: false }));

  const innerStyle: React.CSSProperties = {
    position: "relative",
    zIndex: 1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: sz.pad,
    borderRadius: 999,
    border: 0,
    background: "var(--surface, #141b13)",
    color: "var(--ink, inherit)",
    font: "inherit",
    fontWeight: 680,
    fontSize: sz.fontSize,
    textDecoration: "none",
    cursor: "pointer",
    outlineOffset: 4,
    overflow: "hidden",
  };

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: spot.active ? safeIntensity : 0,
          transition: "opacity 260ms ease",
          background: `radial-gradient(110px circle at ${spot.x}% ${spot.y}%, color-mix(in srgb, var(--accent-ink, #bef264) 34%, transparent), transparent 72%)`,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: "relative",
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: "var(--accent-ink, var(--kinely-accent, #bef264))",
          boxShadow: `0 0 ${Math.round(10 * safeIntensity)}px var(--accent-ink, #bef264)`,
        }}
      />
      <span style={{ position: "relative" }}>{label || "Launch"}</span>
    </>
  );

  const handlers = {
    onPointerMove: onMove,
    onPointerLeave: onLeave,
    onFocus: () => setSpot({ x: 50, y: 50, active: true }),
    onBlur: onLeave,
  };

  return (
    <span
      ref={wrapRef}
      className={className}
      style={{
        position: "relative",
        display: "inline-flex",
        padding: 1.5,
        borderRadius: 999,
        overflow: "hidden",
        boxShadow: `0 0 ${Math.round(24 * safeIntensity)}px color-mix(in srgb, var(--accent-ink, #bef264) ${Math.round(28 * safeIntensity)}%, transparent)`,
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      {/* Orbiting conic rim glow */}
      <span
        aria-hidden="true"
        className="kn-glow-orb"
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: "260%",
          aspectRatio: "1",
          background:
            "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, var(--accent-ink, #bef264) 300deg, #34d399 340deg, transparent 360deg)",
          opacity: safeIntensity,
          transform: "translate(-50%, -50%) rotate(32deg)",
          animation: animate ? `kn-glow-spin ${safeSpeed}s linear infinite` : "none",
          animationPlayState: running ? "running" : "paused",
          pointerEvents: "none",
        }}
      />
      {href ? (
        <a href={href} onClick={onClick} style={innerStyle} {...handlers}>
          {innerContent}
        </a>
      ) : (
        <button type="button" onClick={onClick} style={innerStyle} {...handlers}>
          {innerContent}
        </button>
      )}
    </span>
  );
}

export default GlowButton;
