"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface TiltGallerySlide {
  id: string;
  title: string;
  caption?: string;
  color?: string;
}
export interface TiltScrollGalleryProps {
  title?: string;
  angle?: number;
  slides?: readonly TiltGallerySlide[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly TiltGallerySlide[] = [
  { id: "north", title: "North inlet", caption: "Flat light", color: "#4e8e80" },
  { id: "ridge", title: "High ridge", caption: "Crossing clouds", color: "#8e79b2" },
  { id: "split", title: "Split rock", caption: "Late sun", color: "#b78155" },
];
const button: CSSProperties = {
  color: "inherit", background: "transparent", border: "1px solid currentColor", borderRadius: 7,
  font: "inherit", fontSize: ".8em", padding: "4px 7px", cursor: "pointer",
};

export default function TiltScrollGallery({
  title = "Survey views", angle = 18, slides = sample, className, style,
}: TiltScrollGalleryProps) {
  const rail = useRef<HTMLDivElement>(null);
  const id = useId();
  const [active, setActive] = useState(0);
  const current = Math.min(active, Math.max(0, slides.length - 1));
  const limit = Number.isFinite(angle) ? Math.max(0, Math.min(30, angle)) : 18;

  useEffect(() => {
    const viewport = rail.current;
    if (!viewport) return;

    let visible = typeof IntersectionObserver === "undefined";
    let frame: number | null = null;
    const cancel = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const update = () => {
      frame = null;
      const bounds = viewport.getBoundingClientRect();
      const center = bounds.left + bounds.width / 2;
      let nearest = 0;
      let distance = Infinity;
      for (const [index, child] of Array.from(viewport.children).entries()) {
        const box = child.getBoundingClientRect();
        const offset = box.left + box.width / 2 - center;
        if (Math.abs(offset) < distance) {
          distance = Math.abs(offset);
          nearest = index;
        }
        const ratio = Math.min(1, Math.max(-1, offset / Math.max(1, bounds.width)));
        (child as HTMLElement).style.setProperty("--kinely-gallery-angle", `${limit * ratio}deg`);
      }
      setActive(nearest);
    };
    const schedule = () => {
      if (visible && !document.hidden && frame === null) frame = requestAnimationFrame(update);
    };
    const intersection = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else cancel();
    });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    const onVisibility = () => document.hidden ? cancel() : schedule();
    intersection?.observe(viewport);
    resize?.observe(viewport);
    viewport.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    schedule();
    return () => {
      cancel();
      resize?.disconnect();
      intersection?.disconnect();
      viewport.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [slides, limit]);

  const navigate = (index: number) => {
    const viewport = rail.current;
    const slide = viewport?.children[index];
    if (!viewport || !slide) return;
    const edge = getComputedStyle(viewport).direction === "rtl" ? "right" : "left";
    viewport.scrollBy({
      left: slide.getBoundingClientRect()[edge] - viewport.getBoundingClientRect()[edge],
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className={className} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <style>{`
        .kinely-tilt-gallery-art { transform: perspective(320px) rotateY(var(--kinely-gallery-angle, 0deg)); }
        @media (prefers-reduced-motion: reduce) { .kinely-tilt-gallery-art { transform: none; } }
      `}</style>
      <h3 style={{ margin: "0 0 6px", fontSize: "1em" }}>{title}</h3>
      {slides.length ? <>
        <div id={id} ref={rail} role="region" aria-label={`${title} slides`} tabIndex={0}
          style={{ display: "flex", gap: 6, minWidth: 0, overflowX: "auto", scrollSnapType: "x mandatory", overscrollBehaviorX: "contain" }}>
          {slides.map(({ id: key, title: label, caption, color = "#548d82" }) => <article key={key} style={{
            boxSizing: "border-box", minWidth: 0, flex: "0 0 100%", scrollSnapAlign: "start", borderRadius: 9,
            border: "1px solid color-mix(in srgb, currentColor 21%, transparent)", padding: 7,
          }}>
            <div aria-hidden="true" style={{ overflow: "hidden", borderRadius: 6, marginBottom: 4 }}>
              <div className="kinely-tilt-gallery-art" style={{
                height: 66, background: `radial-gradient(ellipse at 24% 38%, color-mix(in srgb, ${color} 57%, Canvas) 0 29%, transparent 30%), linear-gradient(145deg, ${color}, color-mix(in srgb, ${color} 35%, Canvas))`,
              }} />
            </div>
            <strong>{label}</strong>
            {caption && <p style={{ margin: 0, fontSize: ".8em" }}>{caption}</p>}
          </article>)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 5, marginTop: 5 }}>
          <button type="button" aria-controls={id} aria-disabled={current === 0} onClick={() => navigate(current - 1)}
            style={{ ...button, opacity: current === 0 ? .52 : 1 }}>Previous view</button>
          <span role="status" style={{ fontSize: ".82em", fontVariantNumeric: "tabular-nums" }}>{current + 1} / {slides.length}</span>
          <button type="button" aria-controls={id} aria-disabled={current >= slides.length - 1} onClick={() => navigate(current + 1)}
            style={{ ...button, opacity: current >= slides.length - 1 ? .52 : 1 }}>Next view</button>
        </div>
      </> : <p style={{ margin: 0 }}>No views yet.</p>}
    </section>
  );
}
