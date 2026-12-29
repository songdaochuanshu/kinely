"use client";

import type { CSSProperties } from "react";

export interface MetricSparkCardProps {
  title?: string;
  unit?: string;
  values?: readonly number[];
  className?: string;
  style?: CSSProperties;
}

const sample = [41, 45, 43, 52, 47, 63, 68, 65];
const format = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 5, notation: "compact" });
const signed = new Intl.NumberFormat(undefined, {
  maximumSignificantDigits: 5, notation: "compact", signDisplay: "exceptZero",
});

export default function MetricSparkCard({
  title = "Open workspaces", unit = "workspaces", values = sample, className, style,
}: MetricSparkCardProps) {
  const data = values.filter(Number.isFinite);
  const last = data.at(-1);
  const change = last === undefined || data.length < 2 ? undefined : last - data[0];
  const scale = data.reduce((max, value) => Math.max(max, Math.abs(value)), 1);
  const min = data.reduce((low, value) => Math.min(low, value / scale), Infinity);
  const max = data.reduce((high, value) => Math.max(high, value / scale), -Infinity);
  const points = data.map((value, index) => [
    data.length === 1 ? 100 : 4 + index * 192 / (data.length - 1),
    min === max ? 29 : 50 - 41 * ((value / scale - min) / (max - min)),
  ] as const);
  const end = points.at(-1);

  return (
    <article className={className} style={{
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", padding: 12, borderRadius: 12,
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)", ...style,
    }}>
      <h3 style={{ fontSize: ".96em", margin: "0 0 5px" }}>{title}</h3>
      {last !== undefined && end ? <>
        <p style={{ margin: 0 }}><strong style={{ fontVariantNumeric: "tabular-nums", fontSize: "1.45em" }}>
          {format.format(last)}
        </strong>{unit && <> <span style={{ fontSize: ".8em" }}>{unit}</span></>}</p>
        <svg width="100%" viewBox="0 0 200 57" role="img" aria-label={`Trend, oldest to newest: ${data.join(", ")}`}
          style={{ display: "block", maxHeight: 106 }}>
          <path d="M4 50H196" stroke="currentColor" opacity={.24} />
          {points.length > 1 && <polyline points={points.map(point => point.join(",")).join(" ")}
            fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
          <circle cx={end[0]} cy={end[1]} r={3} fill="currentColor" />
        </svg>
        {change !== undefined && Number.isFinite(change) && <p style={{ fontSize: ".8em", margin: 0 }}>
          Change from first sample <strong>{signed.format(change)}</strong>
        </p>}
      </> : <p style={{ margin: 0 }}>No samples yet.</p>}
    </article>
  );
}
