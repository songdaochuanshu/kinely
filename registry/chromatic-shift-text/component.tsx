"use client";

import type { CSSProperties } from "react";

export interface ChromaticShiftTextProps {
  text?: string;
  offset?: number;
  className?: string;
  style?: CSSProperties;
}

export default function ChromaticShiftText({
  text = "Into the color fringe", offset = 5, className, style,
}: ChromaticShiftTextProps) {
  const shift = Number.isFinite(offset) ? Math.max(0, Math.min(16, offset)) : 5;
  return (
    <span className={className} data-kinely-chromatic="" style={{
      display: "inline-grid", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      isolation: "isolate", "--kinely-chromatic-offset": `${shift}px`, ...style,
    } as CSSProperties}>
      <style>{`
        [data-kinely-chromatic] .kinely-chromatic-layer {
          transform: translateX(calc(var(--kinely-chromatic-offset) * var(--kinely-chromatic-side) * .45));
          transition: transform 280ms cubic-bezier(.19,.75,.4,1);
        }
        @media (hover: hover) {
          [data-kinely-chromatic]:hover .kinely-chromatic-layer {
            transform: translateX(calc(var(--kinely-chromatic-offset) * var(--kinely-chromatic-side)));
          }
        }
        @media (prefers-reduced-motion: reduce) { [data-kinely-chromatic] .kinely-chromatic-layer { transition: none; } }
        @media (forced-colors: active) { [data-kinely-chromatic] .kinely-chromatic-layer { display: none; } }
      `}</style>
      {[-1, 1].map(side => <span key={side} aria-hidden="true" className="kinely-chromatic-layer" style={{
        gridArea: "1 / 1", zIndex: -1, minWidth: 0, userSelect: "none", pointerEvents: "none",
        color: side < 0 ? "#22a8c4a0" : "#e267a1a0",
        "--kinely-chromatic-side": side,
      } as CSSProperties}>{text}</span>)}
      <span style={{ gridArea: "1 / 1", minWidth: 0 }}>{text}</span>
    </span>
  );
}
