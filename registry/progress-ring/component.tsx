import { useEffect, useId, useRef, useState } from "react";

export interface ProgressRingProps {
  /** Current value (0 to max). */
  value?: number;
  /** Maximum value representing 100%. */
  max?: number;
  /** Outer ring diameter in px. */
  size?: number;
  /** Ring stroke thickness in px. */
  strokeWidth?: number;
  /** Sweep animation duration in ms. */
  duration?: number;
  /** Mono sub-label centered beneath the percentage. */
  label?: string;
  /** Show centered numeric percentage readout. */
  showValue?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ProgressRing — precision SVG radial gauge that eases into its target
 * value on viewport entry and whenever `value` updates. Uses tabular
 * numerals to prevent jitter, pauses/cancels rAF offscreen, and renders
 * statically under prefers-reduced-motion.
 */
export function ProgressRing({
  value = 78,
  max = 100,
  size = 156,
  strokeWidth = 11,
  duration = 1100,
  label = "CHECKED",
  showValue = true,
  className,
  style,
}: ProgressRingProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(0);
  const enteredRef = useRef(false);
  const [displayPct, setDisplayPct] = useState(0);

  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeVal = Number.isFinite(value) ? Math.max(0, Math.min(safeMax, value)) : 0;
  const targetPct = (safeVal / safeMax) * 100;
  const safeSize = Math.max(72, Math.min(280, Number.isFinite(size) ? size : 156));
  const safeStroke = Math.max(3, Math.min(safeSize * 0.22, Number.isFinite(strokeWidth) ? strokeWidth : 11));
  const safeDur = Math.max(0, Number.isFinite(duration) ? duration : 1100);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const animateTo = (to: number) => {
      cancelAnimationFrame(raf);
      if (mq.matches || safeDur === 0) {
        currentRef.current = to;
        setDisplayPct(to);
        return;
      }
      const from = currentRef.current;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / Math.max(1, safeDur));
        const eased = 1 - Math.pow(1 - p, 3);
        const next = from + (to - from) * eased;
        currentRef.current = next;
        setDisplayPct(next);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    if (enteredRef.current) {
      animateTo(targetPct);
      return () => cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          enteredRef.current = true;
          animateTo(targetPct);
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
  }, [targetPct, safeDur]);

  const radius = (safeSize - safeStroke) / 2 - 4;
  const cx = safeSize / 2;
  const cy = safeSize / 2;
  const circ = 2 * Math.PI * radius;
  const clampedDisplay = Math.max(0, Math.min(100, displayPct));
  const dashOffset = circ * (1 - clampedDisplay / 100);
  const tipAngle = -Math.PI / 2 + (clampedDisplay / 100) * Math.PI * 2;
  const tipX = cx + Math.cos(tipAngle) * radius;
  const tipY = cy + Math.sin(tipAngle) * radius;
  const gradId = `kn-ring-${uid}`;

  return (
    <div
      ref={rootRef}
      role="progressbar"
      aria-label={label || "Progress"}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={Math.round(safeVal)}
      className={className}
      style={{
        position: "relative",
        display: "inline-grid",
        placeItems: "center",
        width: safeSize,
        height: safeSize,
        ...style,
      }}
    >
      <svg
        width={safeSize}
        height={safeSize}
        viewBox={`0 0 ${safeSize} ${safeSize}`}
        aria-hidden="true"
        style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        {/* Outer precision tick ring */}
        <circle
          cx={cx}
          cy={cy}
          r={radius + safeStroke * 0.52 + 2}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.14}
          strokeWidth={1}
          strokeDasharray="2 6"
        />
        {/* Base track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.12}
          strokeWidth={safeStroke}
        />
        {/* Active progress arc */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={safeStroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {/* Endpoint highlight dot */}
        {clampedDisplay > 1 ? (
          <circle
            cx={tipX}
            cy={tipY}
            r={Math.max(2.5, safeStroke * 0.34)}
            fill="var(--surface, #141b13)"
            stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
            strokeWidth={2}
          />
        ) : null}
      </svg>

      {showValue ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontSize: Math.round(safeSize * 0.22),
              fontWeight: 820,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {Math.round(clampedDisplay)}%
          </span>
          {label ? (
            <span
              style={{
                marginTop: 4,
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: Math.max(9.5, Math.round(safeSize * 0.068)),
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                opacity: 0.65,
              }}
            >
              {label}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default ProgressRing;
