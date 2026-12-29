"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface ConfettiBurstButtonProps {
  label?: string;
  pieces?: number;
  onBurst?: () => void;
  className?: string;
  style?: CSSProperties;
}

const colors = ["#c95f8e", "#589c83", "#b78836", "#6c84cb"];

export default function ConfettiBurstButton({
  label = "Celebrate", pieces = 18, onBurst, className, style,
}: ConfettiBurstButtonProps) {
  const root = useRef<HTMLButtonElement>(null);
  const serial = useRef(0);
  const [burst, setBurst] = useState(0);
  const [activations, setActivations] = useState(0);
  const count = Number.isFinite(pieces) ? Math.max(4, Math.min(28, Math.round(pieces))) : 18;

  useEffect(() => {
    const button = root.current;
    if (!button || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setBurst(0);
    });
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const clear = () => { if (preference.matches || document.hidden) setBurst(0); };
    observer.observe(button);
    preference.addEventListener("change", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, []);

  return (
    <span style={{ display: "inline-grid", maxWidth: "100%", minWidth: 0 }}>
      <button ref={root} type="button" className={className} onClick={() => {
        setActivations(value => value + 1);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setBurst(++serial.current);
        onBurst?.();
      }} style={{
        position: "relative", isolation: "isolate", color: "inherit", background: "transparent",
        border: "1px solid currentColor", borderRadius: 9, font: "inherit", cursor: "pointer",
        maxWidth: "100%", overflowWrap: "anywhere", padding: "7px 10px", ...style,
      }}>
        <style>{`
          .kinely-confetti-piece { animation: kinely-confetti-fly 610ms cubic-bezier(.18,.68,.37,1) both; }
          @keyframes kinely-confetti-fly {
            0% { opacity: 0; transform: translate(0,0) scale(.5); }
            14% { opacity: 1; }
            100% { opacity: 0; transform: translate(var(--kinely-confetti-x), var(--kinely-confetti-y)) rotate(155deg); }
          }
          @media (prefers-reduced-motion: reduce) { .kinely-confetti-piece { display: none; } }
        `}</style>
        {label} <span aria-hidden="true" style={{ visibility: activations ? "visible" : "hidden" }}>✓</span>
        {burst > 0 && <span key={burst} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "clip", overflowClipMargin: 23 }}>
          {Array.from({ length: count }, (_, index) => {
            const angle = index * Math.PI * 2 / count;
            const radius = 34 + (index % 4) * 8;
            return <span key={index} className="kinely-confetti-piece" onAnimationEnd={index === count - 1 ? () => setBurst(active => active === burst ? 0 : active) : undefined}
              style={{
                position: "absolute", insetInlineStart: "50%", top: "50%", width: 5, height: index % 2 ? 8 : 5,
                background: colors[index % colors.length], borderRadius: index % 2 ? 1 : 3,
                "--kinely-confetti-x": `${Math.cos(angle) * radius}px`, "--kinely-confetti-y": `${Math.sin(angle) * radius}px`,
              } as CSSProperties} />;
          })}
        </span>}
      </button>
      <span role="status" style={{
        position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap",
      }}>{activations ? `Celebrated ${activations} ${activations === 1 ? "time" : "times"}.` : ""}</span>
    </span>
  );
}
