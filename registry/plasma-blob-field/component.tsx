"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface PlasmaBlobFieldProps {
  hue?: number;
  strength?: number;
  className?: string;
  style?: CSSProperties;
}

const islands = [
  { left: 9, top: 22, width: 53, offset: 0, turn: 25 },
  { left: 36, top: 12, width: 49, offset: 63, turn: -22 },
  { left: 27, top: 44, width: 62, offset: 127, turn: 35 },
  { left: -9, top: 51, width: 47, offset: 33, turn: -29 },
];

export default function PlasmaBlobField({ hue = 213, strength = .68, className, style }: PlasmaBlobFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const color = Number.isFinite(hue) ? hue : 213;
  const alpha = Number.isFinite(strength) ? Math.max(0, Math.min(1, strength)) : .68;

  return (
    <div ref={root} className={className} aria-hidden="true" data-kinely-plasma={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", isolation: "isolate", ...style,
    }}>
      <style>{`
        .kinely-plasma-island { animation: kinely-plasma-bend ease-in-out infinite alternate; }
        [data-kinely-plasma="paused"] .kinely-plasma-island { animation-play-state: paused; }
        @keyframes kinely-plasma-bend {
          from { transform: translate(-5%, 1%) rotate(var(--kinely-plasma-turn)) scale(.93); }
          to { transform: translate(9%, -11%) rotate(calc(var(--kinely-plasma-turn) + 19deg)) scale(1.09); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-plasma-island { animation: none; } }
      `}</style>
      {islands.map(({ left, top, width, offset, turn }, index) => <span key={offset}
        className="kinely-plasma-island" style={{
          position: "absolute", left: `${left}%`, top: `${top}%`, width: `${width}%`, height: "48%",
          borderRadius: "58% 42% 59% 38%", opacity: alpha, transform: `rotate(${turn}deg)`,
          background: `radial-gradient(ellipse at 39% 39%, hsl(${color + offset} 83% 70% / .68), hsl(${color + offset + 29} 72% 50% / .34) 51%, transparent 74%)`,
          animationDuration: `${7.6 + 1.4 * index}s`, animationDelay: `${-1.8 * index}s`, "--kinely-plasma-turn": `${turn}deg`,
        } as CSSProperties} />)}
    </div>
  );
}
