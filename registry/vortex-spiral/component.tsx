"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface VortexSpiralProps {
  arms?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

function spiral(start: number) {
  return Array.from({ length: 62 }, (_, i) => {
    const t = i / 61;
    const angle = start + t * 5.2;
    const r = 12 + t * t * 197;
    return `${i === 0 ? "M" : "L"}${(360 + Math.cos(angle) * r).toFixed(1)} ${(160 + Math.sin(angle) * r).toFixed(1)}`;
  }).join(" ");
}

export default function VortexSpiral({ arms = 8, hue = 266, className, style }: VortexSpiralProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = Number.isFinite(arms) ? Math.max(3, Math.min(16, Math.round(arms))) : 8;
  const tint = Number.isFinite(hue) ? hue : 266;

  return (
    <div ref={root} className={className} aria-hidden="true" data-kinely-vortex={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style,
    }}>
      <style>{`
        .kinely-vortex-arms { transform-origin: 360px 160px; animation: kinely-vortex-turn 34s linear infinite; }
        [data-kinely-vortex="paused"] .kinely-vortex-arms { animation-play-state: paused; }
        @keyframes kinely-vortex-turn { to { transform: rotate(1turn); } }
        @media (prefers-reduced-motion: reduce) { .kinely-vortex-arms { animation: none; } }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice">
        <g transform="translate(0 32) scale(1 .8)">
          <g className="kinely-vortex-arms" fill="none" strokeLinecap="round">
            {Array.from({ length: count }, (_, i) => {
              const path = spiral(i * 2 * Math.PI / count);
              const color = `color-mix(in srgb, CanvasText 25%, hsl(${tint + i * 13} 63% 54%))`;
              return <g key={i} stroke={color}>
                <path d={path} strokeWidth={i % 2 ? 9 : 13} strokeOpacity={.12} />
                <path d={path} strokeWidth={i % 2 ? 1.2 : 2} strokeOpacity={.57} />
              </g>;
            })}
          </g>
        </g>
      </svg>
    </div>
  );
}
