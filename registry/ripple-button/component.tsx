import { useEffect, useRef, useState } from "react";

export type RippleVariant = "solid" | "outline" | "ghost";

export interface RippleButtonProps {
  /** Button label text. */
  label?: string;
  /** Visual variant. */
  variant?: RippleVariant;
  /** Ripple expansion duration in ms. */
  duration?: number;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  style?: React.CSSProperties;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

const KEYFRAMES = `
@keyframes kn-ripple-expand {
  0% { transform: translate(-50%, -50%) scale(0); opacity: 0.48; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kn-ripple-wave { display: none !important; }
}
`;

/**
 * RippleButton — launches a smooth radial ripple from the exact pointer
 * contact point (or button center on keyboard activation). Cleans up
 * expired ripples automatically and skips ripple motion under
 * prefers-reduced-motion.
 */
export function RippleButton({
  label = "Trigger ripple",
  variant = "solid",
  duration = 620,
  disabled = false,
  onClick,
  className,
  style,
}: RippleButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => {
      mq.removeEventListener("change", onMotion);
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, []);

  const safeDur = Math.max(180, Math.min(2000, Number.isFinite(duration) ? duration : 620));

  const spawn = (clientX?: number, clientY?: number) => {
    if (disabled || reduced) return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x =
      clientX !== undefined && clientX !== 0 ? clientX - rect.left : rect.width * 0.5;
    const y =
      clientY !== undefined && clientY !== 0 ? clientY - rect.top : rect.height * 0.5;
    const dx = Math.max(x, rect.width - x);
    const dy = Math.max(y, rect.height - y);
    const size = Math.hypot(dx, dy) * 2.15;
    const id = nextId.current++;

    setRipples((prev) => [...prev.slice(-4), { id, x, y, size }]);
    const t = window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
      timers.current = timers.current.filter((item) => item !== t);
    }, safeDur + 40);
    timers.current.push(t);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    spawn(e.clientX, e.clientY);
    onClick?.(e);
  };

  const palette: Record<RippleVariant, React.CSSProperties> = {
    solid: {
      background: "var(--kinely-accent, #bef264)",
      color: "var(--kinely-on-accent, #16200a)",
      border: "1px solid transparent",
    },
    outline: {
      background: "transparent",
      color: "inherit",
      border: "1px solid var(--accent-ink, var(--kinely-accent, #bef264))",
    },
    ghost: {
      background: "var(--chip, color-mix(in srgb, currentColor 8%, transparent))",
      color: "inherit",
      border: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
    },
  };

  const rippleBg =
    variant === "solid"
      ? "var(--kinely-on-accent, #16200a)"
      : "var(--accent-ink, var(--kinely-accent, #bef264))";

  return (
    <button
      ref={btnRef}
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: "13px 26px",
        borderRadius: 999,
        font: "inherit",
        fontWeight: 680,
        fontSize: 15.5,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        outlineOffset: 3,
        transition: "transform 160ms ease, border-color 180ms ease",
        ...palette[variant],
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="kn-ripple-wave"
          style={{
            position: "absolute",
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            borderRadius: "50%",
            background: rippleBg,
            pointerEvents: "none",
            animation: `kn-ripple-expand ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
          }}
        />
      ))}
      <span style={{ position: "relative", zIndex: 1 }}>{label || "Button"}</span>
    </button>
  );
}

export default RippleButton;
