"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";

export interface VelocitySkewScrollProps {
  title?: string;
  items?: string[];
  maxAngle?: number;
  className?: string;
  style?: CSSProperties;
}

const sample = ["Maintenance log", "Weekend runs", "Platform repairs", "Signal tests", "Winter timetable", "Service notes"];

export default function VelocitySkewScroll({
  title = "Dispatch board", items = sample, maxAngle = 10, className, style,
}: VelocitySkewScrollProps) {
  const heading = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const limit = Number.isFinite(maxAngle) ? Math.max(0, Math.min(17, maxAngle)) : 10;
  useEffect(() => {
    const element = viewport.current;
    const list = track.current;
    if (!element || !list || typeof IntersectionObserver === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let last = element.scrollTop;
    let frame = 0;
    let settle: number | undefined;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(settle);
      list.style.setProperty("--kinely-velocity", "0deg");
    };
    const scroll = () => {
      if (!visible || reduced.matches || !limit || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const next = element.scrollTop;
        const angle = Math.max(-limit, Math.min(limit, (next - last) / 3));
        last = next;
        list.style.setProperty("--kinely-velocity", `${angle}deg`);
        clearTimeout(settle);
        settle = window.setTimeout(reset, 90);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = element.scrollTop;
      if (!visible) reset();
    });
    const preference = () => { last = element.scrollTop; reset(); };
    observer.observe(element);
    reduced.addEventListener("change", preference);
    element.addEventListener("scroll", scroll, { passive: true });
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", preference);
      element.removeEventListener("scroll", scroll);
      reset();
    };
  }, [limit, items.length]);

  return (
    <section className={className} style={{ width: "100%", minWidth: 0, overflowWrap: "anywhere", ...style }}>
      <style>{`
        .kinely-velocity-item { transform: skewX(var(--kinely-velocity, 0deg)); transition: transform 130ms ease-out; }
        @media (prefers-reduced-motion: reduce) { .kinely-velocity-item { transform: none; transition: none; } }
      `}</style>
      <div id={heading} style={{ fontWeight: 720, marginBottom: 6 }}>{title}</div>
      {items.length === 0 ? <p>No dispatches to show.</p> : (
        <div ref={viewport} tabIndex={0} role="region" aria-labelledby={heading} style={{
          maxHeight: 180, overflowY: "auto", overflowX: "clip", borderRadius: 8,
          border: "1px solid color-mix(in srgb, currentColor 29%, transparent)", scrollbarGutter: "stable",
        }}>
          <ul ref={track} style={{ listStyle: "none", padding: "6px 10px", margin: 0, display: "grid", gap: 5 }}>
            {items.map((item, index) => (
              <li key={index} className="kinely-velocity-item" style={{
                padding: "8px 10px", borderRadius: 5, borderInlineStart: "3px solid #548da4",
                background: "color-mix(in srgb, currentColor 8%, transparent)",
              }}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
