"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface StaggeredLinesTextProps {
  text?: string;
  stagger?: number;
  className?: string;
  style?: CSSProperties;
}

export default function StaggeredLinesText({
  text = "From first sketch | to working prototype", stagger = 105, className, style,
}: StaggeredLinesTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [motion, setMotion] = useState<"still" | "paused" | "running">("still");

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    setMotion("paused");
    const observer = new IntersectionObserver(([entry]) => {
      setMotion(entry.isIntersecting ? "running" : "paused");
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const delay = Number.isFinite(stagger) ? Math.max(0, Math.min(250, stagger)) : 105;
  const lines = text.split(/[|\r\n]+/u).map(line => line.trim()).filter(Boolean);

  return (
    <span ref={root} className={className} data-kinely-lines={motion} style={{
      display: "inline-block", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        [data-kinely-lines] .kinely-stagger-line {
          animation: kinely-stagger-rise 550ms cubic-bezier(.16,.7,.25,1) both;
        }
        [data-kinely-lines="paused"] .kinely-stagger-line { animation-play-state: paused; }
        [data-kinely-lines="still"] .kinely-stagger-line { animation: none; }
        @keyframes kinely-stagger-rise { from { opacity: .32; transform: translateY(.42em); } }
        @media (prefers-reduced-motion: reduce) { [data-kinely-lines] .kinely-stagger-line { animation: none; } }
      `}</style>
      {lines.map((line, index) => <span key={index} className="kinely-stagger-line" style={{
        display: "block", animationDelay: `${Math.min(1250, delay * index)}ms`,
      }}>{line}{index < lines.length - 1 && " "}</span>)}
    </span>
  );
}
