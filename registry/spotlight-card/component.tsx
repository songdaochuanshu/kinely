import { useRef, useState } from "react";

export interface SpotlightCardProps {
  title: string;
  description?: string;
  /** Max tilt in degrees. 0 disables tilt (spotlight still tracks). */
  tilt?: number;
  /** Spotlight radius in px. */
  radius?: number;
  /** Any CSS color for the spotlight glow. */
  glow?: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * SpotlightCard — a light follows the pointer across the card while it
 * tilts a few degrees toward the cursor. Keyboard focus lights it from
 * the centre. No tilt or tracking under prefers-reduced-motion.
 */
export function SpotlightCard({
  title,
  description,
  tilt = 6,
  radius = 320,
  glow = "rgba(190, 242, 100, 0.22)",
  children,
  className,
  style,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; on: boolean }>({ x: 50, y: 50, on: false });
  const [rot, setRot] = useState({ rx: 0, ry: 0 });

  const reduced = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setSpot({ x: px * 100, y: py * 100, on: true });
    if (!reduced() && tilt > 0) {
      setRot({ rx: (0.5 - py) * tilt, ry: (px - 0.5) * tilt });
    }
  };
  const onLeave = () => {
    setSpot((s) => ({ ...s, on: false }));
    setRot({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={ref}
      className={className}
      tabIndex={0}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onFocus={() => setSpot({ x: 50, y: 50, on: true })}
      onBlur={onLeave}
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 18,
        padding: "28px 26px",
        border: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        transform: `perspective(900px) rotateX(${rot.rx}deg) rotateY(${rot.ry}deg)`,
        transition: spot.on ? "transform 120ms ease-out" : "transform 450ms cubic-bezier(0.22,1,0.36,1)",
        outlineOffset: 3,
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: spot.on ? 1 : 0,
          transition: "opacity 350ms ease",
          background: `radial-gradient(${radius}px circle at ${spot.x}% ${spot.y}%, ${glow}, transparent 65%)`,
        }}
      />
      <div style={{ position: "relative" }}>
        <h3 style={{ margin: "0 0 8px", fontSize: 20, lineHeight: 1.25 }}>{title}</h3>
        {description ? (
          <p style={{ margin: 0, opacity: 0.72, lineHeight: 1.55, fontSize: 15 }}>{description}</p>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export default SpotlightCard;
