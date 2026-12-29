"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface ScrollspySection {
  id: string;
  title: string;
  content: ReactNode;
}
export interface ScrollspyNavProps {
  title?: string;
  height?: number;
  sections?: readonly ScrollspySection[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly ScrollspySection[] = [
  { id: "notes", title: "Field notes", content: "Record the route conditions and leave a marker at the first junction." },
  { id: "sorting", title: "Sorting", content: "Group the photographs by location before choosing which ones to share." },
  { id: "sharing", title: "Sharing", content: "Hand the annotated map to the next guide." },
];

export default function ScrollspyNav({
  title = "Trail handover", height = 146, sections = sample, className, style,
}: ScrollspyNavProps) {
  const id = useId();
  const pane = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ active: 0, progress: 0 });
  const size = Number.isFinite(height) ? Math.max(98, Math.min(420, height)) : 146;
  const current = Math.min(position.active, Math.max(0, sections.length - 1));

  const sync = () => {
    const viewport = pane.current;
    if (!viewport) return;
    const top = viewport.getBoundingClientRect().top + viewport.clientTop + 5;
    let active = 0;
    for (const [index, section] of Array.from(viewport.children).entries()) {
      if (section.getBoundingClientRect().top > top) break;
      active = index;
    }
    const range = viewport.scrollHeight - viewport.clientHeight;
    const progress = range > 0 ? Math.min(100, Math.max(0, Math.round(viewport.scrollTop / range * 100))) : 0;
    setPosition(previous => previous.active === active && previous.progress === progress ? previous : { active, progress });
  };

  useEffect(() => {
    const viewport = pane.current;
    if (!viewport) return;
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(viewport);
    for (const section of viewport.children) observer.observe(section);
    return () => observer.disconnect();
  }, [sections, size]);

  const jump = (index: number) => {
    const viewport = pane.current;
    const section = viewport?.children[index];
    if (!viewport || !section) return;
    viewport.scrollBy({
      top: section.getBoundingClientRect().top - viewport.getBoundingClientRect().top - viewport.clientTop,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className={className} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <h3 style={{ margin: "0 0 6px", fontSize: "1em" }}>{title}</h3>
      {sections.length ? <>
        <nav aria-label={`${title} sections`} style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 5 }}>
          {sections.map(({ id: key, title: label }, index) => <button key={key} type="button"
            aria-current={current === index ? "location" : undefined} aria-controls={`${id}-${index}`} onClick={() => jump(index)}
            style={{
              font: "inherit", fontSize: ".78em", color: "inherit", cursor: "pointer", overflowWrap: "anywhere",
              minWidth: 0, maxWidth: "100%", padding: "4px 6px", borderRadius: 6,
              border: "1px solid color-mix(in srgb, currentColor 31%, transparent)",
              background: current === index ? "color-mix(in srgb, currentColor 13%, transparent)" : "transparent",
            }}>{label}</button>)}
        </nav>
        <progress aria-label="Reading progress" max={100} value={position.progress}
          style={{ display: "block", width: "100%", height: 5, marginBottom: 4, accentColor: "CanvasText" }} />
        <div ref={pane} tabIndex={0} role="region" aria-label={`${title} text`} onScroll={sync} style={{
          boxSizing: "border-box", height: size, minWidth: 0, overflowY: "auto", overscrollBehaviorY: "contain",
          borderRadius: 8, border: "1px solid color-mix(in srgb, currentColor 25%, transparent)",
        }}>
          {sections.map(({ id: key, title: label, content }, index) => <section key={key} id={`${id}-${index}`} style={{
            boxSizing: "border-box", minHeight: "100%", padding: "8px 9px",
            borderBlockEnd: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
          }}>
            <strong>{label}</strong><div style={{ fontSize: ".84em", marginTop: 3 }}>{content}</div>
          </section>)}
        </div>
      </> : <p style={{ margin: 0 }}>No sections yet.</p>}
    </section>
  );
}
