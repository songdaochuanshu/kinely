"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface EdgeFadeSlide {
  title: string;
  detail?: string;
  color?: string;
}

export interface EdgeFadeCarouselProps {
  title?: string;
  slideWidth?: number;
  slides?: readonly EdgeFadeSlide[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly EdgeFadeSlide[] = [
  { title: "Harbor", detail: "North pier", color: "#548aa3" },
  { title: "Meadow", detail: "West trail", color: "#589977" },
  { title: "Quarry", detail: "Lower track", color: "#bc8659" },
  { title: "Ridge", detail: "Summit path", color: "#8f83be" },
];
const control: CSSProperties = {
  color: "inherit", font: "inherit", background: "transparent", border: "1px solid currentColor",
  borderRadius: 7, padding: "4px 8px", cursor: "pointer",
};

function readEdges(viewport: HTMLElement) {
  const box = viewport.getBoundingClientRect();
  const rtl = getComputedStyle(viewport).direction === "rtl";
  const first = viewport.firstElementChild?.getBoundingClientRect();
  const last = viewport.lastElementChild?.getBoundingClientRect();
  if (!first || !last) return { start: false, end: false };
  return rtl
    ? { start: first.right > box.right + 2, end: last.left < box.left - 2 }
    : { start: first.left < box.left - 2, end: last.right > box.right + 2 };
}

export default function EdgeFadeCarousel({
  title = "Field guide", slideWidth = 69, slides = sample, className, style,
}: EdgeFadeCarouselProps) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  const width = Number.isFinite(slideWidth) ? Math.max(47, Math.min(95, slideWidth)) : 69;

  const updateEdges = () => {
    if (!track.current) return;
    const next = readEdges(track.current);
    setEdges(previous => previous.start === next.start && previous.end === next.end ? previous : next);
  };

  useEffect(() => {
    const viewport = track.current;
    if (!viewport) return;
    updateEdges();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(viewport);
    for (const slide of viewport.children) observer.observe(slide);
    return () => observer.disconnect();
  }, [slides, width]);

  const move = (direction: -1 | 1) => {
    const viewport = track.current;
    if (!viewport || !(direction < 0 ? edges.start : edges.end)) return;
    const sign = getComputedStyle(viewport).direction === "rtl" ? -1 : 1;
    const distance = (viewport.firstElementChild?.getBoundingClientRect().width ?? viewport.clientWidth) + 8;
    viewport.scrollBy({
      left: sign * direction * distance,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className={className} aria-labelledby={id} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <style>{`
        .kinely-carousel-start { inset-inline-start: 0; background: linear-gradient(to right, Canvas, transparent); }
        .kinely-carousel-end { inset-inline-end: 0; background: linear-gradient(to left, Canvas, transparent); }
        .kinely-carousel-start:dir(rtl) { background: linear-gradient(to left, Canvas, transparent); }
        .kinely-carousel-end:dir(rtl) { background: linear-gradient(to right, Canvas, transparent); }
      `}</style>
      <h3 id={id} style={{ fontSize: "1em", margin: "0 0 7px" }}>{title}</h3>
      {slides.length ? <>
        <div style={{ position: "relative", minWidth: 0, borderRadius: 9, background: "Canvas", color: "CanvasText" }}>
          <div id={`${id}-track`} ref={track} tabIndex={0} role="region" aria-label={`${title} slides`} onScroll={updateEdges}
            style={{ display: "flex", gap: 8, overflowX: "auto", scrollSnapType: "x proximity", borderRadius: 9 }}>
            {slides.map(({ title: label, detail, color = "#5b9485" }, index) => <article key={index} style={{
              flex: `0 0 min(${width}%, 222px)`, minWidth: 0, scrollSnapAlign: "start",
              padding: 9, borderRadius: 9,
              background: `color-mix(in srgb, Canvas 78%, ${color})`,
            }}>
              <div aria-hidden="true" style={{ height: 34, background: color, opacity: .72, borderRadius: 6, marginBottom: 5 }} />
              <strong>{label}</strong>
              {detail && <p style={{ margin: 0, fontSize: ".82em" }}>{detail}</p>}
            </article>)}
          </div>
          {edges.start && <span className="kinely-carousel-start" aria-hidden="true"
            style={{ position: "absolute", insetBlock: 0, width: 14, pointerEvents: "none", borderRadius: 9 }} />}
          {edges.end && <span className="kinely-carousel-end" aria-hidden="true"
            style={{ position: "absolute", insetBlock: 0, width: 14, pointerEvents: "none", borderRadius: 9 }} />}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 7 }}>
          <button type="button" aria-disabled={!edges.start} aria-controls={`${id}-track`} onClick={() => move(-1)}
            style={{ ...control, opacity: edges.start ? 1 : .56 }}>Previous</button>
          <button type="button" aria-disabled={!edges.end} aria-controls={`${id}-track`} onClick={() => move(1)}
            style={{ ...control, opacity: edges.end ? 1 : .56 }}>Next</button>
        </div>
      </> : <p style={{ margin: 0 }}>No slides yet.</p>}
    </section>
  );
}
