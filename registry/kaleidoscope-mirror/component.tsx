"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface KaleidoscopeMirrorProps {
  hue?: number;
  petals?: number;
  className?: string;
  style?: CSSProperties;
}

export default function KaleidoscopeMirror({ hue = 262, petals = 8, className, style }: KaleidoscopeMirrorProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const color = Number.isFinite(hue) ? hue : 262;
  const count = Number.isFinite(petals) ? Math.min(16, Math.max(4, Math.round(petals / 2) * 2)) : 8;

  return (
    <div ref={root} className={className} aria-hidden="true" style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style,
    }}>
      <style>{`
        .kinely-kaleidoscope-wheel { animation: kinely-kaleidoscope-turn 30s linear infinite; }
        @keyframes kinely-kaleidoscope-turn { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .kinely-kaleidoscope-wheel { animation: none; } }
      `}</style>
      <svg width="100%" height="100%" viewBox="-160 -116 320 232" preserveAspectRatio="xMidYMid slice">
        <circle r="103" fill={`hsl(${color} 65% 54% / .12)`} />
        <circle r="90" fill="none" stroke="currentColor" opacity=".17" strokeDasharray="1 5" />
        <g className="kinely-kaleidoscope-wheel" style={{ animationPlayState: visible ? "running" : "paused" }}>
          {Array.from({ length: count }, (_, index) => (
            <g key={index} transform={`rotate(${index * 360 / count}) scale(${index % 2 ? -1 : 1} 1)`}>
              <path d="M0 0Q1 -52 28 -92Q42 -61 28 -28Z" fill={`hsl(${color + 29} 83% 59% / .31)`} />
              <path d="M0 0L-15 -58L4 -88L20 -46Z" fill={`hsl(${color - 35} 84% 61% / .45)`} />
              <path d="M0 -10L2 -76L14 -56Z" fill={`hsl(${color + 68} 81% 64% / .55)`} />
              <path d="M-9 -93L0 -102L9 -93L0 -84Z" fill={`hsl(${color + 85} 72% 63% / .7)`} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
