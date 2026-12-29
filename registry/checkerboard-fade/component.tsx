"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CheckerboardFadeProps {
  columns?: number;
  strength?: number;
  className?: string;
  style?: CSSProperties;
}

export default function CheckerboardFade({
  columns = 12, strength = 0.26, className, style,
}: CheckerboardFadeProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = Number.isFinite(columns) ? Math.max(4, Math.min(22, Math.round(columns))) : 12;
  const opacity = Number.isFinite(strength) ? Math.max(0, Math.min(1, strength)) : 0.26;

  return (
    <div ref={root} className={className} aria-hidden="true" data-kinely-checker={visible ? "running" : "paused"} style={{
      position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", ...style,
    }}>
      <style>{`
        .kinely-checker-cell { animation: kinely-checker-fade 6s ease-in-out infinite; }
        [data-kinely-checker="paused"] .kinely-checker-cell { animation-play-state: paused; }
        @keyframes kinely-checker-fade { 0%, 100% { opacity: .42; } 42% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .kinely-checker-cell { animation: none; } }
      `}</style>
      <div style={{
        position: "absolute", inset: 0, display: "grid", opacity,
        gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
        gridTemplateRows: "repeat(7, minmax(0, 1fr))",
        maskImage: "radial-gradient(ellipse at 60% 45%, black 25%, transparent 83%)",
      }}>
        {Array.from({ length: count * 7 }, (_, index) => {
          const row = Math.floor(index / count);
          const col = index % count;
          if ((row + col) % 2) return <span key={index} />;
          return <span key={index} className="kinely-checker-cell" style={{
            opacity: .64,
            animationDelay: `${-(col * .26 + row * .42)}s`,
            background: "color-mix(in srgb, CanvasText 58%, #7eab99)",
          }} />;
        })}
      </div>
    </div>
  );
}
