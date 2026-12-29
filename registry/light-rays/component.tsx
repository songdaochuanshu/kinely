"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface LightRaysProps {
  hue?: number;
  intensity?: number;
  className?: string;
  style?: CSSProperties;
}

export default function LightRays({ hue = 168, intensity = 0.65, className, style }: LightRaysProps) {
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
  const alpha = Number.isFinite(intensity) ? Math.max(0, Math.min(1, intensity)) : 0.65;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={className}
      data-kinely-light-rays=""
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
        [data-kinely-light-rays][data-running="false"] .kinely-light-rays-motion {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kinely-light-rays] .kinely-light-rays-motion { animation: none !important; }
        }
        .kinely-light-rays-motion { animation: kinely-ray-sway 12s ease-in-out infinite alternate; }
        @keyframes kinely-ray-sway { from { transform: rotate(-8deg); } to { transform: rotate(8deg); } }
      `}</style>
      <div className="kinely-light-rays-motion" style={{
        position: "absolute", inset: "-8% -32%", transformOrigin: "52% 0",
        background: `repeating-conic-gradient(from 118deg at 52% 0%, transparent 0deg 7deg, hsl(${color} 85% 58% / ${alpha * 0.32}) 13deg, transparent 21deg 28deg)`,
        maskImage: "linear-gradient(black 10%, transparent 92%)",
      }} />
    </div>
  );
}
