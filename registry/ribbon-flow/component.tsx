"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface RibbonFlowProps {
  hue?: number;
  period?: number;
  className?: string;
  style?: CSSProperties;
}

const paths = [
  "M-90 224 C100 98 218 90 338 167 S540 312 820 133 L820 178 C600 351 467 278 338 208 S76 158 -90 265Z",
  "M-82 134 C78 37 247 124 365 167 S644 190 826 45 L826 88 C629 252 475 243 365 207 S104 90 -82 167Z",
  "M-71 261 C91 253 202 145 336 138 S585 235 813 206 L813 235 C575 268 493 174 334 175 S120 291 -71 294Z",
];

export default function RibbonFlow({ hue = 173, period = 13, className, style }: RibbonFlowProps) {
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

  const tone = Number.isFinite(hue) ? hue : 173;
  const speed = Number.isFinite(period) ? Math.max(3, Math.min(45, period)) : 13;

  return (
    <div ref={root} className={className} aria-hidden="true" data-kinely-ribbon={visible ? "running" : "paused"} style={{
      position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", ...style,
    }}>
      <style>{`
        .kinely-ribbon-strand { animation: kinely-ribbon-drift ease-in-out infinite alternate; }
        [data-kinely-ribbon="paused"] .kinely-ribbon-strand { animation-play-state: paused; }
        @keyframes kinely-ribbon-drift {
          from { transform: translateY(-12px) skewY(-3deg); }
          to { transform: translateY(14px) skewY(3deg); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-ribbon-strand { animation: none; } }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={gradient} x1="0" x2="1" y1="0" y2=".4">
            <stop stopColor={`hsl(${tone} 70% 44%)`} stopOpacity=".18" />
            <stop offset=".53" stopColor={`hsl(${tone + 48} 75% 58%)`} stopOpacity=".64" />
            <stop offset="1" stopColor={`hsl(${tone + 95} 67% 50%)`} stopOpacity=".28" />
          </linearGradient>
        </defs>
        {paths.map((d, index) => <path key={d} d={d} className="kinely-ribbon-strand"
          fill={`url(#${gradient})`} stroke={`hsl(${tone + index * 32} 44% 51% / .42)`}
          style={{ animationDuration: `${speed + index * 2}s`, animationDelay: `${-index * 2.7}s` }} />)}
      </svg>
    </div>
  );
}
