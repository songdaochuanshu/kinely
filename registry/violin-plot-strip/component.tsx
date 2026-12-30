"use client";

import type { CSSProperties } from "react";

export interface ViolinGroup {
  label: string;
  values: readonly number[];
}
export interface ViolinPlotStripProps {
  title?: string;
  bandwidth?: number;
  groups?: readonly ViolinGroup[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly ViolinGroup[] = [
  { label: "Morning", values: [4, 5, 7, 7.5, 8, 9, 10, 13] },
  { label: "Afternoon", values: [3, 5, 7, 7.5, 12, 13, 14, 15, 17] },
  { label: "Evening", values: [6, 8, 8, 9, 9, 10, 11, 12] },
];
const format = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 6, notation: "compact" });

export default function ViolinPlotStrip({
  title = "Session lengths", bandwidth = .13, groups = sample, className, style,
}: ViolinPlotStripProps) {
  const data = groups.map(group => ({
    label: group.label, values: group.values.filter(Number.isFinite).sort((a, b) => a - b),
  })).filter(group => group.values.length);
  const scale = data.reduce((max, { values }) => Math.max(max, Math.abs(values[0]), Math.abs(values[values.length - 1])), 1);
  const low = data.reduce((min, { values }) => Math.min(min, values[0] / scale), Infinity);
  const high = data.reduce((max, { values }) => Math.max(max, values[values.length - 1] / scale), -Infinity);
  const span = high - low || .2;
  const smoothing = span * (Number.isFinite(bandwidth) ? Math.max(.035, Math.min(.35, bandwidth)) : .13);
  const start = low - smoothing * 1.8;
  const end = high + smoothing * 1.8;
  const position = (value: number) => 7 + (value - start) * 206 / (end - start);

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {data.length ? <>
        <ul style={{ display: "grid", gap: 4, padding: 0, margin: "5px 0", listStyle: "none", fontSize: ".78em" }}>
          {data.map(({ label, values }, index) => {
            const observed = values.map(value => value / scale);
            const curve = Array.from({ length: 41 }, (_, i) => {
              const t = start + (end - start) * i / 40;
              const density = observed.reduce((sum, value) => sum + Math.exp(-.5 * ((t - value) / smoothing) ** 2), 0);
              return { x: position(t), density };
            });
            const max = Math.max(Number.EPSILON, ...curve.map(point => point.density));
            const upper = curve.map(({ x, density }) => `${x},${16 - 12 * density / max}`);
            const lower = curve.map(({ x, density }) => `${x},${16 + 12 * density / max}`).reverse();
            const mid = (values.length - 1) / 2;
            const median = values[Math.floor(mid)] / 2 + values[Math.ceil(mid)] / 2;
            return <li key={index} style={{ display: "grid", gridTemplateColumns: "minmax(0, 29%) minmax(0, 1fr)", alignItems: "center", gap: 5 }}>
              <span>{label}</span>
              <svg width="100%" viewBox="0 0 220 32" role="img"
                aria-label={`${values.length} samples, min ${format.format(values[0])}, median ${format.format(median)}, max ${format.format(values.at(-1) ?? 0)}`}>
                <path d="M7 16H213" stroke="currentColor" opacity={.25} />
                <polygon points={[...upper, ...lower].join(" ")} fill="currentColor" fillOpacity={.18} stroke="currentColor" strokeOpacity={.53} />
                <circle cx={position(median / scale)} cy={16} r={2.5} fill="currentColor" />
              </svg>
            </li>;
          })}
        </ul>
        <p style={{ margin: 0, fontSize: ".76em" }}>Width shows relative density within each group. Dots mark medians.</p>
      </> : <p style={{ margin: "4px 0 0" }}>No samples to plot.</p>}
    </figure>
  );
}
