"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface DominoFallTextProps {
  text?: string;
  pace?: number;
  className?: string;
  style?: CSSProperties;
}

export default function DominoFallText({ text = "Tip the tiles", pace = .085, className, style }: DominoFallTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const delay = Number.isFinite(pace) ? Math.min(.25, Math.max(.02, pace)) : .085;
  // Keep connected and bidirectional scripts shaped as a single run.
  const canSplit = /^[\u0020-\u007e\u00a0-\u024f]*$/u.test(text) && text.length <= 48;
  return (
    <span ref={root} className={className} style={{
      display: "inline-block", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      textAlign: "center", paddingInline: ".15em", ...style,
    }}>
      <style>{`
        .kinely-domino-tile { display: inline-block; transform-origin: 52% 84%; }
        .kinely-domino-tile { animation: kinely-domino-fall 4.5s ease-in-out infinite; }
        @keyframes kinely-domino-fall {
          0%, 26%, 100% { transform: perspective(5em) rotateY(0); }
          10% { transform: perspective(5em) rotateY(-59deg) rotate(-9deg); }
          17% { transform: perspective(5em) rotateY(13deg) rotate(2deg); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-domino-tile { animation: none; } }
      `}</style>
      {!canSplit ? text : <>
        <span style={{
          position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)",
        }}>{text}</span>
        <span aria-hidden="true">{Array.from(text).map((letter, index) => (
          /\s/u.test(letter) ? letter : <span key={index} className="kinely-domino-tile" style={{
            animationDelay: `${index * delay}s`, animationPlayState: visible ? "running" : "paused",
          }}>{letter}</span>
        ))}</span>
      </>}
    </span>
  );
}
