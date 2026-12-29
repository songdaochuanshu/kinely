import { useRef, useState } from "react";

export interface MagneticButtonProps {
  label: string;
  /** How far the button leans toward the cursor, 0–1 of the offset. */
  strength?: number;
  /** Pointer distance (px beyond the button) where the pull starts. */
  radius?: number;
  href?: string;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * MagneticButton — leans toward a nearby cursor and springs back on
 * leave. Pure transform, no layout shift. Still under reduced motion
 * and on touch. Renders an <a> when href is given, else a <button>.
 */
export function MagneticButton({
  label,
  strength = 0.35,
  radius = 90,
  href,
  onClick,
  className,
  style,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [near, setNear] = useState(false);

  const reduced = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch" || reduced()) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const reach = Math.max(r.width, r.height) / 2 + radius;
    if (dist < reach) {
      setNear(true);
      const pull = strength * (1 - dist / reach) + strength * 0.4;
      setOffset({ x: dx * pull * 0.45, y: dy * pull * 0.45 });
    } else {
      setNear(false);
      setOffset({ x: 0, y: 0 });
    }
  };
  const reset = () => {
    setNear(false);
    setOffset({ x: 0, y: 0 });
  };

  const shared: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "14px 28px",
    borderRadius: 999,
    border: "1px solid transparent",
    background: "var(--kinely-accent, #bef264)",
    color: "var(--kinely-on-accent, #131a05)",
    font: "inherit",
    fontWeight: 650,
    fontSize: 16,
    cursor: "pointer",
    textDecoration: "none",
    transform: `translate(${offset.x}px, ${offset.y}px)`,
    transition: near
      ? "transform 90ms ease-out"
      : "transform 550ms cubic-bezier(0.34, 1.56, 0.64, 1)",
    outlineOffset: 3,
    willChange: "transform",
    ...style,
  };

  const handlers = { onPointerMove: onMove, onPointerLeave: reset, onBlur: reset };
  return href ? (
    <a
      ref={ref as React.RefObject<HTMLAnchorElement>}
      href={href}
      className={className}
      style={shared}
      {...handlers}
    >
      {label}
    </a>
  ) : (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      className={className}
      style={shared}
      onClick={onClick}
      {...handlers}
    >
      {label}
    </button>
  );
}

export default MagneticButton;
