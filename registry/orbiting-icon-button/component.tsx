"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface OrbitingIconButtonProps {
  label?: string;
  period?: number;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

export default function OrbitingIconButton({
  label = "Launch probe", period = 2.8, onClick, className, style,
}: OrbitingIconButtonProps) {
  const root = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const seconds = Number.isFinite(period) ? Math.max(.7, Math.min(10, period)) : 2.8;

  return (
    <button ref={root} type="button" className={className} onClick={onClick}
      data-kinely-orbit-control={visible ? "active" : "paused"} style={{
        display: "inline-flex", alignItems: "center", gap: 10, maxWidth: "100%", minHeight: 44, padding: "5px 13px",
        border: "1px solid currentColor", borderRadius: 10, background: "transparent", color: "inherit",
        font: "inherit", textAlign: "start", cursor: "pointer", ...style,
      }}>
      <style>{`
        .kinely-orbit-satellite { animation: kinely-orbit-path linear infinite paused; }
        [data-kinely-orbit-control="active"]:is(:hover,:focus-visible) .kinely-orbit-satellite { animation-play-state: running; }
        @keyframes kinely-orbit-path { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .kinely-orbit-satellite { animation: none; } }
      `}</style>
      <svg aria-hidden="true" width="30" height="30" viewBox="-15 -15 30 30" style={{ flex: "0 0 30px" }}>
        <circle r="10" fill="none" stroke="currentColor" opacity=".5" strokeDasharray="1.8 2.4" />
        <path d="M0 -4L4 0L0 4L-4 0Z" fill="currentColor" />
        <g className="kinely-orbit-satellite" style={{ animationDuration: `${seconds}s` }}>
          <circle cx="6" cy="-8" r="2.75" fill="currentColor" />
        </g>
      </svg>
      <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{label}</span>
    </button>
  );
}
