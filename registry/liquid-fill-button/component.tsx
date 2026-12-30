"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface LiquidFillButtonProps {
  label?: string;
  hue?: number;
  onChange?: (filled: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export default function LiquidFillButton({
  label = "Fill reservoir", hue = 191, onChange, className, style,
}: LiquidFillButtonProps) {
  const root = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const color = Number.isFinite(hue) ? hue : 191;

  return (
    <button ref={root} className={className} aria-pressed={filled} type="button" onClick={() => {
      setFilled(!filled);
      onChange?.(!filled);
    }} style={{
      position: "relative", isolation: "isolate", overflow: "hidden", maxWidth: "100%", minWidth: 0,
      minHeight: 42, padding: "8px 18px", borderRadius: 10, border: "1px solid currentColor",
      background: "transparent", color: "inherit", font: "inherit", fontWeight: 680,
      cursor: "pointer", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        .kinely-liquid-level[data-visible="yes"] { transition: transform 360ms ease-out; }
        @media (prefers-reduced-motion: reduce) { .kinely-liquid-level[data-visible="yes"] { transition: none; } }
      `}</style>
      <svg aria-hidden="true" className="kinely-liquid-level" data-visible={visible ? "yes" : "no"} width="100%"
        height="100%" viewBox="0 0 160 44" preserveAspectRatio="none" style={{
          position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none",
          transform: filled ? "translateY(0)" : "translateY(79%)",
        }}>
        <path d="M0 6Q18 1 35 6T71 6T107 6T143 6T179 6V44H0Z" fill={`hsl(${color} 82% 48% / .35)`} />
        <path d="M0 10Q22 5 44 10T88 10T132 10T176 10V44H0Z" fill={`hsl(${color + 27} 78% 48% / .17)`} />
      </svg>
      {label}
    </button>
  );
}
