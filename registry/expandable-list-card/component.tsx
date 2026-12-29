"use client";

import { useId, type CSSProperties, type ReactNode } from "react";

export interface ExpandableListItem {
  id: string;
  title: string;
  detail: ReactNode;
}

export interface ExpandableListCardProps {
  title?: string;
  height?: number;
  items?: readonly ExpandableListItem[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly ExpandableListItem[] = [
  { id: "arrive", title: "Arrival", detail: "Use the courtyard entrance. The studio opens at 09:30." },
  { id: "access", title: "Access", detail: "The first floor is step-free. A lift serves the gallery." },
  { id: "materials", title: "Materials", detail: "Paper, pencils, and clips are available at each table." },
];

export default function ExpandableListCard({
  title = "Studio visit", height = 151, items = sample, className, style,
}: ExpandableListCardProps) {
  const name = useId();
  const size = Number.isFinite(height) ? Math.max(96, Math.min(420, height)) : 151;

  return (
    <article className={className} style={{
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", padding: 11, borderRadius: 12,
      border: "1px solid color-mix(in srgb, currentColor 26%, transparent)", ...style,
    }}>
      <h3 id={name} style={{ fontSize: "1em", margin: "0 0 7px" }}>{title}</h3>
      {items.length ? <div role="region" aria-labelledby={name} tabIndex={0} style={{
        height: size, overflowY: "auto", overscrollBehaviorY: "contain", scrollbarGutter: "stable",
        minWidth: 0, padding: 3,
      }}>
        {items.map(({ id, title: label, detail }) => <details key={id} style={{
          minWidth: 0, marginBottom: 4, padding: "4px 6px", borderRadius: 7,
          border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        }}>
          <summary style={{ cursor: "pointer", fontWeight: 650, fontSize: ".9em" }}>{label}</summary>
          <div style={{ paddingBlockStart: 4, fontSize: ".83em" }}>{detail}</div>
        </details>)}
      </div> : <p style={{ margin: 0 }}>No items yet.</p>}
    </article>
  );
}
