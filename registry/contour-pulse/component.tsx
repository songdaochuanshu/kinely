"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface ContourPulseProps {
  contours?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

function contour(radius: number) {
  return Array.from({ length: 73 }, (_, index) => {
    const angle = index * Math.PI / 36;
    const ripple = 1 + .13 * Math.sin(3 * angle + radius / 56) + .08 * Math.cos(5 * angle);
    const x = 360 + radius * ripple * Math.cos(angle) * 1.6;
    const y = 160 + radius * ripple * Math.sin(angle) * .83;
    return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ") + "Z";
}

export default function ContourPulse({ contours = 12, hue = 151, className, style }: ContourPulseProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = Number.isFinite(contours) ? Math.max(4, Math.min(22, Math.round(contours))) : 12;
  const color = Number.isFinite(hue) ? hue : 151;

  return (
    <div ref={root} className={className} aria-hidden="true" data-kinely-contour-pulse={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style,
    }}>
      <style>{`
        .kinely-contour-pulse-line { transform-origin: 360px 160px; animation: kinely-contour-breathe 5.7s ease-in-out infinite; }
        [data-kinely-contour-pulse="paused"] .kinely-contour-pulse-line { animation-play-state: paused; }
        @keyframes kinely-contour-breathe { 0%, 100% { opacity: .35; } 42% { opacity: .92; transform: scale(1.045); } }
        @media (prefers-reduced-motion: reduce) { .kinely-contour-pulse-line { animation: none; } }
      `}</style>
      <svg viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" fill="none">
        {Array.from({ length: count }, (_, index) => <path key={index} className="kinely-contour-pulse-line"
          d={contour(19 + index * (205 / count))} opacity={index % 3 === 0 ? .67 : .45}
          stroke={`color-mix(in srgb, CanvasText 34%, hsl(${color + index * 6} 62% 52%))`}
          strokeWidth={index % 3 === 0 ? 1.55 : .8} style={{ animationDelay: `${-index * .43}s` }} />)}
      </svg>
    </div>
  );
}
