"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface InkBleedTextProps {
  text?: string;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

export default function InkBleedText({ text = "Printed by hand", hue = 18, className, style }: InkBleedTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const color = Number.isFinite(hue) ? hue : 18;
  return (
    <span ref={root} className={className} style={{
      display: "inline-block", position: "relative", minWidth: 0, maxWidth: "100%",
      overflowWrap: "anywhere", isolation: "isolate", ...style,
    }}>
      <style>{`
        .kinely-ink-imprint { animation: kinely-ink-bloom 3.8s ease-in-out infinite alternate; }
        @keyframes kinely-ink-bloom {
          from { filter: blur(.35px); opacity: .36; }
          to { filter: blur(3px); opacity: .79; }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-ink-imprint { animation: none; } }
      `}</style>
      {text}
      <span aria-hidden="true" className="kinely-ink-imprint" style={{
        position: "absolute", inset: 0, zIndex: -1, userSelect: "none",
        transform: "translate(.025em, .04em)", color: `hsl(${color} 83% 53%)`,
        opacity: .45, filter: "blur(1px)", animationPlayState: visible ? "running" : "paused",
      }}>{text}</span>
    </span>
  );
}
