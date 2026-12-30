"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface AutoHideToolbarScrollProps {
  title?: string;
  height?: number;
  threshold?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const sample = <>
  <p>Start at the small gate and keep to the right of the orchard.</p>
  <p>At the stream, cross the wooden bridge and follow the stone wall.</p>
  <p>Pause at the bench where the wall turns toward the old quarry.</p>
  <p>Continue downhill past the mill. The route ends near the ferry steps.</p>
</>;
const action: CSSProperties = {
  color: "inherit", background: "transparent", font: "inherit", fontSize: ".8em", cursor: "pointer",
  padding: "3px 6px", border: "1px solid currentColor", borderRadius: 6,
};

export default function AutoHideToolbarScroll({
  title = "Route notes", height = 164, threshold = 11, children = sample, className, style,
}: AutoHideToolbarScrollProps) {
  const pane = useRef<HTMLDivElement>(null);
  const previous = useRef(0);
  const [hidden, setHidden] = useState(false);
  const size = Number.isFinite(height) ? Math.max(105, Math.min(480, height)) : 164;
  const distance = Number.isFinite(threshold) ? Math.max(4, Math.min(40, threshold)) : 11;

  const jump = (toEnd: boolean) => {
    const viewport = pane.current;
    if (!viewport) return;
    viewport.scrollTo({
      top: toEnd ? viewport.scrollHeight : 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className={className} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <style>{`
        .kinely-auto-toolbar { transform: translateY(0); transition: transform 180ms ease-out; }
        .kinely-auto-toolbar[data-hidden="true"]:not(:focus-within) { transform: translateY(calc(-100% - 1px)); }
        @media (prefers-reduced-motion: reduce) { .kinely-auto-toolbar { transition: none; } }
      `}</style>
      <h3 style={{ margin: "0 0 6px", fontSize: "1em" }}>{title}</h3>
      <div ref={pane} tabIndex={0} role="region" aria-label={`${title} scroll pane`} onScroll={event => {
        const top = Math.max(0, event.currentTarget.scrollTop);
        if (top < 2) {
          previous.current = top;
          setHidden(false);
          return;
        }
        const delta = top - previous.current;
        if (Math.abs(delta) < distance) return;
        previous.current = top;
        setHidden(delta > 0);
      }} style={{
        height: size, boxSizing: "border-box", minWidth: 0, overflowY: "auto", overscrollBehaviorY: "contain",
        borderRadius: 8, border: "1px solid color-mix(in srgb, currentColor 24%, transparent)",
      }}>
        <div className="kinely-auto-toolbar" data-hidden={hidden} role="group" aria-label="Scroll shortcuts"
          style={{
            position: "sticky", top: 0, zIndex: 1, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 5,
            padding: "5px 7px", borderBlockEnd: "1px solid color-mix(in srgb, currentColor 21%, transparent)",
            background: "Canvas", color: "CanvasText",
          }}>
          <button type="button" style={action} onClick={() => jump(false)}>Jump to top</button>
          <button type="button" style={action} onClick={() => jump(true)}>Jump to end</button>
        </div>
        <div style={{ display: "flow-root", paddingInline: 9, fontSize: ".87em" }}>{children}</div>
      </div>
    </section>
  );
}
