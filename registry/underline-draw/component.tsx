import { useEffect, useRef, useState } from "react";

export type UnderlineVariant = "arc" | "straight" | "double";
export type UnderlineTrigger = "hover" | "view" | "always";

export interface UnderlineDrawProps {
  /** Link or emphasized editorial phrase. */
  text?: string;
  /** SVG underline stroke shape. */
  variant?: UnderlineVariant;
  /** When the stroke draws in: on viewport entry, hover/focus, or always. */
  trigger?: UnderlineTrigger;
  /** Stroke thickness in px. */
  thickness?: number;
  /** Optional navigation href (renders an <a> when provided). */
  href?: string;
  onClick?: () => void;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * UnderlineDraw — editorial phrase with a hand-tuned SVG stroke
 * underline that draws across smoothly on viewport entry or hover/focus.
 * Keyboard-focusable, zero layout shift, and static under
 * prefers-reduced-motion.
 */
export function UnderlineDraw({
  text = "Read the motion spec",
  variant = "arc",
  trigger = "view",
  thickness = 3,
  href,
  onClick,
  color,
  className,
  style,
}: UnderlineDrawProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el && trigger === "view") {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setInView(true);
            io?.disconnect();
          }
        },
        { threshold: 0.3 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, [trigger]);

  const drawn =
    reduced ||
    trigger === "always" ||
    (trigger === "view" && inView) ||
    (trigger === "hover" && hovered);

  const safeStroke = Math.max(1, Math.min(8, Number.isFinite(thickness) ? thickness : 3));
  const strokeColor = color ?? "var(--accent-ink, var(--kinely-accent, #bef264))";

  const strokeStyle = (delayMs = 0): React.CSSProperties => ({
    strokeDasharray: 1,
    strokeDashoffset: drawn ? 0 : 1,
    transition: reduced
      ? "none"
      : `stroke-dashoffset 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
  });

  const content = (
    <>
      <span>{text || "\u00A0"}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 18"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: -6,
          width: "100%",
          height: 14,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        {variant === "straight" && (
          <path
            d="M 2 9 L 198 9"
            pathLength={1}
            fill="none"
            stroke={strokeColor}
            strokeWidth={safeStroke}
            strokeLinecap="round"
            style={strokeStyle(0)}
          />
        )}
        {variant === "arc" && (
          <path
            d="M 2 13 Q 100 2 198 11"
            pathLength={1}
            fill="none"
            stroke={strokeColor}
            strokeWidth={safeStroke}
            strokeLinecap="round"
            style={strokeStyle(0)}
          />
        )}
        {variant === "double" && (
          <>
            <path
              d="M 2 7 Q 100 4 198 7"
              pathLength={1}
              fill="none"
              stroke={strokeColor}
              strokeWidth={safeStroke}
              strokeLinecap="round"
              style={strokeStyle(0)}
            />
            <path
              d="M 14 14 Q 108 11 190 13"
              pathLength={1}
              fill="none"
              stroke={strokeColor}
              strokeOpacity={0.6}
              strokeWidth={Math.max(1, safeStroke * 0.72)}
              strokeLinecap="round"
              style={strokeStyle(110)}
            />
          </>
        )}
      </svg>
    </>
  );

  const sharedStyle: React.CSSProperties = {
    position: "relative",
    display: "inline-block",
    textDecoration: "none",
    paddingBottom: 4,
    cursor: href || onClick || trigger === "hover" ? "pointer" : "default",
    outlineOffset: 5,
    borderRadius: 4,
    ...style,
  };

  const handlers = {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
  };

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        className={className}
        style={sharedStyle}
        {...handlers}
      >
        {content}
      </a>
    );
  }

  return (
    <span
      ref={ref as React.RefObject<HTMLSpanElement>}
      tabIndex={trigger === "hover" || onClick ? 0 : undefined}
      role={onClick ? "button" : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={className}
      style={sharedStyle}
      {...handlers}
    >
      {content}
    </span>
  );
}

export default UnderlineDraw;
