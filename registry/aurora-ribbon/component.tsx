"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface AuroraRibbonProps {
  hue?: number;
  intensity?: number;
  className?: string;
  style?: CSSProperties;
}

const length = 32;
const edge = Array.from({ length: length + 1 }, (_, index) => {
  const x = -90 + index * 900 / length;
  const y = 155 + 39 * Math.sin(index * .22) + 19 * Math.cos(index * .47);
  const fold = 28 + 22 * (1 + Math.sin(index * .37));
  return { x, lower: y + fold, upper: y - fold * .72 };
});

export default function AuroraRibbon({ hue = 153, intensity = .73, className, style }: AuroraRibbonProps) {
  const root = useRef<HTMLDivElement>(null);
  const glow = useId();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const color = Number.isFinite(hue) ? hue : 153;
  const opacity = Number.isFinite(intensity) ? Math.max(0, Math.min(1, intensity)) : .73;
  return (
    <div ref={root} aria-hidden="true" className={className} data-kinely-aurora-ribbon={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style,
    }}>
      <style>{`
        .kinely-aurora-ribbon-mesh { animation: kinely-aurora-ribbon-drift 11s ease-in-out infinite alternate; }
        [data-kinely-aurora-ribbon="paused"] .kinely-aurora-ribbon-mesh { animation-play-state: paused; }
        @keyframes kinely-aurora-ribbon-drift {
          from { transform: translateY(-12px) skewY(-3deg); }
          to { transform: translateY(14px) skewY(3deg); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-aurora-ribbon-mesh { animation: none; } }
      `}</style>
      <svg viewBox="0 0 720 320" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={glow} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity={.04} />
            <stop offset=".45" stopColor="white" stopOpacity={.94} />
            <stop offset=".68" stopColor="white" stopOpacity={.65} />
            <stop offset="1" stopColor="white" stopOpacity={.06} />
          </linearGradient>
          <mask id={`${glow}-veil`}><rect x="-100" y="0" width="920" height="320" fill={`url(#${glow})`} /></mask>
        </defs>
        <g className="kinely-aurora-ribbon-mesh" mask={`url(#${glow}-veil)`} opacity={opacity}>
          {edge.slice(0, -1).map((left, index) => {
            const right = edge[index + 1];
            const points = `${left.x},${left.upper} ${right.x + .4},${right.upper} ${right.x + .4},${right.lower} ${left.x},${left.lower}`;
            return <polygon key={index} points={points}
              fill={`hsl(${color + index * 3.4} 73% ${49 + 11 * Math.sin(index * .46)}% / .72)`} />;
          })}
          <polyline points={edge.map(({x, upper, lower}) => `${x},${upper * .43 + lower * .57}`).join(" ")}
            stroke={`hsl(${color + 48} 84% 78% / .56)`} strokeWidth={1.7} fill="none" />
        </g>
      </svg>
    </div>
  );
}
