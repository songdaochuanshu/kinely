import { useEffect, useId, useMemo, useRef, useState } from "react";

export interface SparklineDrawProps {
  /** Comma-separated numeric series (ignored when `data` is passed). */
  points?: string;
  /** Optional explicit numeric array. */
  data?: number[];
  /** Line draw animation duration in ms. */
  duration?: number;
  /** Use smooth bezier curves instead of straight segments. */
  smooth?: boolean;
  /** Render soft gradient area fill beneath the line. */
  showArea?: boolean;
  /** Optional mono telemetry title. */
  label?: string;
  /** Chart SVG height in px. */
  height?: number;
  className?: string;
  style?: React.CSSProperties;
}

interface Pt {
  x: number;
  y: number;
  v: number;
}

function buildLinePath(pts: Pt[], smooth: boolean): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  if (!smooth || pts.length === 2) {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
  }
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/**
 * SparklineDraw — editorial SVG telemetry sparkline that draws itself
 * left-to-right on viewport entry, with interactive pointer scrub and
 * Left/Right arrow keyboard inspection. Static under reduced motion.
 */
export function SparklineDraw({
  points = "18,26,22,38,34,52,48,64,59,78,72,91",
  data,
  duration = 1100,
  smooth = true,
  showArea = true,
  label = "THROUGHPUT",
  height = 104,
  className,
  style,
}: SparklineDrawProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = useMemo(() => {
    if (data && data.length > 0) {
      const clean = data.filter((n) => Number.isFinite(n));
      if (clean.length > 0) return clean;
    }
    const parsed = String(points ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return parsed.length > 0 ? parsed : [18, 26, 22, 38, 34, 52, 48, 64, 59, 78, 72, 91];
  }, [points, data]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setDrawn(true);
      return;
    }
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setDrawn(true);
    };
    mq.addEventListener("change", onMotion);

    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setDrawn(true);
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

  const vbW = 360;
  const vbH = Math.max(64, Math.min(200, Number.isFinite(height) ? height : 104));
  const padX = 10;
  const padY = 12;

  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;

  const pts: Pt[] = series.map((v, i) => {
    const x =
      series.length === 1
        ? vbW / 2
        : padX + (i / (series.length - 1)) * (vbW - padX * 2);
    const y = padY + (1 - (v - min) / span) * (vbH - padY * 2);
    return { x, y, v };
  });

  const lineD = buildLinePath(pts, smooth);
  const areaD =
    pts.length > 1
      ? `${lineD} L ${pts[pts.length - 1].x.toFixed(2)} ${vbH - 2} L ${pts[0].x.toFixed(2)} ${vbH - 2} Z`
      : "";

  const activeIndex = hoverIdx !== null ? Math.min(pts.length - 1, Math.max(0, hoverIdx)) : pts.length - 1;
  const activePt = pts[activeIndex];
  const firstVal = series[0];
  const lastVal = series[series.length - 1];
  const deltaPct = firstVal !== 0 ? ((lastVal - firstVal) / Math.abs(firstVal)) * 100 : 0;
  const safeDur = Math.max(120, Math.min(4000, Number.isFinite(duration) ? duration : 1100));
  const gradId = `kn-spark-${uid}`;

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || pts.length <= 1) return;
    const rel = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    setHoverIdx(Math.round(rel * (pts.length - 1)));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setHoverIdx((i) => ((i ?? pts.length - 1) + 1) % pts.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHoverIdx((i) => ((i ?? pts.length - 1) - 1 + pts.length) % pts.length);
    }
  };

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        width: "100%",
        maxWidth: 440,
        margin: "0 auto",
        padding: "16px 18px 14px",
        borderRadius: 16,
        border: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        textAlign: "left",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 10,
          marginBottom: 8,
        }}
      >
        <div>
          <span
            style={{
              display: "block",
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 11,
              letterSpacing: "0.12em",
              opacity: 0.65,
            }}
          >
            {label}
          </span>
          <strong
            style={{
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {activePt.v}
          </strong>
        </div>
        <span
          style={{
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 12,
            fontWeight: 700,
            color: "var(--accent-ink, var(--kinely-accent, #bef264))",
            background: "var(--chip, color-mix(in srgb, currentColor 8%, transparent))",
            borderRadius: 999,
            padding: "3px 10px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {deltaPct >= 0 ? "+" : ""}
          {deltaPct.toFixed(1)}%
        </span>
      </div>

      <svg
        ref={svgRef}
        tabIndex={0}
        role="img"
        aria-label={`${label}: ${series.length} points, latest value ${lastVal}`}
        viewBox={`0 0 ${vbW} ${vbH}`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHoverIdx(null)}
        onKeyDown={onKeyDown}
        onBlur={() => setHoverIdx(null)}
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          cursor: "crosshair",
          outlineOffset: 4,
          borderRadius: 8,
          overflow: "visible",
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal baseline */}
        <line
          x1={padX}
          y1={vbH - 2}
          x2={vbW - padX}
          y2={vbH - 2}
          stroke="currentColor"
          strokeOpacity={0.14}
          strokeDasharray="3 5"
        />

        {/* Area gradient */}
        {showArea && areaD ? (
          <path
            d={areaD}
            fill={`url(#${gradId})`}
            style={{
              opacity: drawn || reduced ? 1 : 0,
              transition: reduced ? "none" : `opacity 520ms ease ${Math.round(safeDur * 0.45)}ms`,
            }}
          />
        ) : null}

        {/* Drawn line */}
        {lineD ? (
          <path
            d={lineD}
            pathLength={1}
            fill="none"
            stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              strokeDasharray: 1,
              strokeDashoffset: drawn || reduced ? 0 : 1,
              transition: reduced
                ? "none"
                : `stroke-dashoffset ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          />
        ) : null}

        {/* Scrub vertical guide + active point */}
        {hoverIdx !== null ? (
          <line
            x1={activePt.x}
            y1={padY * 0.5}
            x2={activePt.x}
            y2={vbH - 2}
            stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
            strokeOpacity={0.45}
            strokeDasharray="2 3"
          />
        ) : null}
        <circle
          cx={activePt.x}
          cy={activePt.y}
          r={hoverIdx !== null ? 5 : 4}
          fill="var(--surface, #141b13)"
          stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
          strokeWidth={2.5}
          style={{
            opacity: drawn || reduced ? 1 : 0,
            transition: reduced ? "none" : "opacity 300ms ease",
          }}
        />
      </svg>
    </div>
  );
}

export default SparklineDraw;
