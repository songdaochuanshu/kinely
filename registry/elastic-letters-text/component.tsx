"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface ElasticLettersTextProps {
  text?: string;
  stagger?: number;
  className?: string;
  style?: CSSProperties;
}

const graphemes = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const hidden: CSSProperties = {
  position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap",
};

export default function ElasticLettersText({
  text = "Make it stretch", stagger = 34, className, style,
}: ElasticLettersTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [motion, setMotion] = useState<"still" | "paused" | "active">("still");
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    setMotion("paused");
    const observer = new IntersectionObserver(([entry]) => setMotion(entry.isIntersecting ? "active" : "paused"));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const delay = Number.isFinite(stagger) ? Math.max(0, Math.min(90, stagger)) : 34;
  let position = 0;

  return (
    <span ref={root} className={className} data-kinely-elastic={motion} style={{
      display: "inline-block", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        [data-kinely-elastic] .kinely-elastic-glyph { animation: kinely-elastic-lift 590ms ease-in-out backwards; }
        [data-kinely-elastic="paused"] .kinely-elastic-glyph { animation-play-state: paused; }
        [data-kinely-elastic="still"] .kinely-elastic-glyph { animation: none; }
        @keyframes kinely-elastic-lift {
          0% { transform: translateY(.22em) scale(1.12,.7); }
          50% { transform: translateY(-.08em) scale(.91,1.15); }
          76% { transform: scale(1.04,.94); }
        }
        @media (prefers-reduced-motion: reduce) { [data-kinely-elastic] .kinely-elastic-glyph { animation: none; } }
      `}</style>
      <span style={hidden}>{text}</span>
      <span aria-hidden="true" style={{ whiteSpace: "pre-wrap" }}>
        {text.match(/\s+|\S+/gu)?.map((word, index) => /^\s/u.test(word) ? word : (
          <span key={index} style={{ display: "inline-block", maxWidth: "100%" }}>
            {(graphemes ? Array.from(graphemes.segment(word), part => part.segment) : Array.from(word)).map((glyph, letter) => (
              <span key={letter} className="kinely-elastic-glyph" style={{
                display: "inline-block", transformOrigin: "center bottom", animationDelay: `${Math.min(1150, position++ * delay)}ms`,
              }}>{glyph}</span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
