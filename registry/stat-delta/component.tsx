import { useEffect, useRef, useState } from "react";

export interface StatDeltaProps {
  /** Mono metric caption. */
  label?: string;
  /** Primary numeric figure. */
  value?: number;
  /** Unit suffix beside the figure. */
  unit?: string;
  /** Percentage delta (positive = up arrow, negative = down arrow). */
  delta?: number;
  /** Comparison period note. */
  period?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * StatDelta — KPI metric card pairing an eased tabular count-up with an
 * animated directional trend badge (up/down arrow) and comparison bar.
 * Cancels rAF offscreen and renders immediately under reduced motion.
 */
export function StatDelta({
  label = "MAIN BUNDLE",
  value = 434,
  unit = "kB",
  delta = 24.8,
  period = "vs last cycle",
  className,
  style,
}: StatDeltaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const enteredRef = useRef(false);
  const currentValRef = useRef(0);
  const [display, setDisplay] = useState(0);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);

  const safeVal = Number.isFinite(value) ? value : 0;
  const safeDelta = Number.isFinite(delta) ? delta : 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);

    let raf = 0;
    const animateTo = (to: number) => {
      cancelAnimationFrame(raf);
      if (mq.matches) {
        currentValRef.current = to;
        setDisplay(to);
        setShown(true);
        return;
      }
      setShown(true);
      const from = currentValRef.current;
      const t0 = performance.now();
      const dur = 950;
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const next = from + (to - from) * eased;
        currentValRef.current = next;
        setDisplay(next);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    if (enteredRef.current) {
      animateTo(safeVal);
      return () => cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          enteredRef.current = true;
          animateTo(safeVal);
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [safeVal]);

  const up = safeDelta >= 0;
  const deltaColor = up
    ? "var(--accent-ink, var(--kinely-accent, #bef264))"
    : "#f59e0b";
  const barRatio = Math.min(1, Math.max(0.12, Math.abs(safeDelta) / 60));

  return (
    <div
      ref={ref}
      className={className}
      style={{
        width: "100%",
        maxWidth: 380,
        margin: "0 auto",
        padding: "20px 22px 18px",
        borderRadius: 18,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        textAlign: "left",
        ...style,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <span
          style={{
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 11,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            opacity: 0.66,
          }}
        >
          {label}
        </span>

        {/* Directional delta pill */}
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "3px 10px",
            borderRadius: 999,
            border: `1px solid color-mix(in srgb, ${deltaColor} 38%, transparent)`,
            background: `color-mix(in srgb, ${deltaColor} 13%, transparent)`,
            color: deltaColor,
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 12,
            fontWeight: 750,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: "inline-block",
              transform: shown || reduced ? "translateY(0)" : `translateY(${up ? 5 : -5}px)`,
              transition: reduced ? "none" : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {up ? "▲" : "▼"}
          </span>
          {up ? "+" : ""}
          {safeDelta.toFixed(1)}%
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "10px 0 12px" }}>
        <strong
          style={{
            fontSize: 38,
            fontWeight: 820,
            letterSpacing: "-0.035em",
            lineHeight: 1.05,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.round(display).toLocaleString("en-US")}
        </strong>
        {unit ? (
          <span
            style={{
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 14,
              opacity: 0.68,
            }}
          >
            {unit}
          </span>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        style={{
          height: 4,
          borderRadius: 999,
          background: "color-mix(in srgb, currentColor 11%, transparent)",
          overflow: "hidden",
          marginBottom: 8,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            background: deltaColor,
            transformOrigin: "0% 50%",
            transform: shown || reduced ? `scaleX(${barRatio.toFixed(3)})` : "scaleX(0)",
            transition: reduced ? "none" : "transform 720ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </div>

      {period ? <div style={{ fontSize: 12.5, opacity: 0.6 }}>{period}</div> : null}
    </div>
  );
}

export default StatDelta;
