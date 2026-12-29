"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface DragStripItem {
  title: string;
  detail?: string;
}
export interface DragScrollStripProps {
  title?: string;
  itemWidth?: number;
  items?: readonly DragStripItem[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly DragStripItem[] = [
  { title: "Pier", detail: "Morning" }, { title: "Dunes", detail: "Midday" },
  { title: "Reservoir", detail: "Afternoon" }, { title: "Station", detail: "Evening" },
];
const button: CSSProperties = {
  background: "transparent", border: "1px solid currentColor", borderRadius: 7, color: "inherit",
  cursor: "pointer", font: "inherit", fontSize: ".8em", padding: "4px 7px",
};

export default function DragScrollStrip({
  title = "Routes along the coast", itemWidth = 134, items = sample, className, style,
}: DragScrollStripProps) {
  const rail = useRef<HTMLDivElement>(null);
  const id = useId();
  const drag = useRef<{ pointer: number; x: number; left: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [edges, setEdges] = useState({ start: false, end: false });
  const width = Number.isFinite(itemWidth) ? Math.max(88, Math.min(260, itemWidth)) : 134;

  const update = () => {
    const viewport = rail.current;
    if (!viewport) return;
    const range = viewport.scrollWidth - viewport.clientWidth;
    const distance = Math.abs(viewport.scrollLeft);
    const start = distance > 1;
    const end = range - distance > 1;
    setEdges(old => old.start === start && old.end === end ? old : { start, end });
  };

  useEffect(() => {
    const viewport = rail.current;
    if (!viewport) return;
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [items, width]);

  const finish = () => {
    drag.current = null;
    setDragging(false);
  };
  const step = (direction: -1 | 1) => {
    const viewport = rail.current;
    if (!viewport || !(direction < 0 ? edges.start : edges.end)) return;
    const directionSign = getComputedStyle(viewport).direction === "rtl" ? -1 : 1;
    viewport.scrollBy({ left: direction * directionSign * (width + 6),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  return (
    <section className={className} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <h3 style={{ margin: "0 0 6px", fontSize: "1em" }}>{title}</h3>
      {items.length ? <>
        <div ref={rail} id={id} role="region" aria-label={`${title} strip`} tabIndex={0} onScroll={update}
          onPointerDown={event => {
            if (event.pointerType !== "mouse" || !event.isPrimary || event.button !== 0) return;
            drag.current = { pointer: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft };
          }}
          onPointerMove={event => {
            const start = drag.current;
            if (!start || start.pointer !== event.pointerId) return;
            const delta = event.clientX - start.x;
            if (!dragging && Math.abs(delta) < 6) return;
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
            event.currentTarget.scrollLeft = start.left - delta;
          }}
          onPointerLeave={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) finish(); }}
          onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
          style={{
            display: "flex", gap: 6, overflowX: "auto", overscrollBehaviorX: "contain", minWidth: 0, paddingBlockEnd: 4,
            cursor: dragging ? "grabbing" : "grab", userSelect: "none", scrollBehavior: "auto",
          }}>
          {items.map(({ title: name, detail }, index) => <article key={index} style={{
            boxSizing: "border-box", flex: `0 0 min(${width}px, 92%)`, minWidth: 0, padding: 7, borderRadius: 8,
            border: "1px solid color-mix(in srgb, currentColor 19%, transparent)", background: "Canvas", color: "CanvasText",
          }}>
            <span aria-hidden="true" style={{
              display: "block", height: 33, borderRadius: 5, marginBottom: 4,
              background: `linear-gradient(138deg,hsl(${161 + index * 37} 48% 53% / .61),hsl(${203 + index * 42} 53% 57% / .39))`,
            }} />
            <strong style={{ fontSize: ".88em" }}>{name}</strong>
            {detail && <p style={{ margin: 0, fontSize: ".8em" }}>{detail}</p>}
          </article>)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
          <button type="button" aria-controls={id} aria-disabled={!edges.start} onClick={() => step(-1)}
            style={{ ...button, opacity: edges.start ? 1 : .48 }}>Back</button>
          <button type="button" aria-controls={id} aria-disabled={!edges.end} onClick={() => step(1)}
            style={{ ...button, opacity: edges.end ? 1 : .48 }}>Forward</button>
        </div>
      </> : <p style={{ margin: 0 }}>No items yet.</p>}
    </section>
  );
}
