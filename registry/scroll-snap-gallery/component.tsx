"use client";

import { useId, useRef, useState, type CSSProperties } from "react";

export interface GallerySlide {
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
}

export interface ScrollSnapGalleryProps {
  title?: string;
  slides?: readonly GallerySlide[];
  showControls?: boolean;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly GallerySlide[] = [
  { title: "Harbor", description: "Morning routes" },
  { title: "Ridge", description: "A climb in low cloud" },
  { title: "Estuary", description: "Where the rivers meet" },
];
const hues = [157, 232, 34, 307];

export default function ScrollSnapGallery({
  title = "Field notes", slides = sample, showControls = true, className, style,
}: ScrollSnapGalleryProps) {
  const scroll = useRef<HTMLDivElement>(null);
  const viewportId = useId();
  const [active, setActive] = useState(0);
  const index = Math.min(active, Math.max(0, slides.length - 1));

  const offset = (viewport: HTMLElement, slide: Element) => {
    const rtl = getComputedStyle(viewport).direction === "rtl";
    const edge = rtl ? "right" : "left";
    return slide.getBoundingClientRect()[edge] - viewport.getBoundingClientRect()[edge];
  };
  const navigate = (next: number) => {
    const viewport = scroll.current;
    const slide = viewport?.children[next];
    if (!viewport || !slide) return;
    viewport.scrollBy({
      left: offset(viewport, slide),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section aria-label={title} className={className} style={{ maxWidth: "100%", minWidth: 0, overflowWrap: "anywhere", ...style }}>
      <h3 style={{ margin: "0 0 8px", fontSize: "1em" }}>{title}</h3>
      {slides.length ? <>
        <div id={viewportId} ref={scroll} role="region" aria-label={`${title} slides`} tabIndex={0}
          onScroll={(event) => {
            const viewport = event.currentTarget;
            let closest = 0;
            let distance = Infinity;
            Array.from(viewport.children).forEach((slide, position) => {
              const next = Math.abs(offset(viewport, slide));
              if (next < distance) {
                distance = next;
                closest = position;
              }
            });
            setActive(closest);
          }}
          style={{ display: "flex", gap: 10, overflowX: "auto", scrollSnapType: "x mandatory", borderRadius: 10 }}>
          {slides.map((slide, i) => (
            <article key={i} style={{
              minWidth: 0, flex: "0 0 100%", scrollSnapAlign: "start", overflow: "hidden",
              background: `hsl(${hues[i % hues.length]} 66% 52% / .16)`, borderRadius: 10,
            }}>
              {slide.image && <img src={slide.image} alt={slide.imageAlt ?? ""} loading="lazy"
                style={{ width: "100%", height: 92, display: "block", objectFit: "cover" }} />}
              <div style={{ padding: 14, minHeight: 80 }}>
                <strong>{slide.title}</strong>
                {slide.description && <p style={{ margin: 0, fontSize: ".85em" }}>{slide.description}</p>}
              </div>
            </article>
          ))}
        </div>
        {showControls && <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", marginTop: 10, gap: 8 }}>
          <button type="button" aria-controls={viewportId} aria-disabled={index === 0} onClick={() => navigate(index - 1)}>Previous slide</button>
          <span role="status" style={{ fontSize: ".85em" }}>{index + 1} / {slides.length}</span>
          <button type="button" aria-controls={viewportId} aria-disabled={index === slides.length - 1} onClick={() => navigate(index + 1)}>Next slide</button>
        </div>}
      </> : <p>No slides yet.</p>}
    </section>
  );
}
