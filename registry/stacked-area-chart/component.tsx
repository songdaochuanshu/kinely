"use client";

import type { CSSProperties } from "react";

export interface StackedAreaSeries {
  label: string;
  values: readonly number[];
}
export interface StackedAreaChartProps {
  title?: string;
  hue?: number;
  series?: readonly StackedAreaSeries[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly StackedAreaSeries[] = [
  { label: "Direct", values: [12, 18, 13, 23, 19, 27, 25] },
  { label: "Search", values: [7, 11, 17, 16, 24, 23, 27] },
  { label: "Referral", values: [5, 6, 5, 13, 9, 12, 16] },
];
const positive = (value: number | undefined) => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;

export default function StackedAreaChart({
  title = "Weekly activity mix", hue = 174, series = sample, className, style,
}: StackedAreaChartProps) {
  const tint = Number.isFinite(hue) ? hue : 174;
  const count = series.reduce((max, item) => Math.max(max, item.values.length), 0);
  const scale = series.reduce((max, item) => item.values.reduce(
    (previous, value) => Math.max(previous, positive(value)), max,
  ), 0) || 1;
  const totals = Array.from({ length: count }, () => 0);
  const bands = series.map(({ label, values }) => {
    const lower = totals.slice();
    for (let index = 0; index < count; index++) totals[index] += positive(values[index]) / scale;
    return { label, values, lower, upper: totals.slice() };
  });
  const max = totals.reduce((previous, value) => Math.max(previous, value), 0) || 1;
  const x = (index: number) => count === 1 ? 160 : 9 + 302 * index / (count - 1);
  const y = (value: number) => 113 - 102 * value / max;
  const color = (index: number) => `color-mix(in srgb, CanvasText 16%, hsl(${tint + index * 57} 61% 52%))`;

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {count ? <>
        <svg width="100%" viewBox="0 0 320 122" role="img"
          aria-label={bands.map(({ label, values }) => `${label}: ${Array.from({ length: count }, (_, i) => positive(values[i])).join(", ")}`).join(". ")}
          style={{ display: "block", maxHeight: 165 }}>
          <path d="M9 11H311 M9 62H311 M9 113H311" stroke="currentColor" opacity={.19} />
          {bands.map(({ lower, upper }, index) => {
            const top = upper.map((value, i) => `${x(i)},${y(value)}`);
            const bottom = lower.map((value, i) => `${x(i)},${y(value)}`).reverse();
            return count === 1
              ? <rect key={index} x={148} y={y(upper[0])} width={24} height={Math.max(0, y(lower[0]) - y(upper[0]))}
                fill={color(index)} opacity={.77} />
              : <g key={index}>
                <polygon points={[...top, ...bottom].join(" ")} fill={color(index)} opacity={.58} />
                <polyline points={top.join(" ")} fill="none" stroke={color(index)} strokeWidth={1.5} />
              </g>;
          })}
        </svg>
        <ul aria-hidden="true" style={{ display: "flex", flexWrap: "wrap", gap: "4px 8px", padding: 0, margin: 0, listStyle: "none", fontSize: ".81em" }}>
          {bands.map(({ label }, index) => <li key={index} style={{ minWidth: 0 }}>
            <span style={{ color: color(index) }}>■ </span>{label}
          </li>)}
        </ul>
      </> : <p style={{ margin: "4px 0 0" }}>No samples to plot.</p>}
    </figure>
  );
}
