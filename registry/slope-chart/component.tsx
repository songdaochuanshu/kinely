"use client";

import type { CSSProperties } from "react";

export interface SlopeSeries {
  label: string;
  before: number;
  after: number;
}
export interface SlopeChartProps {
  title?: string;
  beforeLabel?: string;
  afterLabel?: string;
  series?: readonly SlopeSeries[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly SlopeSeries[] = [
  { label: "Search", before: 41, after: 68 },
  { label: "Browse", before: 56, after: 59 },
  { label: "Export", before: 73, after: 46 },
  { label: "Share", before: 28, after: 37 },
];
const format = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 6, notation: "compact" });
const colors = ["#418b72", "#626fb0", "#a85d45", "#98648b"];
const cell: CSSProperties = {
  padding: "3px 5px", textAlign: "start", borderBlockEnd: "1px solid color-mix(in srgb, currentColor 17%, transparent)",
};

export default function SlopeChart({
  title = "Changes across a release", beforeLabel = "Before", afterLabel = "After", series = sample, className, style,
}: SlopeChartProps) {
  const data = series.filter(({ before, after }) => Number.isFinite(before) && Number.isFinite(after));
  const scale = data.reduce((max, entry) => Math.max(max, Math.abs(entry.before), Math.abs(entry.after)), 1);
  const low = data.reduce((min, entry) => Math.min(min, entry.before / scale, entry.after / scale), Infinity);
  const high = data.reduce((max, entry) => Math.max(max, entry.before / scale, entry.after / scale), -Infinity);
  const y = (value: number) => low === high ? 52 : 94 - 82 * (value / scale - low) / (high - low);

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {data.length ? <>
        <svg width="100%" viewBox="0 0 320 106" aria-hidden="true" style={{ display: "block", maxHeight: 170 }}>
          <path d="M24 6V100 M296 6V100" stroke="currentColor" strokeOpacity={.21} />
          {data.map(({ before, after }, index) => <g key={index} stroke={colors[index % colors.length]} fill="Canvas">
            <path d={`M24 ${y(before)} L296 ${y(after)}`} fill="none" strokeWidth={2}
              strokeDasharray={after < before ? "5 3" : undefined} />
            <circle cx={24} cy={y(before)} r={3.4} strokeWidth={1.7} />
            <circle cx={296} cy={y(after)} r={3.4} strokeWidth={1.7} />
          </g>)}
        </svg>
        <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse", fontSize: ".8em" }}>
          <colgroup><col style={{ width: "42%" }} /><col /><col /></colgroup>
          <thead><tr><th scope="col" style={cell}>Series</th><th scope="col" style={cell}>{beforeLabel}</th>
            <th scope="col" style={cell}>{afterLabel}</th></tr></thead>
          <tbody>{data.map(({ label, before, after }, index) => (
            <tr key={index}>
              <th scope="row" style={cell}><span aria-hidden="true" style={{ color: colors[index % colors.length] }}>● </span>{label}</th>
              <td style={cell}>{format.format(before)}</td><td style={cell}>{format.format(after)}</td>
            </tr>
          ))}</tbody>
        </table>
      </> : <p style={{ margin: "5px 0 0" }}>No pairs to compare.</p>}
    </figure>
  );
}
