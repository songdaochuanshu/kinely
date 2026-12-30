"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface HexagonalGridPulseProps {
  radius?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

export default function HexagonalGridPulse({ radius = 25, hue = 169, className, style }: HexagonalGridPulseProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const size = Number.isFinite(radius) ? Math.max(18, Math.min(40, radius)) : 25;
  const color = Number.isFinite(hue) ? hue : 169;
  const stepX = Math.sqrt(3) * size;
  const stepY = size * 1.5;
  const columns = Math.ceil(720 / stepX) + 2;
  const rows = Math.ceil(320 / stepY) + 1;
  const vertices = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * 60 - 90) * Math.PI / 180;
    return `${Math.cos(angle) * (size - 2)},${Math.sin(angle) * (size - 2)}`;
  }).join(" ");

  return (
    <div ref={root} className={className} aria-hidden="true" data-kinely-hex-pulse={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style,
    }}>
      <style>{`
        .kinely-hex-pulse-cell { animation: kinely-hexagonal-wave 7s ease-in-out infinite; }
        [data-kinely-hex-pulse="paused"] .kinely-hex-pulse-cell { animation-play-state: paused; }
        @keyframes kinely-hexagonal-wave { 0%, 70%, 100% { opacity: .23; } 32% { opacity: .72; } }
        @media (prefers-reduced-motion: reduce) { .kinely-hex-pulse-cell { animation: none; } }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: columns * rows }, (_, i) => {
          const row = Math.floor(i / columns);
          const column = i % columns;
          const x = (column - 1 + (row % 2) / 2) * stepX;
          const y = row * stepY;
          const delay = Math.hypot((x - 365) / 88, (y - 148) / 77);
          return <polygon key={i} className="kinely-hex-pulse-cell" points={vertices}
            transform={`translate(${x},${y})`} fill={`hsl(${color + row * 8} 67% 49% / .18)`}
            stroke={`color-mix(in srgb, CanvasText 32%, hsl(${color} 72% 48%))`}
            strokeWidth={1.05} opacity={.42} style={{ animationDelay: `${-delay * .57}s` }} />;
        })}
      </svg>
    </div>
  );
}
