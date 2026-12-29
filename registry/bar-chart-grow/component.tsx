import { useEffect, useMemo, useRef, useState } from "react";

export interface BarChartDatum {
  label: string;
  value: number;
}

export interface BarChartGrowProps {
  /** Comma-separated numeric series (ignored when `data` is passed). */
  values?: string;
  /** Comma-separated bar labels (ignored when `data` is passed). */
  labels?: string;
  /** Optional structured data array. */
  data?: BarChartDatum[];
  /** Stagger delay between bars in ms. */
  stagger?: number;
  /** Show numeric values above each bar. */
  showValues?: boolean;
  /** Plot area height in px. */
  height?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * BarChartGrow — staggered vertical bar chart that scales upward on
 * viewport entry using GPU-composited scaleY transforms (zero layout
 * shift). Keyboard-focusable bars highlight with tabular readouts;
 * static heights under prefers-reduced-motion.
 */
export function BarChartGrow({
  values = "42,68,54,88,76,94",
  labels = "JAN,FEB,MAR,APR,MAY,JUN",
  data,
  stagger = 75,
  showValues = true,
  height = 148,
  className,
  style,
}: BarChartGrowProps) {
  const items = useMemo<BarChartDatum[]>(() => {
    if (data && data.length > 0) {
      return data.map((d) => ({
        label: String(d.label ?? ""),
        value: Number.isFinite(d.value) ? Math.max(0, d.value) : 0,
      }));
    }
    const nums = String(values ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .map((n) => Math.max(0, n));
    const lbls = String(labels ?? "")
      .split(",")
      .map((s) => s.trim());
    const safeNums = nums.length > 0 ? nums : [42, 68, 54, 88, 76, 94];
    return safeNums.map((v, i) => ({
      label: lbls[i] || `S${i + 1}`,
      value: v,
    }));
  }, [values, labels, data]);

  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setShown(true);
      return;
    }
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setShown(true);
    };
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setShown(true);
            io?.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, []);

  const maxVal = Math.max(1, ...items.map((d) => d.value));
  const peakVal = Math.max(...items.map((d) => d.value));
  const safeHeight = Math.max(96, Math.min(280, Number.isFinite(height) ? height : 148));
  const safeStagger = Math.max(0, Math.min(300, Number.isFinite(stagger) ? stagger : 75));

  return (
    <div
      ref={ref}
      className={className}
      role="group"
      aria-label="Bar chart"
      style={{
        width: "100%",
        maxWidth: 440,
        margin: "0 auto",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          height: safeHeight,
          display: "grid",
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
          gap: "clamp(6px, 2vw, 14px)",
          alignItems: "end",
          padding: "24px 6px 0",
          borderBottom: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
        }}
      >
        {/* Dashed background guide lines */}
        {[25, 50, 75].map((pct) => (
          <span
            key={pct}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: `${pct}%`,
              borderTop: "1px dashed color-mix(in srgb, currentColor 13%, transparent)",
              pointerEvents: "none",
            }}
          />
        ))}

        {items.map((item, i) => {
          const ratio = Math.max(0.03, item.value / maxVal);
          const isPeak = item.value === peakVal && peakVal > 0;
          const isActive = activeIdx === i;
          const highlighted = isActive || (activeIdx === null && isPeak);
          const delayMs = i * safeStagger;

          return (
            <div
              key={`${item.label}-${i}`}
              tabIndex={0}
              role="img"
              aria-label={`${item.label}: ${item.value}`}
              onPointerEnter={() => setActiveIdx(i)}
              onPointerLeave={() => setActiveIdx(null)}
              onFocus={() => setActiveIdx(i)}
              onBlur={() => setActiveIdx((cur) => (cur === i ? null : cur))}
              style={{
                position: "relative",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                alignItems: "center",
                cursor: "pointer",
                outlineOffset: 4,
                borderRadius: 6,
              }}
            >
              {showValues || isActive ? (
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                    fontSize: 11,
                    fontWeight: highlighted ? 750 : 500,
                    fontVariantNumeric: "tabular-nums",
                    color: highlighted ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
                    opacity: shown ? (highlighted ? 1 : 0.65) : 0,
                    marginBottom: 6,
                    transition: reduced ? "none" : `opacity 360ms ease ${delayMs + 180}ms`,
                  }}
                >
                  {item.value}
                </span>
              ) : null}

              <div
                aria-hidden="true"
                style={{
                  width: "100%",
                  maxWidth: 42,
                  height: `${(ratio * 82).toFixed(1)}%`,
                  borderRadius: "7px 7px 2px 2px",
                  background: highlighted
                    ? "var(--accent-ink, var(--kinely-accent, #bef264))"
                    : "color-mix(in srgb, var(--accent-ink, #bef264) 36%, transparent)",
                  border: highlighted
                    ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
                    : "1px solid color-mix(in srgb, var(--accent-ink, #bef264) 45%, transparent)",
                  transformOrigin: "bottom",
                  transform: shown || reduced ? "scaleY(1)" : "scaleY(0)",
                  transition: reduced
                    ? "none"
                    : `transform 680ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, background 180ms ease`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Mono X-axis labels */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
          gap: "clamp(6px, 2vw, 14px)",
          padding: "8px 6px 0",
        }}
      >
        {items.map((item, i) => (
          <span
            key={`lbl-${i}`}
            style={{
              textAlign: "center",
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 11,
              letterSpacing: "0.06em",
              opacity: activeIdx === i ? 1 : 0.62,
              color: activeIdx === i ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default BarChartGrow;
