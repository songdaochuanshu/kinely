"use client";

import type { CSSProperties } from "react";

export interface BentoMetric {
  label: string;
  value: string;
  note?: string;
}

export interface BentoGridCardProps {
  title?: string;
  wideLead?: boolean;
  metrics?: readonly BentoMetric[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly BentoMetric[] = [
  { label: "Published this week", value: "12", note: "Across 3 collections" },
  { label: "Drafts", value: "5" },
  { label: "In review", value: "2" },
];

export default function BentoGridCard({
  title = "Studio overview", wideLead = true, metrics = sample, className, style,
}: BentoGridCardProps) {
  return (
    <article className={className} style={{
      padding: 16, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      border: "1px solid color-mix(in srgb, currentColor 22%, transparent)",
      borderRadius: 16, background: "color-mix(in srgb, currentColor 4%, transparent)", ...style,
    }}>
      <h3 style={{ margin: "0 0 12px", fontSize: "1rem" }}>{title}</h3>
      {metrics.length ? (
        <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 100px), 1fr))", gap: 8 }}>
          {metrics.map(({ label, value, note }, index) => (
            <div key={index} style={{
              gridColumn: wideLead && index === 0 ? "1 / -1" : undefined,
              padding: 12, borderRadius: 11,
              background: "color-mix(in srgb, currentColor 8%, transparent)",
            }}>
              <dt style={{ fontSize: ".82em" }}>{label}</dt>
              <dd style={{ margin: 0, fontSize: "1.45em", fontWeight: 720, lineHeight: 1.3 }}>{value}</dd>
              {note && <dd style={{ margin: 0, fontSize: ".78em" }}>{note}</dd>}
            </div>
          ))}
        </dl>
      ) : <p style={{ margin: 0 }}>No metrics yet.</p>}
    </article>
  );
}
