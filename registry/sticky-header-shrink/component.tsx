"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export interface StickyHeaderShrinkProps {
  title?: string;
  threshold?: number;
  containerRef?: RefObject<HTMLElement | null>;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export default function StickyHeaderShrink({
  title = "Field guide", threshold = 56, containerRef, children, className, style,
}: StickyHeaderShrinkProps) {
  const root = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(false);
  const limit = Number.isFinite(threshold) ? Math.max(0, threshold) : 56;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const container = containerRef?.current;
    const target = container ?? window;
    let visible = typeof IntersectionObserver === "undefined";
    const update = () => {
      if (visible) setCompact((container ? container.scrollTop : window.scrollY) > limit);
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer?.observe(element);
    target.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer?.disconnect();
      target.removeEventListener("scroll", update);
    };
  }, [containerRef, limit]);

  return (
    <header ref={root} className={className} data-kinely-sticky-shrink={compact ? "compact" : "expanded"} style={{
      position: "sticky", top: 0, zIndex: 1, minWidth: 0, maxWidth: "100%", isolation: "isolate",
      display: "grid", alignItems: "center", minHeight: 70, padding: "6px 12px", pointerEvents: "none", ...style,
    }}>
      <style>{`
        .kinely-shrink-bg { transition: transform 220ms ease-out; transform-origin: top; }
        .kinely-shrink-inner { transition: transform 220ms ease-out; }
        [data-kinely-sticky-shrink="compact"] > .kinely-shrink-bg { transform: scaleY(.7); }
        [data-kinely-sticky-shrink="compact"] > .kinely-shrink-inner { transform: translateY(-8px); }
        @media (prefers-reduced-motion: reduce) {
          .kinely-shrink-bg, .kinely-shrink-inner { transition: none; }
        }
      `}</style>
      <span aria-hidden="true" className="kinely-shrink-bg" style={{
        position: "absolute", zIndex: -1, inset: 0, borderRadius: "0 0 10px 10px",
        background: "color-mix(in srgb, Canvas 91%, CanvasText)", borderBottom: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
      }} />
      <div className="kinely-shrink-inner" style={{
        display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between",
        gap: "3px 9px", minWidth: 0, overflowWrap: "anywhere", pointerEvents: "auto",
      }}>
        <strong style={{ minWidth: 0 }}>{title}</strong>
        {children}
      </div>
    </header>
  );
}
