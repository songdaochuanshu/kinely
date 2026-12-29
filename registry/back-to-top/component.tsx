import { useEffect, useRef, useState } from "react";

export interface BackToTopProps {
  /** Circular button diameter in px. */
  size?: number;
  /** Display mono percentage readout beside the ring button. */
  showPercent?: boolean;
  /** Scroll fraction (0–0.5) after which the button reaches full opacity. */
  threshold?: number;
  /** Smoothly animate scroll back to top (auto-disabled under reduced motion). */
  smooth?: boolean;
  /** Optional scroll container ref; defaults to window document scroll. */
  containerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * BackToTop — circular back-to-top button encircled by a live SVG
 * radial scroll-progress ring. Tracks either a custom scrollable
 * container or the window document via passive listeners + rAF.
 */
export function BackToTop({
  size = 52,
  showPercent = true,
  threshold = 0.05,
  smooth = true,
  containerRef,
  className,
  style,
}: BackToTopProps) {
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState(false);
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
      if (!rafRef.current) rafRef.current = requestAnimationFrame(compute);
    };

    const host: EventTarget = containerRef?.current ?? window;
    host.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    compute();

    return () => {
      cancelAnimationFrame(rafRef.current);
      host.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", onMotion);
    };
  }, [containerRef]);

  const safeSize = Math.max(38, Math.min(80, Number.isFinite(size) ? size : 52));
  const safeThresh = Math.max(0, Math.min(0.6, Number.isFinite(threshold) ? threshold : 0.05));
  const stroke = 2.8;
  const r = (safeSize - stroke * 2) / 2 - 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.round(progress * 100);
  const active = progress >= safeThresh;

  const scrollTop = () => {
    const behavior: ScrollBehavior = smooth && !reduced ? "smooth" : "auto";
    const target = containerRef?.current;
    if (target) target.scrollTo({ top: 0, behavior });
    else window.scrollTo({ top: 0, behavior });
  };

  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        opacity: active ? 1 : 0.55,
        transition: reduced ? "none" : "opacity 220ms ease",
        ...style,
      }}
    >
      {showPercent ? (
        <span
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 11,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            padding: "3px 9px",
            borderRadius: 999,
            background: "var(--surface, #141b13)",
            border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.16)",
            color: "var(--accent-ink, var(--kinely-accent, #bef264))",
          }}
        >
          {String(pct).padStart(2, "0")}%
        </span>
      ) : null}

      <button
        type="button"
        aria-label={`Back to top (${pct}% scrolled)`}
        onClick={scrollTop}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={{
          position: "relative",
          width: safeSize,
          height: safeSize,
          padding: 0,
          borderRadius: "50%",
          border: 0,
          background: "var(--surface, #141b13)",
          color: "inherit",
          display: "grid",
          placeItems: "center",
          cursor: "pointer",
          boxShadow: "0 6px 18px rgba(0, 0, 0, 0.18)",
          outlineOffset: 3,
        }}
      >
        <svg
          width={safeSize}
          height={safeSize}
          viewBox={`0 0 ${safeSize} ${safeSize}`}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0 }}
        >
          <circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.16}
            strokeWidth={stroke}
          />
          <circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={r}
            fill="none"
            stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress)}
            transform={`rotate(-90 ${safeSize / 2} ${safeSize / 2})`}
          />
        </svg>

        <span
          aria-hidden="true"
          style={{
            fontSize: Math.round(safeSize * 0.36),
            lineHeight: 1,
            color: hovered ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
            transform: hovered && !reduced ? "translateY(-2px)" : "translateY(0)",
            transition: reduced ? "none" : "transform 200ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease",
          }}
        >
          ↑
        </span>
      </button>
    </div>
  );
}

export default BackToTop;
