"use client";

import type { CSSProperties } from "react";

export interface BoxPlotGroup {
  label: string;
  values: readonly number[];
}

export interface BoxPlotStripProps {
  title?: string;
  groups?: readonly BoxPlotGroup[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly BoxPlotGroup[] = [
  { label: "Morning", values: [3, 6, 7, 9, 9, 12, 15] },
  { label: "Afternoon", values: [5, 8, 11, 11, 13, 17, 21] },
  { label: "Evening", values: [3, 4, 6, 6, 8, 11, 14] },
];
const format = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 6, notation: "compact" });

function quantile(sorted: readonly number[], fraction: number) {
  const position = (sorted.length - 1) * fraction;
  const index = Math.floor(position);
  const mix = position - index;
  return sorted[index] * (1 - mix) + (sorted[index + 1] ?? sorted[index]) * mix;
}

export default function BoxPlotStrip({ title = "Turnaround times", groups = sample, className, style }: BoxPlotStripProps) {
  const data = groups.flatMap(({ label, values }) => {
    const finite = values.filter(Number.isFinite).sort((a, b) => a - b);
    if (!finite.length) return [];
    return [{
      label, low: finite[0], first: quantile(finite, .25), median: quantile(finite, .5),
      third: quantile(finite, .75), high: finite[finite.length - 1],
    }];
  });
  const scale = data.reduce((max, { low, high }) => Math.max(max, Math.abs(low), Math.abs(high)), 1);
  const min = data.reduce((previous, { low }) => Math.min(previous, low / scale), Infinity);
  const max = data.reduce((previous, { high }) => Math.max(previous, high / scale), -Infinity);
  const x = (value: number) => min === max ? 112 : 7 + 210 * ((value / scale - min) / (max - min));

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {data.length ? <>
        <ul style={{ padding: 0, margin: "6px 0", display: "grid", gap: 5, listStyle: "none" }}>
          {data.map(({ label, low, first, median, third, high }, index) => <li key={index} style={{
            display: "grid", gridTemplateColumns: "minmax(0, 32%) minmax(0, 1fr)", gap: 5, alignItems: "center", fontSize: ".83em",
          }}>
            <span>{label}</span>
            <svg width="100%" viewBox="0 0 224 24" role="img" aria-label={
              `Min ${format.format(low)}, first quartile ${format.format(first)}, median ${format.format(median)}, third quartile ${format.format(third)}, max ${format.format(high)}`
            } style={{ display: "block" }}>
              <path d={`M${x(low)} 12H${x(high)} M${x(low)} 7V17 M${x(high)} 7V17`}
                fill="none" stroke="currentColor" strokeWidth={1.2} />
              <rect x={x(first)} y={5} width={Math.max(1, x(third) - x(first))} height={14} rx={2}
                fill="color-mix(in srgb, Canvas 80%, CanvasText)" stroke="currentColor" />
              <path d={`M${x(median)} 5V19`} stroke="currentColor" strokeWidth={1.8} />
            </svg>
          </li>)}
        </ul>
        <p style={{ margin: 0, fontSize: ".78em" }}>Whiskers show min and max. The line inside each box is the median.</p>
      </> : <p style={{ margin: "5px 0 0" }}>No samples to plot.</p>}
    </figure>
  );
}
