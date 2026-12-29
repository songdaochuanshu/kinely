"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CharCascadeProps {
  text?: string;
  stagger?: number;
  className?: string;
  style?: CSSProperties;
}

const graphemes = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;
const screenReaderOnly: CSSProperties = {
  position: "absolute", width: 1, height: 1, padding: 0, margin: -1,
  overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap",
};

export default function CharCascade({ text = "Make room for motion", stagger = 28, className, style }: CharCascadeProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  let index = 0;
  const delay = Number.isFinite(stagger) ? Math.max(0, stagger) : 28;
  return (
    <span ref={root} className={className} data-kinely-cascade="" data-visible={visible}
      style={{ display: "inline-block", maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <style>{`
        [data-kinely-cascade] .kinely-cascade-char { animation: kinely-char-settle 460ms cubic-bezier(.2,.75,.3,1) backwards; }
        [data-kinely-cascade][data-visible="false"] .kinely-cascade-char { animation-play-state: paused; }
        @keyframes kinely-char-settle { from { opacity: 0; transform: translateY(.45em); } }
        @media (prefers-reduced-motion: reduce) { [data-kinely-cascade] .kinely-cascade-char { animation: none; } }
      `}</style>
      <span style={screenReaderOnly}>{text}</span>
      <span aria-hidden="true">
        {text.match(/\s+|\S+/gu)?.map((word, wordIndex) => /^\s/u.test(word) ? word : (
          <span key={wordIndex} style={{ display: "inline-block", maxWidth: "100%" }}>
            {(graphemes ? Array.from(graphemes.segment(word), ({ segment }) => segment) : Array.from(word)).map((segment) => {
              const position = index++;
              return <span key={position} className="kinely-cascade-char" style={{
                display: "inline-block", animationDelay: `${Math.min(position * delay, 1200)}ms`,
              }}>{segment}</span>;
            })}
          </span>
        ))}
      </span>
    </span>
  );
}
