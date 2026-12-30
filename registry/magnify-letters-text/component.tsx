"use client";

import type { CSSProperties } from "react";

export interface MagnifyLettersTextProps {
  text?: string;
  scale?: number;
  className?: string;
  style?: CSSProperties;
}

const segments = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const hidden: CSSProperties = {
  position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap",
};

export default function MagnifyLettersText({
  text = "Look a little closer", scale = 1.24, className, style,
}: MagnifyLettersTextProps) {
  const zoom = Number.isFinite(scale) ? Math.max(1, Math.min(1.5, scale)) : 1.24;
  return (
    <span className={className} data-kinely-magnify="" style={{
      display: "inline-block", maxWidth: "100%", minWidth: 0, overflowWrap: "anywhere",
      "--kinely-letter-magnify": zoom, ...style,
    } as CSSProperties}>
      <style>{`
        .kinely-magnify-glyph { display: inline-block; transform-origin: center; transition: transform 210ms cubic-bezier(.18,.75,.35,1); }
        @media (hover: hover) and (prefers-reduced-motion: no-preference) {
          [data-kinely-magnify] .kinely-magnify-glyph:hover { position: relative; z-index: 1; transform: scale(var(--kinely-letter-magnify)); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-magnify-glyph { transition: none; } }
      `}</style>
      <span style={hidden}>{text}</span>
      <span aria-hidden="true" style={{ whiteSpace: "pre-wrap" }}>
        {text.match(/\s+|\S+/gu)?.map((word, index) => /^\s/u.test(word) || /\p{Script=Arabic}/u.test(word) ? word : (
          <span key={index} style={{ display: "inline-block", maxWidth: "100%" }}>
            {(segments ? Array.from(segments.segment(word), part => part.segment) : Array.from(word)).map((letter, i) =>
              <span key={i} className="kinely-magnify-glyph">{letter}</span>)}
          </span>
        ))}
      </span>
    </span>
  );
}
