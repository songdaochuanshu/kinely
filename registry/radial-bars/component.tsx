"use client";

import type { CSSProperties } from "react";

export interface RadialBar {
  label: string;
  value: number;
  color?: string;
}

export interface RadialBarsProps {
  title?: string;
  bars?: readonly RadialBar[];
  max?: number;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly RadialBar[] = [
  { label: "Design", value: 82 },
  { label: "Build", value: 59 },
  { label: "Review", value: 31 },
];
const palette = ["#43886f", "#626dd5", "#b16e32", "#b25588", "#517d99", "#9861a8"];

export default function RadialBars({
  title = "Sprint capacity", bars = sample, max = 100, className, style,
}: RadialBarsProps) {
  const ceiling = Number.isFinite(max) && max > 0 ? max : 100;
  const entries = bars.map((bar, index) => ({
    ...bar,
    color: bar.color ?? palette[index % palette.length],
    fraction: Number.isFinite(bar.value) ? Math.max(0, Math.min(1, bar.value / ceiling)) : 0,
  }));
  const rings = entries.slice(0, 6);

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {entries.length ? (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginTop: 8 }}>
          <svg viewBox="0 0 128 128" aria-hidden="true" style={{ width: "min(100%, 128px)", flex: "0 1 128px" }}>
            {rings.map((item, index) => (
              <g key={index} transform="rotate(-90 64 64)">
                <circle cx="64" cy="64" r={55 - 8 * index} fill="none" stroke="currentColor" strokeWidth="5" opacity={0.13} />
                {item.fraction > 0 && <circle cx="64" cy="64" r={55 - 8 * index} fill="none" pathLength="100"
                  stroke={item.color} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${100 * item.fraction} 100`} />}
              </g>
            ))}
          </svg>
          <ul style={{ display: "grid", gap: 5, flex: "1 1 100px", minWidth: 0, padding: 0, margin: 0, listStyle: "none", fontSize: ".84em" }}>
            {entries.map((item, index) => (
              <li key={index} style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                {index < rings.length && <span aria-hidden="true" style={{
                  background: item.color, width: 7, height: 7, borderRadius: "50%", flex: "0 0 7px",
                }} />}
                <span style={{ minWidth: 0 }}>{item.label}</span>
                <strong style={{ marginInlineStart: "auto" }}>{(item.fraction * 100).toLocaleString(undefined, { maximumFractionDigits: 1 })}%</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : <p>No values to plot.</p>}
    </figure>
  );
}
