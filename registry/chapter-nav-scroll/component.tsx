"use client";

import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface ScrollChapter {
  id: string;
  title: string;
  content: ReactNode;
}

export interface ChapterNavScrollProps {
  title?: string;
  height?: number;
  chapters?: readonly ScrollChapter[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly ScrollChapter[] = [
  { id: "orientation", title: "Orientation", content: "Follow the blue markers from the station to the first crossing." },
  { id: "waterfront", title: "Waterfront", content: "At the old lime kiln, take the sheltered path along the water." },
  { id: "return", title: "Return route", content: "Head inland past the reservoir and meet at the northern gate." },
];

export default function ChapterNavScroll({
  title = "Walking route", height = 146, chapters = sample, className, style,
}: ChapterNavScrollProps) {
  const key = useId();
  const pane = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const size = Number.isFinite(height) ? Math.max(96, Math.min(460, height)) : 146;
  const current = Math.min(active, chapters.length - 1);

  const update = () => {
    const viewport = pane.current;
    if (!viewport) return;
    const edge = viewport.getBoundingClientRect().top + viewport.clientTop + 4;
    let current = 0;
    for (const [index, chapter] of Array.from(viewport.children).entries()) {
      if (chapter.getBoundingClientRect().top > edge) break;
      current = index;
    }
    setActive(current);
  };

  const go = (index: number) => {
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
      {chapters.length ? <div style={{
        display: "grid", gridTemplateColumns: "minmax(62px, 34%) minmax(0, 1fr)", gap: 6,
      }}>
        <nav aria-label={`${title} chapters`} style={{ minWidth: 0, alignSelf: "start", display: "grid", gap: 4 }}>
          {chapters.map(({ id, title: label }, index) => <button key={id} type="button"
            aria-current={current === index ? "location" : undefined} aria-controls={`${key}-${index}`} onClick={() => go(index)}
            style={{
              color: "inherit", textAlign: "start", font: "inherit", fontSize: ".82em", cursor: "pointer",
              maxWidth: "100%", minWidth: 0, overflowWrap: "anywhere", borderRadius: 7, padding: "4px 6px",
              border: "1px solid color-mix(in srgb, currentColor 29%, transparent)",
              background: current === index ? "color-mix(in srgb, currentColor 14%, transparent)" : "transparent",
            }}>{label}</button>)}
        </nav>
        <div ref={pane} tabIndex={0} role="region" aria-label={`${title} text`} onScroll={update} style={{
          height: size, boxSizing: "border-box", overflowY: "auto", overscrollBehaviorY: "contain", minWidth: 0,
          borderRadius: 9, border: "1px solid color-mix(in srgb, currentColor 23%, transparent)",
        }}>
          {chapters.map(({ id, title: label, content }, index) => <section key={id} id={`${key}-${index}`} style={{
            boxSizing: "border-box", minHeight: "100%", padding: "7px 8px",
            borderBottom: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
          }}>
            <strong>{label}</strong><div style={{ marginTop: 3, fontSize: ".83em" }}>{content}</div>
          </section>)}
        </div>
      </div> : <p style={{ margin: 0 }}>No chapters yet.</p>}
    </section>
  );
}
