"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface RotatingBadgeTextProps {
  text?: string;
  badge?: string;
  className?: string;
  style?: CSSProperties;
}


export default function RotatingBadgeText({ text = "Spring collection", badge = "NEW", className, style }: RotatingBadgeTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={root} className={className} style={{
      display: "inline-flex", justifyContent: "center", alignItems: "center",
      gap: ".55em", flexWrap: "wrap", maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        .kinely-rotating-stamp { animation: kinely-stamp-rock 5s ease-in-out infinite alternate; }
        @keyframes kinely-stamp-rock { from { transform: rotate(-10deg); } to { transform: rotate(10deg); } }
        @media (prefers-reduced-motion: reduce) { .kinely-rotating-stamp { animation: none; } }
      `}</style>
      <span>{text}</span>
      {badge && <span className="kinely-rotating-stamp" style={{
        fontSize: ".5em", padding: ".4em .65em", letterSpacing: ".06em",
        border: "1px solid", borderRadius: ".35em", maxWidth: "100%",
        background: "color-mix(in srgb, currentColor 9%, transparent)",
        animationPlayState: visible ? "running" : "paused",
      }}>{badge}</span>}
    </span>
  );
}
