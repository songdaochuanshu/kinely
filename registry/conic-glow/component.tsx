"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface ConicGlowProps {
  hue?: number;
  period?: number;
  className?: string;
  style?: CSSProperties;
}

export default function ConicGlow({ hue = 168, period = 18, className, style }: ConicGlowProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const color = Number.isFinite(hue) ? hue : 168;
  const duration = Number.isFinite(period) && period > 0 ? Math.max(1, period) : 0;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={className}
      data-kinely-conic-glow=""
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
        [data-kinely-conic-glow][data-running="false"] .kinely-conic-glow-motion {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kinely-conic-glow] .kinely-conic-glow-motion { animation: none !important; }
        }
        .kinely-conic-glow-motion { animation-timing-function: linear; animation-iteration-count: infinite; }
        @keyframes kinely-conic-turn { to { transform: rotate(1turn); } }
      `}</style>
      <div className="kinely-conic-glow-motion" style={{
        position: "absolute", inset: "-90%",
        background: `conic-gradient(from 20deg, transparent 12%, hsl(${color} 80% 54% / .48) 28%, transparent 46%, hsl(${color + 68} 76% 52% / .37) 69%, transparent 87%)`,
        animationDuration: duration ? `${duration}s` : undefined,
        animationName: duration ? "kinely-conic-turn" : "none",
      }} />
      <div style={{
        position: "absolute", inset: 12, borderRadius: 18,
        background: "color-mix(in srgb, Canvas 78%, transparent)",
        border: "1px solid color-mix(in srgb, CanvasText 12%, transparent)",
      }} />
    </div>
  );
}
