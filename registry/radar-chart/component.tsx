import { useEffect, useMemo, useRef, useState } from "react";

export interface RadarAxis {
  label: string;
  value: number;
}

export interface RadarChartProps {
  /** Comma-separated axis scores (0–100). */
  values?: string;
  /** Comma-separated axis labels. */
  labels?: string;
  /** Optional explicit axes list (3–8 axes). */
  axes?: RadarAxis[];
  /** Number of concentric web rings. */
  rings?: number;
  /** Interior polygon fill opacity (0.05–0.55). */
  fillOpacity?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * RadarChart — multi-axis polygonal spider chart whose data web expands
 * radially from the origin on viewport entry. Supports hover and Left/Right
 * arrow-key axis inspection, and fits 390px cleanly via SVG viewBox.
 */
export function RadarChart({
  values = "96,92,95,90,94,88",
  labels = "Mobile,Theme,Motion,Focus,Perf,DX",
  axes,
  rings = 4,
  fillOpacity = 0.24,
  className,
  style,
}: RadarChartProps) {
  const data = useMemo<RadarAxis[]>(() => {
    if (axes && axes.length >= 3) {
      return axes.map((a) => ({
        label: String(a.label ?? ""),
        value: Math.max(0, Math.min(100, Number.isFinite(a.value) ? a.value : 0)),
      }));
    }
    const nums = String(values ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .map((n) => Math.max(0, Math.min(100, n)));
    const lbls = String(labels ?? "")
      .split(",")
      .map((s) => s.trim());
    const safe = nums.length >= 3 ? nums : [96, 92, 95, 90, 94, 88];
    return safe.map((v, i) => ({ label: lbls[i] || `A${i + 1}`, value: v }));
  }, [values, labels, axes]);

  const rootRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [sel, setSel] = useState<number | null>(null);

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

    const el = rootRef.current;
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

  const n = data.length;
  const safeRings = Math.max(2, Math.min(6, Math.round(Number.isFinite(rings) ? rings : 4)));
  const safeFill = Math.max(0.04, Math.min(0.6, Number.isFinite(fillOpacity) ? fillOpacity : 0.24));

  const cx = 140;
  const cy = 112;
  const maxR = 72;

  const vertex = (i: number, radius: number) => {
    const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: cx + Math.cos(ang) * radius, y: cy + Math.sin(ang) * radius };
  };

  const polyPoints = data
    .map((d, i) => {
      const p = vertex(i, (d.value / 100) * maxR);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const active = shown || reduced;
  const focused = sel !== null ? data[sel % n] : null;

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        width: "100%",
        maxWidth: 300,
        margin: "0 auto",
        ...style,
      }}
    >
      <svg
        tabIndex={0}
        role="img"
        aria-label={`Radar chart: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}
        viewBox="0 0 280 224"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            setSel((i) => ((i ?? -1) + 1) % n);
          } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            setSel((i) => ((i ?? 0) - 1 + n) % n);
          }
        }}
        onPointerLeave={() => setSel(null)}
        onBlur={() => setSel(null)}
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          outlineOffset: 4,
          borderRadius: 10,
        }}
      >
        {/* Concentric web polygons */}
        {Array.from({ length: safeRings }, (_, rIdx) => {
          const rad = ((rIdx + 1) / safeRings) * maxR;
          const pts = Array.from({ length: n }, (__, i) => {
            const p = vertex(i, rad);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(" ");
          return (
            <polygon
              key={rIdx}
              points={pts}
              fill="none"
              stroke="currentColor"
              strokeOpacity={rIdx === safeRings - 1 ? 0.22 : 0.11}
              strokeDasharray={rIdx === safeRings - 1 ? undefined : "2 3"}
            />
          );
        })}

        {/* Radial spokes & labels */}
        {data.map((d, i) => {
          const outer = vertex(i, maxR);
          const lbl = vertex(i, maxR + 20);
          const isSel = sel === i;
          return (
            <g key={i}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="currentColor"
                strokeOpacity={isSel ? 0.4 : 0.14}
              />
              <text
                x={lbl.x}
                y={lbl.y + 3.5}
                textAnchor="middle"
                fill={isSel ? "var(--accent-ink, #bef264)" : "currentColor"}
                fillOpacity={isSel ? 1 : 0.72}
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 10,
                  fontWeight: isSel ? 750 : 550,
                }}
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* Data web polygon */}
        <g
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            transform: active ? "scale(1)" : "scale(0.08)",
            opacity: active ? 1 : 0,
            transition: reduced
              ? "none"
              : "transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
          }}
        >
          <polygon
            points={polyPoints}
            fill="var(--accent-ink, var(--kinely-accent, #bef264))"
            fillOpacity={safeFill}
            stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {data.map((d, i) => {
            const p = vertex(i, (d.value / 100) * maxR);
            const isSel = sel === i;
            return (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={isSel ? 5.2 : 3.5}
                fill="var(--surface, #141b13)"
                stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
                strokeWidth={2.2}
                onPointerEnter={() => setSel(i)}
                style={{ cursor: "pointer" }}
              />
            );
          })}
        </g>
      </svg>

      <div
        aria-hidden="true"
        style={{
          textAlign: "center",
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          fontSize: 11,
          letterSpacing: "0.08em",
          opacity: 0.72,
          marginTop: -4,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {focused
          ? `${focused.label.toUpperCase()} // ${focused.value}/100`
          : `AVG // ${Math.round(data.reduce((a, b) => a + b.value, 0) / n)}/100`}
      </div>
    </div>
  );
}

export default RadarChart;
