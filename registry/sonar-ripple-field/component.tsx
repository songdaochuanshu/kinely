"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface SonarRippleFieldProps {
  hue?: number;
  interval?: number;
  className?: string;
  style?: CSSProperties;
}

const echoes = [[-79, -18], [38, -45], [98, 19], [-45, 58], [49, 62]];

export default function SonarRippleField({ hue = 164, interval = 5, className, style }: SonarRippleFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const color = Number.isFinite(hue) ? hue : 164;
  const duration = Number.isFinite(interval) ? Math.min(16, Math.max(2, interval)) : 5;
  return (
    <div ref={root} className={className} aria-hidden="true" style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none",
      background: `radial-gradient(ellipse, hsl(${color} 73% 47% / .18), transparent 75%)`, ...style,
    }}>
      <style>{`
        .kinely-sonar-pulse { animation: kinely-sonar-spread linear infinite; }
        @keyframes kinely-sonar-spread { from { transform: scale(.12); opacity: .9; } to { transform: scale(1.6); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .kinely-sonar-pulse { animation: none; opacity: 0; } }
      `}</style>
      <svg width="100%" height="100%" viewBox="-145 -102 290 204" preserveAspectRatio="xMidYMid slice">
        <path d="M-140 0H140M0 -100V100" stroke="currentColor" strokeDasharray="3 5" opacity=".21" />
        {[26, 52, 78, 104].map(radius => <circle key={radius} r={radius} fill="none" stroke="currentColor" opacity=".24" />)}
        {[0, 1, 2].map(index => (
          <circle key={index} r="79" fill="none" stroke={`hsl(${color} 73% 47%)`} strokeWidth="2"
            className="kinely-sonar-pulse" style={{
              animationDuration: `${duration}s`, animationDelay: `${-index * duration / 3}s`,
              animationPlayState: visible ? "running" : "paused",
            }} />
        ))}
        {echoes.map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="8" fill={`hsl(${color} 72% 48% / .24)`} />
            <circle r="2.5" fill="currentColor" opacity=".72" />
          </g>
        ))}
        <circle r="3" fill="currentColor" />
      </svg>
    </div>
  );
}
