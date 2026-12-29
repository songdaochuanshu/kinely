"use client";

import type { CSSProperties } from "react";

export interface GlitchSliceTextProps {
  text?: string;
  distance?: number;
  className?: string;
  style?: CSSProperties;
}

export default function GlitchSliceText({
  text = "Signal interrupted", distance = 7, className, style,
}: GlitchSliceTextProps) {
  const shift = Number.isFinite(distance) ? Math.min(18, Math.max(0, distance)) : 7;
  return (
    <span className={className} data-kinely-glitch-slice="" style={{
      display: "inline-grid", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", isolation: "isolate",
      "--kinely-slice-distance": `${shift}px`, ...style,
    } as CSSProperties}>
      <style>{`
        .kinely-glitch-slice-layer { transform: translateX(calc(var(--kinely-slice-direction) * var(--kinely-slice-distance) * .32)); }
        @media (hover: hover) and (prefers-reduced-motion: no-preference) {
          [data-kinely-glitch-slice]:hover .kinely-glitch-slice-layer { animation: kinely-glitch-slice-step 380ms steps(3, end) both; }
        }
        @keyframes kinely-glitch-slice-step {
          38% { transform: translateX(calc(var(--kinely-slice-direction) * var(--kinely-slice-distance))); }
          74% { transform: translateX(calc(var(--kinely-slice-direction) * var(--kinely-slice-distance) * -.48)); }
        }
        @media (forced-colors: active) { .kinely-glitch-slice-layer { display: none; } }
      `}</style>
      <span style={{ gridArea: "1 / 1", minWidth: 0 }}>{text}</span>
      {[-1, 1].map(direction => <span key={direction} aria-hidden="true" className="kinely-glitch-slice-layer" style={{
        gridArea: "1 / 1", minWidth: 0, zIndex: -1, userSelect: "none", pointerEvents: "none",
        clipPath: direction < 0 ? "inset(24% -20px 62%)" : "inset(63% -20px 22%)",
        color: direction < 0 ? "#4d9cc9" : "#c55b8a", "--kinely-slice-direction": direction,
      } as CSSProperties}>{text}</span>)}
    </span>
  );
}
