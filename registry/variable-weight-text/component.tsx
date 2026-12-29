"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface VariableWeightTextProps {
  text?: string;
  baseWeight?: number;
  peakWeight?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
}

function weight(value: number, fallback: number) {
  return Number.isFinite(value) ? Math.min(950, Math.max(100, value)) : fallback;
}

export default function VariableWeightText({
  text = "Weight in motion", baseWeight = 360, peakWeight = 860, fontFamily, className, style,
}: VariableWeightTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const low = weight(baseWeight, 360);
  const high = Math.max(low, weight(peakWeight, 860));

  return (
    <span ref={root} className={className} data-kinely-weight={visible ? "active" : "paused"} style={{
      display: "inline-block", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      "--kinely-weight-low": low, "--kinely-weight-high": high, ...style,
      fontFamily: fontFamily || style?.fontFamily || "Bahnschrift, 'Segoe UI Variable', system-ui, sans-serif",
      fontWeight: low,
    } as CSSProperties}>
      <style>{`
        .kinely-variable-word { animation: kinely-variable-weight 4.8s ease-in-out infinite; }
        [data-kinely-weight="paused"] .kinely-variable-word { animation-play-state: paused; }
        @keyframes kinely-variable-weight {
          0%, 100% { font-weight: var(--kinely-weight-low); }
          49% { font-weight: var(--kinely-weight-high); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-variable-word { animation: none; } }
      `}</style>
      {text.match(/\s+|\S+/gu)?.map((part, index) => /^\s/u.test(part) ? part : (
        <span key={index} style={{
          display: "inline-grid", gridTemplateColumns: "minmax(0, 1fr)", verticalAlign: "baseline", maxWidth: "100%",
        }}>
          <span aria-hidden="true" style={{ gridArea: "1 / 1", visibility: "hidden", fontWeight: high, minWidth: 0 }}>{part}</span>
          <span className={low < high ? "kinely-variable-word" : undefined} style={{
            gridArea: "1 / 1", minWidth: 0, animationDelay: `${Math.max(-2.9, -index * .32)}s`,
          }}>{part}</span>
        </span>
      ))}
    </span>
  );
}
