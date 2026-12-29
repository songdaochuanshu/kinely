import { useEffect, useRef, useState } from "react";

export interface PaginationDotsProps {
  /** Total number of pages/slides. */
  count?: number;
  /** Auto-advance slides with an internal progress fill inside the active capsule. */
  autoPlay?: boolean;
  /** Auto-advance interval in ms. */
  interval?: number;
  /** Display previous/next micro-buttons. */
  showArrows?: boolean;
  value?: number;
  onChange?: (index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-page-fill {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
`;

/**
 * PaginationDots — interactive carousel indicator bar where the active
 * dot morphs into a progress-filling capsule. Pauses automatically
 * offscreen, when tab-hidden, on hover/focus, and under reduced motion.
 */
export function PaginationDots({
  count = 5,
  autoPlay = true,
  interval = 2600,
  showArrows = true,
  value,
  onChange,
  className,
  style,
}: PaginationDotsProps) {
  const safeCount = Math.max(2, Math.min(12, Math.round(Number.isFinite(count) ? count : 5)));
  const safeInterval = Math.max(800, Math.min(10000, Number.isFinite(interval) ? interval : 2600));

  const rootRef = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  const active = (value !== undefined ? value : internal) % safeCount;

  const go = (next: number) => {
    const idx = ((next % safeCount) + safeCount) % safeCount;
    if (value === undefined) setInternal(idx);
    onChange?.(idx);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 });
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  const running = autoPlay && !reduced && !paused && visible && tabVisible;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      go(active + 1);
    }, safeInterval);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, active, safeInterval, safeCount]);

  return (
    <div
      ref={rootRef}
      role="toolbar"
      aria-label="Slide pagination"
      className={className}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(active + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(active - 1);
        }
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "7px 12px",
        borderRadius: 999,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        maxWidth: "100%",
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>

      {showArrows ? (
        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => go(active - 1)}
          style={{
            width: 24,
            height: 24,
            padding: 0,
            borderRadius: "50%",
            border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
            background: "transparent",
            color: "inherit",
            fontSize: 12,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          ‹
        </button>
      ) : null}

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {Array.from({ length: safeCount }, (_, i) => {
          const isCur = i === active;
          return (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1} of ${safeCount}`}
              aria-current={isCur ? "true" : undefined}
              onClick={() => go(i)}
              style={{
                position: "relative",
                overflow: "hidden",
                width: isCur ? 30 : 9,
                height: 9,
                padding: 0,
                borderRadius: 999,
                border: 0,
                background: isCur
                  ? autoPlay && !reduced
                    ? "color-mix(in srgb, var(--accent-ink, #bef264) 28%, transparent)"
                    : "var(--accent-ink, var(--kinely-accent, #bef264))"
                  : "color-mix(in srgb, currentColor 24%, transparent)",
                cursor: "pointer",
                transition: reduced
                  ? "none"
                  : "width 280ms cubic-bezier(0.22, 1, 0.36, 1), background 200ms ease",
                outlineOffset: 3,
              }}
            >
              {isCur && autoPlay && !reduced ? (
                <span
                  key={`${active}-${running}`}
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "var(--accent-ink, var(--kinely-accent, #bef264))",
                    transformOrigin: "0% 50%",
                    animation: `kn-page-fill ${safeInterval}ms linear forwards`,
                    animationPlayState: running ? "running" : "paused",
                  }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {showArrows ? (
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => go(active + 1)}
          style={{
            width: 24,
            height: 24,
            padding: 0,
            borderRadius: "50%",
            border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
            background: "transparent",
            color: "inherit",
            fontSize: 12,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          ›
        </button>
      ) : null}

      <span
        aria-hidden="true"
        style={{
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          fontSize: 11,
          fontVariantNumeric: "tabular-nums",
          opacity: 0.68,
          marginLeft: 2,
        }}
      >
        {String(active + 1).padStart(2, "0")}/{String(safeCount).padStart(2, "0")}
      </span>
    </div>
  );
}

export default PaginationDots;
