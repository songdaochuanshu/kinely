"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface FadeMaskScrollProps {
  label?: string;
  height?: number;
  fade?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const sample = <>
  <p>Start at the south entrance and follow the shaded path along the wall.</p>
  <p>At the fountain, the path splits. Take the stone steps on the left.</p>
  <p>Look for the metal sign at the end of the terrace.</p>
  <p>The workshop door is on your right, just beyond the bench.</p>
</>;

export default function FadeMaskScroll({
  label = "Workshop directions", height = 151, fade = 18, children = sample, className, style,
}: FadeMaskScrollProps) {
  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });
  const size = Number.isFinite(height) ? Math.max(90, Math.min(560, height)) : 151;
  const depth = Number.isFinite(fade) ? Math.max(0, Math.min(44, fade)) : 18;
  const measure = () => {
    const pane = root.current;
    if (!pane) return;
    const top = pane.scrollTop > 1;
    const bottom = pane.scrollHeight - pane.clientHeight - pane.scrollTop > 1;
    setEdges(previous => previous.top === top && previous.bottom === bottom ? previous : { top, bottom });
  };

  useEffect(() => {
    const pane = root.current;
    if (!pane) return;
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, [children, size]);

  const mask = depth && (edges.top || edges.bottom) ? `linear-gradient(to bottom, ${edges.top ? "transparent" : "black"} 0px, black ${depth}px, black calc(100% - ${depth}px), ${edges.bottom ? "transparent" : "black"} 100%)` : "none";

  return (
    <div className={className} data-kinely-fade-shell="" style={{
      minWidth: 0, maxWidth: "100%", borderRadius: 10,
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)", ...style,
    }}>
      <style>{`
        [data-kinely-fade-shell]:has([data-kinely-fade-mask]:focus-visible) { outline: 2px solid currentColor; outline-offset: 3px; }
        @media (forced-colors: active) { [data-kinely-fade-mask] { mask-image: none !important; } }
      `}</style>
      <div ref={root} role="region" tabIndex={0} aria-label={label} onScroll={measure} data-kinely-fade-mask=""
        data-fade-top={edges.top} data-fade-bottom={edges.bottom} style={{
          height: size, overflowY: "auto", overscrollBehaviorY: "contain", borderRadius: "inherit", maskImage: mask, overflowWrap: "anywhere",
        }}>
        <div ref={content} style={{ display: "flow-root", paddingInline: 10 }}>{children}</div>
      </div>
    </div>
  );
}
