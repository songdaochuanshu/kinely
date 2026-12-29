import { useRef, useState } from "react";

export type FeatureIconName = "bolt" | "shield" | "layers" | "cpu";

export interface FeatureCardProps {
  /** Feature title. */
  title?: string;
  /** Feature description. */
  description?: string;
  /** Built-in SVG icon preset. */
  icon?: FeatureIconName;
  /** Perimeter border glow radius in px. */
  glowRadius?: number;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

function FeatureIcon({ name }: { name: FeatureIconName }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 3l7 3v6c0 4.8-3 8.2-7 9.5C8 20.2 5 16.8 5 12V6z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "layers":
      return (
        <svg {...props}>
          <polygon points="12 3 21 8 12 13 3 8 12 3" />
          <polyline points="3 13 12 18 21 13" />
          <polyline points="3 17.5 12 22.5 21 17.5" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...props}>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
          <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
        </svg>
      );
    case "bolt":
    default:
      return (
        <svg {...props}>
          <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" />
        </svg>
      );
  }
}

/**
 * FeatureCard — product capability card with an SVG icon tile and a
 * pointer-tracking luminous border rim that highlights the edge nearest
 * the cursor (or illuminates evenly on keyboard focus).
 */
export function FeatureCard({
  title = "Zero Runtime Lock-In",
  description = "Copy self-contained React + TypeScript straight into your codebase with no wrapper package.",
  icon = "bolt",
  glowRadius = 220,
  children,
  className,
  style,
}: FeatureCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 40, y: 30, on: false });

  const safeRad = Math.max(80, Math.min(440, Number.isFinite(glowRadius) ? glowRadius : 220));

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    setSpot({ x: e.clientX - r.left, y: e.clientY - r.top, on: true });
  };

  return (
    <div
      ref={ref}
      tabIndex={0}
      className={className}
      onPointerMove={onMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, on: false }))}
      onFocus={() => setSpot({ x: 48, y: 36, on: true })}
      onBlur={() => setSpot((s) => ({ ...s, on: false }))}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 410,
        margin: "0 auto",
        padding: 1.5,
        borderRadius: 18,
        background: spot.on
          ? `radial-gradient(${safeRad}px circle at ${spot.x}px ${spot.y}px, var(--accent-ink, var(--kinely-accent, #bef264)), color-mix(in srgb, currentColor 18%, transparent) 70%)`
          : "color-mix(in srgb, currentColor 18%, transparent)",
        outlineOffset: 4,
        textAlign: "left",
        ...style,
      }}
    >
      <div
        style={{
          borderRadius: 16.5,
          padding: "20px 22px",
          background: "var(--surface, #141b13)",
          height: "100%",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 11,
            display: "grid",
            placeItems: "center",
            marginBottom: 14,
            border: spot.on
              ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
              : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
            background: spot.on
              ? "var(--chip, rgba(190,242,100,0.14))"
              : "color-mix(in srgb, currentColor 5%, transparent)",
            color: "var(--accent-ink, var(--kinely-accent, #bef264))",
            transition: "border-color 220ms ease, background 220ms ease",
          }}
        >
          <FeatureIcon name={icon} />
        </div>

        <h3 style={{ margin: "0 0 6px", fontSize: 18.5, lineHeight: 1.25, letterSpacing: "-0.015em" }}>
          {title}
        </h3>
        {description ? (
          <p style={{ margin: 0, fontSize: 14, opacity: 0.74, lineHeight: 1.55 }}>{description}</p>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export default FeatureCard;
