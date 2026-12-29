import { useEffect, useState } from "react";

export type MenuMorphVariant = "cross" | "arrow" | "minus";

export interface MenuMorphProps {
  /** Open-state icon shape. */
  variant?: MenuMorphVariant;
  /** Square icon button size in px. */
  size?: number;
  /** SVG line thickness in px. */
  strokeWidth?: number;
  /** Show live mono MENU / CLOSE status badge. */
  showLabel?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Initial state in uncontrolled mode. */
  defaultOpen?: boolean;
  onToggle?: (next: boolean) => void;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * MenuMorph — precision hamburger menu toggle button whose SVG bars
 * morph smoothly into a cross, back-arrow, or minus bar. Uses pure
 * transforms with zero layout shift and snaps instantly under
 * prefers-reduced-motion.
 */
export function MenuMorph({
  variant = "cross",
  size = 48,
  strokeWidth = 2.2,
  showLabel = true,
  open,
  defaultOpen = false,
  onToggle,
  ariaLabel,
  className,
  style,
}: MenuMorphProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [reduced, setReduced] = useState(false);

  const isOpen = open !== undefined ? open : internalOpen;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const toggle = () => {
    const next = !isOpen;
    if (open === undefined) setInternalOpen(next);
    onToggle?.(next);
  };

  const safeSize = Math.max(32, Math.min(84, Number.isFinite(size) ? size : 48));
  const safeStroke = Math.max(1.2, Math.min(4.5, Number.isFinite(strokeWidth) ? strokeWidth : 2.2));
  const tr = reduced ? "none" : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease";

  const topTransform = !isOpen
    ? "translate(0px, 0px) rotate(0deg) scaleX(1)"
    : variant === "cross"
      ? "translate(0px, 5px) rotate(45deg)"
      : variant === "arrow"
        ? "translate(-3px, 2px) rotate(-38deg) scaleX(0.58)"
        : "translate(0px, 5px) scaleX(0.85)";

  const midOpacity = !isOpen ? 1 : variant === "arrow" || variant === "minus" ? 1 : 0;
  const midTransform = !isOpen
    ? "scaleX(1)"
    : variant === "arrow"
      ? "translate(1px, 0px) scaleX(0.9)"
      : variant === "minus"
        ? "scaleX(0.85)"
        : "scaleX(0)";

  const botTransform = !isOpen
    ? "translate(0px, 0px) rotate(0deg) scaleX(1)"
    : variant === "cross"
      ? "translate(0px, -5px) rotate(-45deg)"
      : variant === "arrow"
        ? "translate(-3px, -2px) rotate(38deg) scaleX(0.58)"
        : "translate(0px, -5px) scaleX(0.85)";

  return (
    <button
      type="button"
      className={className}
      aria-expanded={isOpen}
      aria-label={ariaLabel ?? (isOpen ? "Close menu" : "Open menu")}
      onClick={toggle}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: showLabel ? 12 : 0,
        padding: showLabel ? "6px 16px 6px 6px" : 0,
        borderRadius: 999,
        border: isOpen
          ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
          : "1px solid color-mix(in srgb, currentColor 22%, transparent)",
        background: isOpen
          ? "var(--chip, color-mix(in srgb, currentColor 10%, transparent))"
          : "color-mix(in srgb, currentColor 4%, transparent)",
        color: "inherit",
        cursor: "pointer",
        outlineOffset: 3,
        transition: reduced ? "none" : "border-color 220ms ease, background 220ms ease",
        ...style,
      }}
    >
      <span
        style={{
          width: safeSize,
          height: safeSize,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          background: isOpen ? "var(--kinely-accent, #bef264)" : "transparent",
          color: isOpen ? "var(--kinely-on-accent, #16200a)" : "inherit",
          transition: reduced ? "none" : "background 220ms ease, color 220ms ease",
        }}
      >
        <svg
          aria-hidden="true"
          width={Math.round(safeSize * 0.52)}
          height={Math.round(safeSize * 0.52)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={safeStroke}
          strokeLinecap="round"
        >
          <line
            x1="4"
            y1="7"
            x2="20"
            y2="7"
            style={{
              transformOrigin: "12px 7px",
              transform: topTransform,
              transition: tr,
            }}
          />
          <line
            x1="4"
            y1="12"
            x2="20"
            y2="12"
            style={{
              transformOrigin: "12px 12px",
              opacity: midOpacity,
              transform: midTransform,
              transition: tr,
            }}
          />
          <line
            x1="4"
            y1="17"
            x2="20"
            y2="17"
            style={{
              transformOrigin: "12px 17px",
              transform: botTransform,
              transition: tr,
            }}
          />
        </svg>
      </span>
      {showLabel ? (
        <span
          style={{
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 12.5,
            fontWeight: 700,
            letterSpacing: "0.1em",
            minWidth: "5.2ch",
            textAlign: "left",
            color: isOpen ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
          }}
        >
          {isOpen ? "CLOSE" : "MENU"}
        </span>
      ) : null}
    </button>
  );
}

export default MenuMorph;
