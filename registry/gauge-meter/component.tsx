import { useEffect, useId, useRef, useState } from "react";

export interface GaugeMeterProps {
  /** Current reading (0 to max). */
  value?: number;
  /** Maximum scale reading. */
  max?: number;
  /** Mono instrument caption. */
  label?: string;
  /** Optional unit shown beside the digital readout. */
  unit?: string;
  /** Needle sweep duration in ms. */
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

/**
 * GaugeMeter — 220° radial dial instrument with graduated ticks,
 * eased rAF needle sweep, and tabular digital readout. Pauses/cancels
 * rAF offscreen and renders statically under prefers-reduced-motion.
 */
export function GaugeMeter({
  value = 74,
  max = 100,
  label = "FRAME BUDGET",
  unit = "fps",
  duration = 1100,
  className,
  style,
}: GaugeMeterProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(0);
  const enteredRef = useRef(false);
  const [display, setDisplay] = useState(0);

  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeVal = Number.isFinite(value) ? Math.max(0, Math.min(safeMax, value)) : 0;
  const safeDur = Math.max(0, Number.isFinite(duration) ? duration : 1100);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const sweepTo = (to: number) => {
      cancelAnimationFrame(raf);
      if (mq.matches || safeDur === 0) {
        currentRef.current = to;
        setDisplay(to);
        return;
      }
      const from = currentRef.current;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / Math.max(1, safeDur));
        // Gentle damped overshoot then settle
        const eased = 1 - Math.pow(1 - p, 3);
        const v = from + (to - from) * eased;
        currentRef.current = v;
        setDisplay(v);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    if (enteredRef.current) {
      sweepTo(safeVal);
      return () => cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          enteredRef.current = true;
          sweepTo(safeVal);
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
  }, [safeVal, safeDur]);

  const startAngle = -110;
  const endAngle = 110;
  const frac = Math.max(0, Math.min(1, display / safeMax));
  const needleAngle = startAngle + frac * (endAngle - startAngle);

  const cx = 120;
  const cy = 112;
  const r = 84;
  const trackD = describeArc(cx, cy, r, startAngle, endAngle);
  const gradId = `kn-gm-${uid}`;

  const tickCount = 22;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const f = i / tickCount;
    const deg = startAngle + f * (endAngle - startAngle);
    const major = i % 5 === 0;
    const p1 = polar(cx, cy, r + 10, deg);
    const p2 = polar(cx, cy, r + (major ? 18 : 14), deg);
    return { p1, p2, major, lit: f <= frac };
  });

  const tip = polar(cx, cy, r - 12, needleAngle);
  const tail = polar(cx, cy, -12, needleAngle);

  return (
    <div
      ref={rootRef}
      role="meter"
      aria-label={label || "Gauge"}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={Math.round(safeVal)}
      className={className}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        maxWidth: 256,
        ...style,
      }}
    >
      <svg
        viewBox="0 0 240 166"
        aria-hidden="true"
        style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="65%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" />
            <stop offset="100%" stopColor="#facc15" />
          </linearGradient>
        </defs>

        {/* Scale ticks */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.p1.x}
            y1={t.p1.y}
            x2={t.p2.x}
            y2={t.p2.y}
            stroke={t.lit ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "currentColor"}
            strokeOpacity={t.lit ? (t.major ? 0.95 : 0.65) : t.major ? 0.28 : 0.14}
            strokeWidth={t.major ? 2 : 1.2}
            strokeLinecap="round"
          />
        ))}

        {/* Background arc */}
        <path
          d={trackD}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.13}
          strokeWidth={11}
          strokeLinecap="round"
        />

        {/* Active arc */}
        <path
          d={trackD}
          pathLength={1}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={1}
          strokeDashoffset={1 - frac}
        />

        {/* Needle */}
        <line
          x1={tail.x}
          y1={tail.y}
          x2={tip.x}
          y2={tip.y}
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        <circle
          cx={cx}
          cy={cy}
          r={6}
          fill="var(--surface, #141b13)"
          stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
          strokeWidth={2.5}
        />

        {/* Digital readout */}
        <text
          x={cx}
          y={cy + 34}
          textAnchor="middle"
          fill="currentColor"
          style={{
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.round(display)}
          {unit ? (
            <tspan
              dx={3}
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: 12,
                fontWeight: 650,
                opacity: 0.68,
              }}
            >
              {unit}
            </tspan>
          ) : null}
        </text>
      </svg>

      {label ? (
        <span
          aria-hidden="true"
          style={{
            marginTop: -2,
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 11,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            opacity: 0.65,
          }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}

export default GaugeMeter;
