"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface MeteorShowerProps {
  count?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

export default function MeteorShower({ count = 18, hue = 218, className, style }: MeteorShowerProps) {
  const root = useRef<HTMLDivElement>(null);
  const gradient = useId();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const total = Number.isFinite(count) ? Math.max(4, Math.min(34, Math.round(count))) : 18;
  const tint = Number.isFinite(hue) ? hue : 218;

  return (
    <div ref={root} className={className} aria-hidden="true" data-kinely-meteors={visible ? "active" : "paused"} style={{
      position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden",
      background: `radial-gradient(ellipse at 65% 26%, hsl(${tint} 64% 51% / .16), transparent 68%)`, ...style,
    }}>
      <style>{`
        .kinely-meteor-trail { animation: kinely-meteor-flight 4.8s linear infinite; }
        [data-kinely-meteors="paused"] .kinely-meteor-trail { animation-play-state: paused; }
        @keyframes kinely-meteor-flight {
          0%, 73%, 100% { opacity: 0; transform: translate(-68px, -38px); }
          15% { opacity: .88; }
          61% { opacity: 0; transform: translate(92px, 53px); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-meteor-trail { animation: none; opacity: .56; } }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={gradient}>
            <stop stopColor={`hsl(${tint} 68% 53%)`} stopOpacity="0" />
            <stop offset="1" stopColor={`color-mix(in srgb, CanvasText 42%, hsl(${tint} 69% 57%))`} />
          </linearGradient>
        </defs>
        {Array.from({ length: total }, (_, i) => {
          const x = (i * 163 + 39) % 765 - 24;
          const y = (i * 69 + 34) % 299;
          const span = 24 + (i * 11 % 71);
          return <path key={i} className="kinely-meteor-trail" d={`M${x} ${y} l${span} ${span * .57}`}
            fill="none" stroke={`url(#${gradient})`} strokeWidth={i % 5 === 0 ? 2.3 : 1.2} strokeLinecap="round"
            style={{ animationDelay: `${-.37 * i}s`, animationDuration: `${3.65 + (i % 7) * .43}s` }} />;
        })}
      </svg>
    </div>
  );
}
