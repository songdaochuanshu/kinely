import { useEffect, useState } from "react";

export interface HoverLiftCardProps {
  /** Mono category / index badge. */
  tag?: string;
  /** Card title. */
  title?: string;
  /** Supporting copy. */
  description?: string;
  /** Upward hover lift distance in px. */
  lift?: number;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * HoverLiftCard — tactile surface card that rises cleanly on pointer
 * hover or keyboard focus with a layered ambient shadow and sweeping
 * top accent bar. No transform movement under prefers-reduced-motion.
 */
export function HoverLiftCard({
  tag = "SURFACE // 01",
  title = "Weighted Elevation",
  description = "Pure transform lift paired with layered ambient shadow and an animated top accent bar.",
  lift = 8,
  children,
  className,
  style,
}: HoverLiftCardProps) {
  const [elevated, setElevated] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const safeLift = Math.max(0, Math.min(24, Number.isFinite(lift) ? lift : 8));
  const dy = elevated && !reduced ? -safeLift : 0;

  return (
    <div
      tabIndex={0}
      className={className}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setElevated(true);
      }}
      onPointerLeave={() => setElevated(false)}
      onFocus={() => setElevated(true)}
      onBlur={() => setElevated(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        width: "100%",
        maxWidth: 420,
        margin: "0 auto",
        padding: "24px 24px 22px",
        borderRadius: 18,
        border: elevated
          ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
          : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        transform: `translate3d(0, ${dy}px, 0)`,
        boxShadow: elevated
          ? `0 ${8 + safeLift}px ${22 + safeLift * 2}px rgba(0, 0, 0, 0.22), 0 0 0 1px color-mix(in srgb, var(--accent-ink, #bef264) 24%, transparent)`
          : "0 2px 8px rgba(0, 0, 0, 0.06)",
        transition: reduced
          ? "none"
          : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 340ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease",
        textAlign: "left",
        outlineOffset: 4,
        ...style,
      }}
    >
      {/* Sweeping top accent bar */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: "var(--accent-ink, var(--kinely-accent, #bef264))",
          transformOrigin: "0% 50%",
          transform: elevated ? "scaleX(1)" : "scaleX(0.18)",
          opacity: elevated ? 1 : 0.45,
          transition: reduced
            ? "none"
            : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease",
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        {tag ? (
          <span
            style={{
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 11,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--accent-ink, var(--kinely-accent, #bef264))",
            }}
          >
            {tag}
          </span>
        ) : <span />}
        <span
          aria-hidden="true"
          style={{
            display: "inline-block",
            fontSize: 15,
            color: elevated ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
            opacity: elevated ? 1 : 0.5,
            transform: elevated && !reduced ? "translate(2px, -2px)" : "translate(0, 0)",
            transition: reduced ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
          }}
        >
          ↗
        </span>
      </div>

      <h3 style={{ margin: "10px 0 6px", fontSize: 20, lineHeight: 1.25, letterSpacing: "-0.02em" }}>
        {title}
      </h3>
      {description ? (
        <p style={{ margin: 0, opacity: 0.74, fontSize: 14.5, lineHeight: 1.55 }}>{description}</p>
      ) : null}
      {children}
    </div>
  );
}

export default HoverLiftCard;
