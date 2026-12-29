import { useEffect, useMemo, useRef, useState } from "react";

export interface HeatmapGridProps {
  /** Number of weekly columns (each has 7 daily cells). */
  weeks?: number;
  /** Deterministic pattern seed. */
  seed?: number;
  /** Proportion of active days (0.2–1). */
  density?: number;
  /** Stagger delay per column wave in ms. */
  stagger?: number;
  /** Optional explicit 2D or flat matrix of activity counts. */
  values?: number[];
  className?: string;
  style?: React.CSSProperties;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DARK_LEVELS = [
  "rgba(238, 243, 228, 0.07)",
  "rgba(132, 204, 22, 0.25)",
  "rgba(132, 204, 22, 0.48)",
  "rgba(163, 230, 53, 0.74)",
  "#bef264",
];

const LIGHT_LEVELS = [
  "rgba(26, 36, 16, 0.08)",
  "rgba(101, 163, 13, 0.25)",
  "rgba(101, 163, 13, 0.48)",
  "rgba(77, 124, 15, 0.74)",
  "#3f6212",
];

function detectLight(): boolean {
  if (typeof document === "undefined") return false;
  const t = document.documentElement.dataset.theme;
  if (t === "light") return true;
  if (t === "dark") return false;
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches;
}

/**
 * HeatmapGrid — GitHub-inspired contribution matrix rendered via
 * responsive SVG so any column count scales cleanly to 390px without
 * horizontal overflow. Column-wave entrance, dark/light botanical ramps,
 * and pointer/keyboard cell inspection.
 */
export function HeatmapGrid({
  weeks = 16,
  seed = 42,
  density = 0.68,
  stagger = 28,
  values,
  className,
  style,
}: HeatmapGridProps) {
  const safeWeeks = Math.max(6, Math.min(26, Math.round(Number.isFinite(weeks) ? weeks : 16)));
  const safeSeed = Math.round(Number.isFinite(seed) ? seed : 42);
  const safeDensity = Math.max(0.05, Math.min(1, Number.isFinite(density) ? density : 0.68));
  const safeStagger = Math.max(0, Math.min(120, Number.isFinite(stagger) ? stagger : 28));

  const cells = useMemo(() => {
    const total = safeWeeks * 7;
    const out: { col: number; row: number; count: number; level: number }[] = [];
    let s = (safeSeed * 2654435761) >>> 0;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0xffffffff;
    };

    for (let i = 0; i < total; i++) {
      const col = Math.floor(i / 7);
      const row = i % 7;
      let count = 0;
      if (values && i < values.length) {
        count = Math.max(0, Math.round(values[i] ?? 0));
      } else {
        const weekdayBoost = row < 5 ? 1 : 0.65;
        if (rand() < safeDensity * weekdayBoost) {
          count = Math.max(1, Math.round(Math.pow(rand(), 1.5) * 14));
        }
      }
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      out.push({ col, row, count, level });
    }
    return out;
  }, [safeWeeks, safeSeed, safeDensity, values]);

  const rootRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [light, setLight] = useState(detectLight);
  const [sel, setSel] = useState<number | null>(null);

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
        { threshold: 0.2 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      mo.disconnect();
      io?.disconnect();
    };
  }, []);

  const totalCommits = useMemo(() => cells.reduce((acc, c) => acc + c.count, 0), [cells]);
  const palette = light ? LIGHT_LEVELS : DARK_LEVELS;
  const cell = 13;
  const gap = 3.5;
  const step = cell + gap;
  const vbW = safeWeeks * step - gap;
  const vbH = 7 * step - gap;

  const activeCell = sel !== null ? cells[Math.max(0, Math.min(cells.length - 1, sel))] : null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const cur = sel ?? cells.length - 1;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSel((cur + 7) % cells.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSel((cur - 7 + cells.length) % cells.length);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((cur + 1) % cells.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((cur - 1 + cells.length) % cells.length);
    }
  };

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        width: "100%",
        maxWidth: 440,
        minWidth: 0,
        margin: "0 auto",
        padding: "16px 16px 14px",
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
          alignItems: "baseline",
          gap: 8,
          marginBottom: 10,
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          fontSize: 11.5,
        }}
      >
        <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
          {activeCell
            ? `WK ${String(activeCell.col + 1).padStart(2, "0")} · ${DAYS[activeCell.row].toUpperCase()}`
            : `${totalCommits} CONTRIBUTIONS`}
        </span>
        <span
          style={{
            color: "var(--accent-ink, var(--kinely-accent, #bef264))",
            fontVariantNumeric: "tabular-nums",
            fontWeight: 700,
          }}
        >
          {activeCell ? `${activeCell.count} events` : `${safeWeeks}w`}
        </span>
      </div>

      <svg
        tabIndex={0}
        role="img"
        aria-label={`Activity heatmap across ${safeWeeks} weeks, ${totalCommits} total events`}
        viewBox={`0 0 ${vbW} ${vbH}`}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setSel(null)}
        onBlur={() => setSel(null)}
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          outlineOffset: 4,
          borderRadius: 6,
          overflow: "visible",
        }}
      >
        {cells.map((c, idx) => {
          const isSel = sel === idx;
          const active = shown || reduced;
          const delay = c.col * safeStagger + c.row * 10;
          return (
            <rect
              key={idx}
              x={c.col * step}
              y={c.row * step}
              width={cell}
              height={cell}
              rx={3}
              fill={palette[c.level]}
              stroke={isSel ? "var(--accent-ink, #bef264)" : "none"}
              strokeWidth={isSel ? 1.8 : 0}
              onPointerEnter={() => setSel(idx)}
              style={{
                cursor: "pointer",
                opacity: active ? 1 : 0,
                transformOrigin: `${c.col * step + cell / 2}px ${c.row * step + cell / 2}px`,
                transform: active ? "scale(1)" : "scale(0.55)",
                transition: reduced
                  ? "none"
                  : `opacity 340ms ease ${delay}ms, transform 380ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
              }}
            />
          );
        })}
      </svg>

      <div
        aria-hidden="true"
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 5,
          marginTop: 10,
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          fontSize: 10.5,
          opacity: 0.72,
        }}
      >
        <span>LESS</span>
        {palette.map((bg, i) => (
          <span
            key={i}
            style={{
              width: 10,
              height: 10,
              borderRadius: 2.5,
              background: bg,
              display: "inline-block",
            }}
          />
        ))}
        <span>MORE</span>
      </div>
    </div>
  );
}

export default HeatmapGrid;
