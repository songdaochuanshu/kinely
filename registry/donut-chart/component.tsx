import { useEffect, useMemo, useRef, useState } from "react";

export interface DonutSegment {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  /** Comma-separated slice values (ignored when `segments` is passed). */
  values?: string;
  /** Comma-separated slice labels (ignored when `segments` is passed). */
  labels?: string;
  /** Optional explicit segment objects. */
  segments?: DonutSegment[];
  /** Ring stroke thickness in px. */
  thickness?: number;
  /** Visual gap between segments in degrees. */
  gap?: number;
  /** SVG ring diameter in px. */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

const DARK_COLORS = ["#bef264", "#34d399", "#2dd4bf", "#facc15", "#86efac", "#a3e635"];
const LIGHT_COLORS = ["#4d7c0f", "#059669", "#0f766e", "#b45309", "#15803d", "#65a30d"];

function detectLight(): boolean {
  if (typeof document === "undefined") return false;
  const theme = document.documentElement.dataset.theme;
  if (theme === "light") return true;
  if (theme === "dark") return false;
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches;
}

/**
 * DonutChart — segmented SVG donut chart whose arcs draw sequentially
 * around the ring on viewport entry. Hovering or keyboard-focusing any
 * legend button highlights its slice and updates the centered tabular
 * readout. Static under prefers-reduced-motion.
 */
export function DonutChart({
  values = "44,28,18,10",
  labels = "Core,Motion,Tokens,Utils",
  segments,
  thickness = 22,
  gap = 2.5,
  size = 152,
  className,
  style,
}: DonutChartProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [light, setLight] = useState(detectLight);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const parsed = useMemo<DonutSegment[]>(() => {
    if (segments && segments.length > 0) {
      return segments.map((s) => ({
        label: String(s.label ?? ""),
        value: Number.isFinite(s.value) ? Math.max(0, s.value) : 0,
        color: s.color,
      }));
    }
    const nums = String(values ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n >= 0);
    const lbls = String(labels ?? "")
      .split(",")
      .map((s) => s.trim());
    const safe = nums.length > 0 ? nums : [44, 28, 18, 10];
    return safe.map((v, i) => ({
      label: lbls[i] || `Item ${i + 1}`,
      value: v,
    }));
  }, [values, labels, segments]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) setShown(true);
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setShown(true);
    };
    mq.addEventListener("change", onMotion);

    const mo = new MutationObserver(() => setLight(detectLight()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (el && !mq.matches) {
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
      mo.disconnect();
      io?.disconnect();
    };
  }, []);

  const total = parsed.reduce((acc, s) => acc + s.value, 0);
  const safeTotal = total > 0 ? total : 1;
  const safeSize = Math.max(110, Math.min(240, Number.isFinite(size) ? size : 152));
  const safeThick = Math.max(6, Math.min(safeSize * 0.28, Number.isFinite(thickness) ? thickness : 22));
  const safeGap = Math.max(0, Math.min(10, Number.isFinite(gap) ? gap : 2.5));
  const palette = light ? LIGHT_COLORS : DARK_COLORS;

  const r = (safeSize - safeThick) / 2 - 4;
  const cx = safeSize / 2;
  const cy = safeSize / 2;
  const circ = 2 * Math.PI * r;
  const gapLen = (safeGap / 360) * circ;

  let accLen = 0;
  const arcs = parsed.map((seg, i) => {
    const frac = seg.value / safeTotal;
    const rawLen = frac * circ;
    const drawLen = Math.max(0, rawLen - (parsed.length > 1 ? gapLen : 0));
    const offset = -accLen;
    accLen += rawLen;
    return {
      ...seg,
      color: seg.color || palette[i % palette.length],
      pct: Math.round(frac * 100),
      drawLen,
      offset,
    };
  });

  const focused = activeIdx !== null ? arcs[activeIdx] : null;

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px 24px",
        width: "100%",
        ...style,
      }}
    >
      <div style={{ position: "relative", width: safeSize, height: safeSize, flex: "none" }}>
        <svg
          width={safeSize}
          height={safeSize}
          viewBox={`0 0 ${safeSize} ${safeSize}`}
          role="img"
          aria-label={`Donut chart: ${arcs.map((a) => `${a.label} ${a.pct}%`).join(", ")}`}
          style={{ display: "block", overflow: "visible" }}
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.1}
            strokeWidth={safeThick}
          />
          {arcs.map((arc, i) => {
            const isSel = activeIdx === i;
            const dimmed = activeIdx !== null && !isSel;
            const len = shown || reduced ? arc.drawLen : 0;
            return (
              <circle
                key={`${arc.label}-${i}`}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={arc.color}
                strokeWidth={isSel ? safeThick + 4 : safeThick}
                strokeOpacity={dimmed ? 0.35 : 1}
                strokeDasharray={`${len} ${circ}`}
                strokeDashoffset={arc.offset}
                transform={`rotate(-90 ${cx} ${cy})`}
                onPointerEnter={() => setActiveIdx(i)}
                onPointerLeave={() => setActiveIdx(null)}
                style={{
                  cursor: "pointer",
                  transition: reduced
                    ? "none"
                    : `stroke-dasharray 760ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 95}ms, stroke-width 200ms ease, stroke-opacity 200ms ease`,
                }}
              />
            );
          })}
        </svg>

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
          <strong
            style={{
              fontSize: Math.round(safeSize * 0.19),
              fontWeight: 820,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {focused ? `${focused.pct}%` : total}
          </strong>
          <span
            style={{
              marginTop: 2,
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 10.5,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              opacity: 0.68,
            }}
          >
            {focused ? focused.label : "TOTAL"}
          </span>
        </div>
      </div>

      <ul
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "grid",
          gap: 6,
          minWidth: 132,
          textAlign: "left",
        }}
      >
        {arcs.map((arc, i) => {
          const isSel = activeIdx === i;
          return (
            <li key={`leg-${i}`}>
              <button
                type="button"
                onPointerEnter={() => setActiveIdx(i)}
                onPointerLeave={() => setActiveIdx(null)}
                onFocus={() => setActiveIdx(i)}
                onBlur={() => setActiveIdx((cur) => (cur === i ? null : cur))}
                onClick={() => setActiveIdx((cur) => (cur === i ? null : i))}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "4px 8px",
                  borderRadius: 8,
                  border: 0,
                  background: isSel ? "color-mix(in srgb, currentColor 9%, transparent)" : "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  fontSize: 13.5,
                  outlineOffset: 2,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span
                    aria-hidden="true"
                    style={{ width: 9, height: 9, borderRadius: 3, background: arc.color, flex: "none" }}
                  />
                  <span>{arc.label}</span>
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                    fontSize: 12,
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    opacity: 0.78,
                  }}
                >
                  {arc.pct}%
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default DonutChart;
