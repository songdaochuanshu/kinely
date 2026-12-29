import { useEffect, useId, useMemo, useRef, useState } from "react";

export interface LineChartPoint {
  label: string;
  value: number;
}

export interface LineChartDrawProps {
  /** Comma-separated Y values (ignored when `series` is provided). */
  values?: string;
  /** Comma-separated X-axis labels (ignored when `series` is provided). */
  labels?: string;
  /** Optional structured series data. */
  series?: LineChartPoint[];
  /** Line draw animation duration in ms. */
  duration?: number;
  /** Show vertex dots along the line. */
  showDots?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * LineChartDraw — multi-axis SVG line chart with Y-scale grid ticks,
 * mono X labels, sequential vertex pop-in, and hover/arrow-key point
 * inspection. Static under prefers-reduced-motion.
 */
export function LineChartDraw({
  values = "24,42,38,65,58,84,92",
  labels = "MON,TUE,WED,THU,FRI,SAT,SUN",
  series,
  duration = 1200,
  showDots = true,
  className,
  style,
}: LineChartDrawProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const data = useMemo<LineChartPoint[]>(() => {
    if (series && series.length > 0) {
      return series.map((d) => ({
        label: String(d.label ?? ""),
        value: Number.isFinite(d.value) ? d.value : 0,
      }));
    }
    const nums = String(values ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    const lbls = String(labels ?? "")
      .split(",")
      .map((s) => s.trim());
    const safe = nums.length > 0 ? nums : [24, 42, 38, 65, 58, 84, 92];
    return safe.map((v, i) => ({ label: lbls[i] || `P${i + 1}`, value: v }));
  }, [values, labels, series]);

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

  const vbW = 380;
  const vbH = 178;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;

  const rawMin = Math.min(0, ...data.map((d) => d.value));
  const rawMax = Math.max(...data.map((d) => d.value), rawMin + 10);
  const span = rawMax - rawMin || 1;

  const pts = data.map((d, i) => ({
    ...d,
    x: data.length === 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW,
    y: padT + (1 - (d.value - rawMin) / span) * plotH,
  }));

  const pathD = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaD =
    pts.length > 1
      ? `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${padT + plotH} L ${pts[0].x.toFixed(1)} ${padT + plotH} Z`
      : "";

  const ticks = [0, 0.5, 1].map((f) => ({
    y: padT + (1 - f) * plotH,
    val: Math.round(rawMin + f * span),
  }));

  const safeDur = Math.max(200, Math.min(3500, Number.isFinite(duration) ? duration : 1200));
  const current = activeIdx !== null ? pts[Math.min(pts.length - 1, Math.max(0, activeIdx))] : pts[pts.length - 1];
  const gradId = `kn-lc-${uid}`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIdx((i) => ((i ?? pts.length - 1) + 1) % pts.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIdx((i) => ((i ?? pts.length - 1) - 1 + pts.length) % pts.length);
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
        padding: "14px 16px 12px",
        borderRadius: 16,
        border: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 6,
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          fontSize: 11.5,
        }}
      >
        <span style={{ opacity: 0.65, letterSpacing: "0.08em" }}>SERIES // {current.label}</span>
        <strong
          style={{
            color: "var(--accent-ink, var(--kinely-accent, #bef264))",
            fontVariantNumeric: "tabular-nums",
            fontSize: 13.5,
          }}
        >
          {current.value}
        </strong>
      </div>

      <svg
        tabIndex={0}
        role="img"
        aria-label={`Line chart with ${pts.length} points; latest ${pts[pts.length - 1].label}: ${pts[pts.length - 1].value}`}
        viewBox={`0 0 ${vbW} ${vbH}`}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setActiveIdx(null)}
        onBlur={() => setActiveIdx(null)}
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          outlineOffset: 4,
          borderRadius: 8,
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" stopOpacity="0.26" />
            <stop offset="100%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal Y-grid & scale ticks */}
        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={padL}
              y1={t.y}
              x2={vbW - padR}
              y2={t.y}
              stroke="currentColor"
              strokeOpacity={i === 0 ? 0.22 : 0.12}
              strokeDasharray={i === 0 ? undefined : "3 5"}
            />
            <text
              x={padL - 8}
              y={t.y + 3.5}
              textAnchor="end"
              fill="currentColor"
              fillOpacity={0.55}
              style={{ fontFamily: "var(--font-mono, monospace)", fontSize: 10 }}
            >
              {t.val}
            </text>
          </g>
        ))}

        {/* X-axis labels */}
        {pts.map((p, i) => (
          <text
            key={`x-${i}`}
            x={p.x}
            y={vbH - 7}
            textAnchor="middle"
            fill={activeIdx === i ? "var(--accent-ink, #bef264)" : "currentColor"}
            fillOpacity={activeIdx === i ? 1 : 0.58}
            style={{ fontFamily: "var(--font-mono, monospace)", fontSize: 10 }}
          >
            {p.label}
          </text>
        ))}

        {/* Area under line */}
        {areaD ? (
          <path
            d={areaD}
            fill={`url(#${gradId})`}
            style={{
              opacity: drawn || reduced ? 1 : 0,
              transition: reduced ? "none" : `opacity 500ms ease ${Math.round(safeDur * 0.4)}ms`,
            }}
          />
        ) : null}

        {/* Plotted line */}
        <path
          d={pathD}
          pathLength={1}
          fill="none"
          stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: drawn || reduced ? 0 : 1,
            transition: reduced ? "none" : `stroke-dashoffset ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        />

        {/* Vertex dots + invisible pointer hit columns */}
        {pts.map((p, i) => {
          const isSel = activeIdx === i;
          const colW = plotW / Math.max(1, pts.length);
          const delay = Math.round((i / Math.max(1, pts.length - 1)) * safeDur * 0.85);
          return (
            <g key={`pt-${i}`}>
              {showDots || isSel ? (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSel ? 5 : 3.4}
                  fill="var(--surface, #141b13)"
                  stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
                  strokeWidth={2.2}
                  style={{
                    opacity: drawn || reduced ? 1 : 0,
                    transition: reduced ? "none" : `opacity 240ms ease ${delay}ms, r 160ms ease`,
                  }}
                />
              ) : null}
              <rect
                x={p.x - colW / 2}
                y={padT}
                width={colW}
                height={plotH}
                fill="transparent"
                onPointerEnter={() => setActiveIdx(i)}
                style={{ cursor: "pointer" }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default LineChartDraw;
