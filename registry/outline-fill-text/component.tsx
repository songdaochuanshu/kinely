"use client";

import { type CSSProperties } from "react";

export interface OutlineFillTextProps {
  text?: string;
  stroke?: number;
  className?: string;
  style?: CSSProperties;
}


export default function OutlineFillText({ text = "Contours in type", stroke = 1.4, className, style }: OutlineFillTextProps) {
  const width = Number.isFinite(stroke) ? Math.min(4, Math.max(0.5, stroke)) : 1.4;
  return (
    <span className={className} style={{ overflowWrap: "anywhere", ...style }}>
      <style>{`
        .kinely-outline-fill { color: inherit; transition: -webkit-text-fill-color 350ms ease; }
        @media (hover: hover) {
          .kinely-outline-fill:hover { -webkit-text-fill-color: transparent; }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-outline-fill { transition: none; } }
      `}</style>
      <span className="kinely-outline-fill" style={{
        WebkitTextStrokeWidth: width, WebkitTextStrokeColor: "currentColor",
      }}>{text}</span>
    </span>
  );
}
