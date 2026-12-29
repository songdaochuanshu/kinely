"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface FloatingOrbsProps {
  count?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

export default function FloatingOrbs({ count = 5, hue = 168, className, style }: FloatingOrbsProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const total = Number.isFinite(count) ? Math.max(1, Math.min(10, Math.round(count))) : 5;
  const color = Number.isFinite(hue) ? hue : 168;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={className}
      data-kinely-floating-orbs=""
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
        [data-kinely-floating-orbs][data-running="false"] .kinely-floating-orbs-motion {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kinely-floating-orbs] .kinely-floating-orbs-motion { animation: none !important; }
        }
        .kinely-floating-orbs-motion { animation: kinely-orb-drift 8s ease-in-out infinite alternate; }
        @keyframes kinely-orb-drift { from { transform: translate(-10%, 12%); } to { transform: translate(16%, -28%); } }
      `}</style>
      {Array.from({ length: total }, (_, index) => {
        const tint = color + index * 25;
        return (
          <span key={index} className="kinely-floating-orbs-motion" style={{
            position: "absolute", borderRadius: "50%", width: `clamp(44px, ${12 + (index * 7 % 19)}%, 180px)`,
            aspectRatio: "1", left: `${5 + (index * 29 % 82)}%`, top: `${8 + (index * 37 % 66)}%`,
            background: `radial-gradient(circle at 32% 27%, hsl(${tint} 85% 70% / .56), hsl(${tint} 72% 53% / .18) 62%, transparent 78%)`,
            animationDuration: `${5 + index * 1.3}s`, animationDelay: `${-index * 0.8}s`,
          }} />
        );
      })}
    </div>
  );
}
