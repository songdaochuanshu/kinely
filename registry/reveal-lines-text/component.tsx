"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface RevealLinesTextProps {
  text?: string;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

export default function RevealLinesText({
  text = "A change of scene | in two lines", delay = 120, className, style,
}: RevealLinesTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [motion, setMotion] = useState<"still" | "paused" | "active">("still");
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    setMotion("paused");
    const observer = new IntersectionObserver(([entry]) => setMotion(entry.isIntersecting ? "active" : "paused"));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const interval = Number.isFinite(delay) ? Math.max(0, Math.min(350, delay)) : 120;
  const lines = text.split(/[|\r\n]+/u).map(value => value.trim()).filter(Boolean);

  return (
    <span ref={root} className={className} data-kinely-reveal-lines={motion} style={{
      display: "inline-block", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        [data-kinely-reveal-lines] .kinely-reveal-line { animation: kinely-reveal-line-wipe 610ms cubic-bezier(.2,.75,.31,1) backwards; }
        [data-kinely-reveal-lines="paused"] .kinely-reveal-line { animation-play-state: paused; }
        [data-kinely-reveal-lines="still"] .kinely-reveal-line { animation: none; }
        @keyframes kinely-reveal-line-wipe { from { clip-path: inset(0 0 88% 0); } to { clip-path: inset(-.2em 0 -.2em 0); } }
        @media (prefers-reduced-motion: reduce) { [data-kinely-reveal-lines] .kinely-reveal-line { animation: none; } }
      `}</style>
      {lines.map((line, index) => <span key={index} className="kinely-reveal-line" style={{
        display: "block", animationDelay: `${Math.min(index * interval, 1750)}ms`,
      }}>{line}{index < lines.length - 1 && " "}</span>)}
    </span>
  );
}
