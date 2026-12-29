"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface PrismSplitProps {
  hue?: number;
  spread?: number;
  className?: string;
  style?: CSSProperties;
}

const rays = [
  { points: "386,146 748,24 748,82 397,164", tint: 12 },
  { points: "394,156 748,82 748,144 401,176", tint: 49 },
  { points: "397,170 748,144 748,223 401,188", tint: 91 },
  { points: "399,183 748,223 748,298 398,196", tint: 137 },
];

export default function PrismSplit({ hue = 201, spread = 14, className, style }: PrismSplitProps) {
  const root = useRef<HTMLDivElement>(null);
  const gradient = useId();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const tone = Number.isFinite(hue) ? hue : 201;
  const offset = Number.isFinite(spread) ? Math.min(30, Math.max(0, spread)) : 14;

  return (
    <div ref={root} aria-hidden="true" className={className} data-kinely-prism-split={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none",
      "--kinely-prism-split-shift": `${offset}px`, ...style,
    } as CSSProperties}>
      <style>{`
        .kinely-prism-split-rays { animation: kinely-prism-split-sweep 8s ease-in-out infinite alternate; }
        [data-kinely-prism-split="paused"] .kinely-prism-split-rays { animation-play-state: paused; }
        @keyframes kinely-prism-split-sweep {
          from { transform: translateY(calc(-1 * var(--kinely-prism-split-shift))); }
          to { transform: translateY(var(--kinely-prism-split-shift)); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-prism-split-rays { animation: none; } }
      `}</style>
      <svg viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
        <defs>
          <linearGradient id={gradient}>
            <stop stopColor="currentColor" stopOpacity={.02} />
            <stop offset="1" stopColor="currentColor" stopOpacity={.45} />
          </linearGradient>
        </defs>
        <path d="M-12 208 327 151 338 164 -12 227Z" fill={`url(#${gradient})`} />
        <g className="kinely-prism-split-rays">
          {rays.map(({ points, tint }) => <polygon key={tint} points={points} fill={`hsl(${tone + tint} 72% 55% / .38)`} />)}
        </g>
        <polygon points="344,53 440,220 262,220" fill={`hsl(${tone} 53% 57% / .14)`} stroke="currentColor" strokeOpacity={.59} strokeWidth={1.5} />
        <path d="M344 53 370 179 440 220M262 220 370 179" fill="none" stroke="currentColor" strokeOpacity={.33} />
      </svg>
    </div>
  );
}
