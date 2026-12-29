"use client";

import type { CSSProperties } from "react";

export interface KanbanItem {
  id: string;
  title: string;
  tag?: string;
  href?: string;
}
export interface KanbanLane {
  id: string;
  title: string;
  items: readonly KanbanItem[];
}
export interface KanbanCardProps {
  title?: string;
  showCounts?: boolean;
  lanes?: readonly KanbanLane[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly KanbanLane[] = [
  { id: "planned", title: "Planned", items: [{ id: "icons", title: "Audit icons", tag: "Design" }] },
  { id: "working", title: "In progress", items: [{ id: "layout", title: "Review layout", tag: "Web" }] },
  { id: "done", title: "Done", items: [{ id: "copy", title: "Check labels", tag: "Content" }] },
];

export default function KanbanCard({
  title = "Studio board", showCounts = true, lanes = sample, className, style,
}: KanbanCardProps) {
  return (
    <article className={className} style={{
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", padding: 11, borderRadius: 12,
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)", ...style,
    }}>
      <h3 style={{ margin: "0 0 7px", fontSize: "1em" }}>{title}</h3>
      {lanes.length ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 77px), 1fr))", gap: 5 }}>
        {lanes.map(({ id, title: name, items }) => <section key={id} aria-label={name} style={{
          minWidth: 0, padding: 5, borderRadius: 7, background: "color-mix(in srgb, currentColor 7%, transparent)",
        }}>
          <h4 style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between",
            gap: "2px 4px", fontSize: ".78em", margin: "0 0 5px" }}>
            <span>{name}</span>{showCounts && <span style={{ fontVariantNumeric: "tabular-nums" }}>{items.length}</span>}
          </h4>
          {items.length ? <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 3 }}>
            {items.map(item => <li key={item.id} style={{
              minWidth: 0, padding: "4px 5px", fontSize: ".78em", borderRadius: 5, background: "Canvas", color: "CanvasText",
            }}>
              {item.href ? <a href={item.href} style={{ color: "inherit" }}>{item.title}</a> : <strong>{item.title}</strong>}
              {item.tag && <div style={{ fontSize: ".83em" }}>{item.tag}</div>}
            </li>)}
          </ul> : <p style={{ margin: 0, fontSize: ".76em" }}>No cards</p>}
        </section>)}
      </div> : <p style={{ margin: 0 }}>No lanes yet.</p>}
    </article>
  );
}
