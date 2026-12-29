import { useEffect, useRef, useState } from "react";

export type ProgressPosition = "sticky" | "fixed";

export interface ScrollProgressBarProps {
  /** Bar thickness in px. */
  height?: number;
  /** Sticky pins to top of its scroll container; fixed pins to top of viewport. */
  position?: ProgressPosition;
  /** Show a floating mono percentage badge. */
  showPercent?: boolean;
  /** Render soft luminescence along the active bar. */
  glow?: boolean;
  /** Optional scroll container ref; defaults to tracking window scroll. */
  containerRef?: React.RefObject<HTMLElement | null>;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ScrollProgressBar — GPU-composited reading progress indicator driven
 * by passive scroll listeners + rAF. Tracks either a custom scrollable
 * container or the window document, with zero layout thrash.
 */
export function ScrollProgressBar({
  height = 4,
  position = "sticky",
  showPercent = true,
  glow = true,
  containerRef,
  color,
  className,
  style,
}: ScrollProgressBarProps) {
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);
  const rafRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const compute = () => {
      rafRef.current = 0;
      const target = containerRef?.current;
      if (target) {
        const max = target.scrollHeight - target.clientHeight;
        setProgress(max > 0 ? Math.max(0, Math.min(1, target.scrollTop / max)) : 0);
      } else {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0);
      }
    };

    const schedule = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(compute);
    };

    const target = containerRef?.current;
    const scrollHost: EventTarget = target ?? window;
    scrollHost.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    compute();

    return () => {
      cancelAnimationFrame(rafRef.current);
      scrollHost.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", onMotion);
    };
  }, [containerRef]);

  const safeHeight = Math.max(2, Math.min(12, Number.isFinite(height) ? height : 4));
  const pct = Math.round(progress * 100);
  const barColor = color ?? "var(--accent-ink, var(--kinely-accent, #bef264))";

  return (
    <div
      role="progressbar"
      aria-label="Scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={className}
      style={{
        position: position === "fixed" ? "fixed" : "sticky",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        pointerEvents: "none",
        ...style,
      }}
    >
      <div
        style={{
          width: "100%",
          height: safeHeight,
          background: "color-mix(in srgb, currentColor 12%, transparent)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            background: barColor,
            transformOrigin: "0% 50%",
            transform: `scaleX(${progress.toFixed(4)})`,
            transition: reduced ? "none" : "transform 60ms linear",
            boxShadow: glow ? `0 0 12px ${barColor}` : "none",
            willChange: "transform",
          }}
        />
      </div>

      {showPercent ? (
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "6px 10px 0" }}>
          <span
            style={{
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              fontVariantNumeric: "tabular-nums",
              padding: "2px 8px",
              borderRadius: 999,
              background: "var(--surface, #141b13)",
              border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
              color: barColor,
            }}
          >
            {String(pct).padStart(2, "0")}%
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default ScrollProgressBar;
