"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface HorizontalPanel {
  id: string;
  title: string;
  content: ReactNode;
}

export interface HorizontalScrollPanelsProps {
  title?: string;
  panels?: readonly HorizontalPanel[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly HorizontalPanel[] = [
  { id: "materials", title: "Materials", content: "Bring a thin card, some clips, and a pencil." },
  { id: "draft", title: "First draft", content: "Trace two shapes and try overlapping them before you cut." },
  { id: "review", title: "Review", content: "Lay the forms side by side to compare their outlines." },
];
const button: CSSProperties = {
  color: "inherit", font: "inherit", fontSize: ".8em", border: "1px solid currentColor",
  borderRadius: 7, background: "transparent", padding: "4px 7px", cursor: "pointer",
};

export default function HorizontalScrollPanels({
  title = "Working with cut paper", panels = sample, className, style,
}: HorizontalScrollPanelsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [active, setActive] = useState(0);
  const current = Math.min(active, Math.max(0, panels.length - 1));

  const offset = (viewport: HTMLElement, panel: Element) => {
    const side = getComputedStyle(viewport).direction === "rtl" ? "right" : "left";
    return panel.getBoundingClientRect()[side] - viewport.getBoundingClientRect()[side];
  };
  const update = () => {
    const viewport = ref.current;
    if (!viewport) return;
    let nearest = 0;
    let closest = Infinity;
    for (const [index, panel] of Array.from(viewport.children).entries()) {
      const distance = Math.abs(offset(viewport, panel));
      if (distance < closest) {
        closest = distance;
        nearest = index;
      }
    }
    setActive(nearest);
  };

  useEffect(() => {
    const viewport = ref.current;
    if (!viewport) return;
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [panels]);

  const go = (index: number) => {
    const viewport = ref.current;
    const panel = viewport?.children[index];
    if (!viewport || !panel) return;
    viewport.scrollBy({
      left: offset(viewport, panel),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className={className} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <h3 style={{ fontSize: "1em", margin: "0 0 6px" }}>{title}</h3>
      {panels.length ? <>
        <div ref={ref} id={id} tabIndex={0} role="region" aria-label={`${title} panels`} onScroll={update} style={{
          display: "flex", gap: 7, minWidth: 0, overflowX: "auto", overscrollBehaviorX: "contain", scrollSnapType: "x mandatory",
          borderRadius: 9,
        }}>
          {panels.map(({ id, title: label, content }, index) => <article key={id} style={{
            boxSizing: "border-box", minHeight: 78, minWidth: 0, flex: "0 0 100%", scrollSnapAlign: "start",
            padding: 9, borderRadius: 9, border: "1px solid color-mix(in srgb, currentColor 21%, transparent)",
            background: `color-mix(in srgb, Canvas 88%, hsl(${162 + index * 41} 55% 57%))`, color: "CanvasText",
          }}>
            <strong>{label}</strong><div style={{ marginTop: 4, fontSize: ".84em" }}>{content}</div>
          </article>)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, alignItems: "center", marginTop: 6 }}>
          <button type="button" aria-controls={id} aria-disabled={current === 0} onClick={() => go(current - 1)}
            style={{ ...button, opacity: current === 0 ? .54 : 1 }}>Previous panel</button>
          <span role="status" style={{ fontSize: ".81em", fontVariantNumeric: "tabular-nums" }}>{current + 1} / {panels.length}</span>
          <button type="button" aria-controls={id} aria-disabled={current >= panels.length - 1} onClick={() => go(current + 1)}
            style={{ ...button, opacity: current >= panels.length - 1 ? .54 : 1 }}>Next panel</button>
        </div>
      </> : <p style={{ margin: 0 }}>No panels yet.</p>}
    </section>
  );
}
