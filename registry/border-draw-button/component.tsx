import { useEffect, useRef, useState } from "react";

export interface BorderDrawButtonProps {
  /** Button label text. */
  label?: string;
  /** Stroke draw duration in ms. */
  duration?: number;
  /** Use full pill rounding instead of architectural 12px corners. */
  rounded?: boolean;
  /** Draw simultaneously from two opposite corners. */
  dual?: boolean;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * BorderDrawButton — outline button whose SVG accent perimeter draws
 * cleanly around the frame on hover or keyboard focus. Uses ResizeObserver
 * for exact pixel geometry and switches instantly under reduced motion.
 */
export function BorderDrawButton({
  label = "Inspect source",
  duration = 460,
  rounded = false,
  dual = true,
  onClick,
  className,
  style,
}: BorderDrawButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState({ w: 168, h: 48 });
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const el = btnRef.current;
    let ro: ResizeObserver | null = null;
    if (el) {
      const measure = () => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          setBox({ w: Math.round(r.width), h: Math.round(r.height) });
        }
      };
      measure();
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      ro?.disconnect();
    };
  }, [label, rounded]);

  const safeDur = Math.max(150, Math.min(1600, Number.isFinite(duration) ? duration : 460));
  const rx = rounded ? Math.floor(box.h / 2) : 12;

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      className={className}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setActive(true);
      }}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: "13px 26px",
        borderRadius: rx,
        border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
        background: active
          ? "var(--chip, color-mix(in srgb, currentColor 8%, transparent))"
          : "color-mix(in srgb, currentColor 3%, transparent)",
        color: active ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
        font: "inherit",
        fontWeight: 680,
        fontSize: 15,
        cursor: "pointer",
        outlineOffset: 4,
        transition: reduced ? "none" : "background 220ms ease, color 220ms ease",
        ...style,
      }}
    >
      <svg
        aria-hidden="true"
        width={box.w}
        height={box.h}
        viewBox={`0 0 ${box.w} ${box.h}`}
        style={{
          position: "absolute",
          inset: -1,
          width: "calc(100% + 2px)",
          height: "calc(100% + 2px)",
          pointerEvents: "none",
          overflow: "visible",
        }}
      >
        <rect
          x={1}
          y={1}
          width={Math.max(1, box.w - 2)}
          height={Math.max(1, box.h - 2)}
          rx={rx}
          ry={rx}
          fill="none"
          stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
          strokeWidth={1.8}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={dual ? `${active ? 50 : 0} ${active ? 0 : 50}` : "100"}
          strokeDashoffset={dual ? 0 : active ? 0 : 100}
          style={{
            opacity: active ? 1 : 0,
            transition: reduced
              ? "none"
              : dual
                ? `stroke-dasharray ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease`
                : `stroke-dashoffset ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease`,
          }}
        />
      </svg>
      <span>{label || "Button"}</span>
    </button>
  );
}

export default BorderDrawButton;
