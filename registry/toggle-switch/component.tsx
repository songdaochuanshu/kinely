import { useEffect, useState } from "react";

export type ToggleSwitchSize = "sm" | "md" | "lg";

export interface ToggleSwitchProps {
  /** Accessible label displayed beside the switch. */
  label?: string;
  /** Initial checked state in uncontrolled mode. */
  defaultChecked?: boolean;
  /** Controlled checked state. */
  checked?: boolean;
  /** Switch track size preset. */
  size?: ToggleSwitchSize;
  /** Show live mono ON / OFF badge. */
  showState?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
}

const DIMS: Record<ToggleSwitchSize, { w: number; h: number; pad: number }> = {
  sm: { w: 42, h: 24, pad: 3 },
  md: { w: 54, h: 30, pad: 3 },
  lg: { w: 66, h: 36, pad: 4 },
};

/**
 * ToggleSwitch — WAI-ARIA role="switch" toggle with spring-damped thumb
 * travel, subtle press stretch, and optional mono state badge. Snaps
 * immediately under prefers-reduced-motion.
 */
export function ToggleSwitch({
  label = "Offscreen auto-pause",
  defaultChecked = true,
  checked,
  size = "md",
  showState = true,
  disabled = false,
  onChange,
  className,
  style,
}: ToggleSwitchProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setInternal(defaultChecked);
  }, [defaultChecked]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const isOn = checked !== undefined ? checked : internal;
  const dim = DIMS[size] ?? DIMS.md;
  const thumbD = dim.h - dim.pad * 2;
  const stretch = pressed && !reduced ? 4 : 0;
  const thumbW = thumbD + stretch;
  const travel = isOn ? dim.w - dim.pad * 2 - thumbW : 0;

  const toggle = () => {
    if (disabled) return;
    const next = !isOn;
    if (checked === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        maxWidth: "100%",
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-label={label || "Toggle"}
        disabled={disabled}
        onClick={toggle}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        style={{
          position: "relative",
          width: dim.w,
          height: dim.h,
          padding: 0,
          borderRadius: 999,
          border: isOn
            ? "1px solid transparent"
            : "1px solid color-mix(in srgb, currentColor 24%, transparent)",
          background: isOn
            ? "var(--kinely-accent, #bef264)"
            : "color-mix(in srgb, currentColor 10%, transparent)",
          cursor: disabled ? "not-allowed" : "pointer",
          flex: "none",
          outlineOffset: 3,
          transition: reduced ? "none" : "background 220ms ease, border-color 220ms ease",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: dim.pad - 1,
            left: dim.pad - 1,
            width: thumbW,
            height: thumbD,
            borderRadius: 999,
            background: isOn ? "var(--kinely-on-accent, #16200a)" : "currentColor",
            opacity: isOn ? 1 : 0.68,
            transform: `translateX(${travel}px)`,
            transition: reduced
              ? "none"
              : "transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1), width 140ms ease, background 200ms ease",
          }}
        />
      </button>

      {label ? (
        <span
          onClick={toggle}
          style={{
            fontWeight: 620,
            fontSize: 14.5,
            cursor: disabled ? "not-allowed" : "pointer",
            userSelect: "none",
          }}
        >
          {label}
        </span>
      ) : null}

      {showState ? (
        <span
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            minWidth: "3.2ch",
            color: isOn ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
            opacity: isOn ? 1 : 0.52,
          }}
        >
          {isOn ? "ON" : "OFF"}
        </span>
      ) : null}
    </div>
  );
}

export default ToggleSwitch;
