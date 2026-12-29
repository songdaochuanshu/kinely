"use client";

import { useId, type CSSProperties } from "react";

export interface AreaChartFillProps {
  title?: string;
  values?: readonly number[];
  fillOpacity?: number;
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const sample = [2, 6, -2, 4, 7, 5, 9];

export default function AreaChartFill({
  title = "Weekly change", values = sample, fillOpacity = 0.3, accent = "currentColor", className, style,
}: AreaChartFillProps) {
  const gradient = useId();
  const data = values.map((value) => Number.isFinite(value) ? value : 0);
  const scale = data.reduce((max, value) => Math.max(max, Math.abs(value)), 1);
  const ratios = data.map((value) => value / scale);
  const low = ratios.reduce((min, value) => Math.min(min, value), 0);
  const upper = ratios.reduce((max, value) => Math.max(max, value), 0);
  const y = (value: number) => 110 - ((value - low) / (upper - low || 1)) * 96;
  const points = ratios.map((value, index) => [12 + index * 296 / Math.max(1, data.length - 1), y(value)]);
  const opacity = Number.isFinite(fillOpacity) ? Math.max(0, Math.min(1, fillOpacity)) : 0.3;
  const line = points.map(([x, yy], index) => `${index ? "L" : "M"}${x} ${yy}`).join(" ");
  const fill = points.length > 1 ? `${line} L${points.at(-1)?.[0]} ${y(0)} L12 ${y(0)} Z` : "";

  return (
    <figure className={className} style={{ minWidth: 0, maxWidth: "100%", margin: 0, overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {points.length ? (
        <svg viewBox="0 0 320 124" role="img" aria-label={`Values: ${data.join(", ")}`}
          style={{ display: "block", width: "100%", maxHeight: 220 }}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
              <stop stopColor={accent} stopOpacity={opacity} />
              <stop offset="1" stopColor={accent} stopOpacity={opacity * 0.55} />
            </linearGradient>
          </defs>
          <path d={`M12 ${y(0)} H308`} stroke="currentColor" opacity={0.35} strokeDasharray="4 4" />
          {fill && <path d={fill} fill={`url(#${gradient})`} />}
          <path d={line} fill="none" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          {points.length === 1 && <circle cx={points[0][0]} cy={points[0][1]} r={4} fill={accent} />}
        </svg>
      ) : <p>No values to plot.</p>}
    </figure>
  );
}
