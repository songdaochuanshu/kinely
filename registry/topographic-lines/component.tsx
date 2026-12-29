"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface TopographicLinesProps {
  density?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

export default function TopographicLines({ density = 16, hue = 168, className, style }: TopographicLinesProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = Number.isFinite(density) ? Math.max(5, Math.min(32, Math.round(density))) : 16;
  const color = Number.isFinite(hue) ? hue : 168;
  const contours = Array.from({ length: count }, (_, line) =>
    Array.from({ length: 45 }, (_, i) => {
      const x = i * 20 - 80;
      const y = (line + 0.5) * (320 / count)
        + Math.sin(x / 130 + line / count * 4) * 35
        + Math.cos(x / 57 + line / count * 2) * 17;
      return `${i === 0 ? "M" : "L"}${x} ${y.toFixed(2)}`;
    }).join(" "),
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={className}
      data-kinely-topographic-lines=""
      data-running={visible}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 180,
        overflow: "hidden",
        isolation: "isolate",
        pointerEvents: "none",
        ...style,
      }}
    >
      <style>{`
        [data-kinely-topographic-lines][data-running="false"] .kinely-topographic-lines-motion {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kinely-topographic-lines] .kinely-topographic-lines-motion { animation: none !important; }
        }
        .kinely-topographic-lines-motion { animation: kinely-contour-drift 16s ease-in-out infinite alternate; }
        @keyframes kinely-contour-drift { from { transform: translateX(-20px); } to { transform: translateX(24px); } }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, background: `hsl(${color} 56% 42% / .08)` }}>
        <g className="kinely-topographic-lines-motion" fill="none"
          stroke={`color-mix(in srgb, CanvasText 35%, hsl(${color} 70% 44%))`}>
          {contours.map((line, index) => (
            <path key={index} d={line} strokeWidth={index % 4 === 0 ? 1.6 : 0.85}
              opacity={index % 4 === 0 ? 0.62 : 0.34} />
          ))}
        </g>
      </svg>
    </div>
  );
}
