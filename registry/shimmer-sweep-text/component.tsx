"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface ShimmerSweepTextProps {
  text?: string;
  hue?: number;
  duration?: number;
  className?: string;
  style?: CSSProperties;
}

export default function ShimmerSweepText({
  text = "Light across the type", hue = 176, duration = 4.6, className, style,
}: ShimmerSweepTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const tint = Number.isFinite(hue) ? hue : 176;
  const period = Number.isFinite(duration) ? Math.max(2.5, Math.min(18, duration)) : 4.6;

  return (
    <span ref={root} className={className} data-kinely-shimmer={visible ? "active" : "paused"} style={{
      display: "inline-block", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
      "--kinely-shimmer-color": `color-mix(in srgb, CanvasText 59%, hsl(${tint} 67% 52%))`,
      "--kinely-shimmer-period": `${period}s`,
    } as CSSProperties}>
      <style>{`
        @supports (background-clip: text) {
          .kinely-shimmer-label {
            color: transparent;
            background: linear-gradient(105deg, CanvasText 38%, var(--kinely-shimmer-color) 50%, CanvasText 62%) 125% 0 / 250% 100%;
            background-clip: text;
            animation: kinely-shimmer-sweep var(--kinely-shimmer-period) ease-in-out infinite;
          }
        }
        [data-kinely-shimmer="paused"] .kinely-shimmer-label { animation-play-state: paused; }
        @keyframes kinely-shimmer-sweep { 65%, 100% { background-position-x: -25%; } }
        @media (prefers-reduced-motion: reduce) { .kinely-shimmer-label { animation: none; background-position-x: 50%; } }
        @media (forced-colors: active) { .kinely-shimmer-label { color: CanvasText; background: none; animation: none; } }
      `}</style>
      <span className="kinely-shimmer-label">{text}</span>
    </span>
  );
}
