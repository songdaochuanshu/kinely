"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface DotMatrixWaveProps {
  columns?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

export default function DotMatrixWave({ columns = 16, hue = 189, className, style }: DotMatrixWaveProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = Number.isFinite(columns) ? Math.min(24, Math.max(7, Math.round(columns))) : 16;
  const tone = Number.isFinite(hue) ? hue : 189;

  return (
    <div ref={root} aria-hidden="true" className={className} data-kinely-dot-matrix={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style,
    }}>
      <style>{`
        .kinely-matrix-wave-dot { animation: kinely-matrix-wave-scan 6.8s steps(4, end) infinite; }
        [data-kinely-dot-matrix="paused"] .kinely-matrix-wave-dot { animation-play-state: paused; }
        @keyframes kinely-matrix-wave-scan { 0%, 65%, 100% { opacity: .24; } 28% { opacity: .91; } }
        @media (prefers-reduced-motion: reduce) { .kinely-matrix-wave-dot { animation: none; } }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: count * 8 }, (_, index) => {
          const row = Math.floor(index / count);
          const column = index % count;
          const crest = Math.sin(column * .43) * 1.5 + 3.5;
          const distance = Math.abs(row - crest);
          return <circle key={index} className="kinely-matrix-wave-dot" cx={(column + .5) * 720 / count}
            cy={(row + .5) * 40} r={Math.max(2, 7 - distance * 1.4)} opacity={Math.max(.2, .85 - distance * .18)}
            fill={`color-mix(in srgb, CanvasText 29%, hsl(${tone + row * 9} 67% 52%))`}
            style={{ animationDelay: `${-(.24 * column + distance * .68)}s` }} />;
        })}
      </svg>
    </div>
  );
}
