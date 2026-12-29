"use client";

import type { CSSProperties } from "react";

export interface ComparisonRow {
  label: string;
  left: string;
  right: string;
}

export interface ComparisonCardProps {
  title?: string;
  left?: string;
  right?: string;
  rows?: readonly ComparisonRow[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly ComparisonRow[] = [
  { label: "Editors", left: "1", right: "5" },
  { label: "Storage", left: "10 GB", right: "100 GB" },
  { label: "Exports", left: "Standard", right: "Priority" },
];

const cell: CSSProperties = {
  padding: "7px 6px", textAlign: "start", verticalAlign: "top",
  borderBottom: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
};

export default function ComparisonCard({
  title = "Compare plans", left = "Studio", right = "Team", rows = sample, className, style,
}: ComparisonCardProps) {
  return (
    <article className={className} style={{
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", padding: 12,
      borderRadius: 15, border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", ...style,
    }}>
      <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse", fontSize: ".88em" }}>
        <caption style={{ textAlign: "start", fontSize: "1.16em", fontWeight: 720, padding: "0 6px 10px" }}>{title}</caption>
        <colgroup><col style={{ width: "38%" }} /><col /><col /></colgroup>
        <thead>
          <tr><td style={cell} /><th scope="col" style={cell}>{left}</th><th scope="col" style={cell}>{right}</th></tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <th scope="row" style={cell}>{row.label}</th>
              <td style={cell}>{row.left}</td>
              <td style={cell}>{row.right}</td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={3} style={cell}>No criteria yet.</td></tr>}
        </tbody>
      </table>
    </article>
  );
}
