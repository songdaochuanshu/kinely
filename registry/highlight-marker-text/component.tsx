"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface HighlightMarkerTextProps {
  text?: string;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}


export default function HighlightMarkerText({ text = "Read this before you ship", hue = 51, className, style }: HighlightMarkerTextProps) {
  const marker = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = marker.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const tone = Number.isFinite(hue) ? hue : 51;
  return (
    <mark ref={marker} className={className} data-kinely-marker={visible ? "drawn" : "idle"} style={{
      color: "inherit", overflowWrap: "anywhere", backgroundColor: "transparent",
      backgroundImage: `linear-gradient(hsl(${tone} 84% 50% / .34), hsl(${tone} 84% 50% / .34))`,
      backgroundRepeat: "no-repeat", backgroundPosition: "left 90%",
      boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", ...style,
    }}>
      <style>{`
        [data-kinely-marker] { background-size: 0% 58%; transition: background-size .65s ease-out; }
        [data-kinely-marker="drawn"] { background-size: 100% 58%; }
        @media (prefers-reduced-motion: reduce) {
          [data-kinely-marker] { background-size: 100% 58%; transition: none; }
        }
      `}</style>
      {text}
    </mark>
  );
}
