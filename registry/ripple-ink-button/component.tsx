"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

export interface RippleInkButtonProps {
  label?: string;
  hue?: number;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  style?: CSSProperties;
}

interface InkSpot {
  id: number;
  x: number;
  y: number;
  size: number;
}

export default function RippleInkButton({ label = "Place stamp", hue = 209, onClick, className, style }: RippleInkButtonProps) {
  const element = useRef<HTMLButtonElement>(null);
  const sequence = useRef(0);
  const [ink, setInk] = useState<InkSpot | null>(null);

  useEffect(() => {
    const button = element.current;
    if (!button) return;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setInk(null);
    });
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const clear = () => { if (preference.matches || document.hidden) setInk(null); };
    observer?.observe(button);
    preference.addEventListener("change", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, []);

  const color = Number.isFinite(hue) ? hue : 209;

  return (
    <button ref={element} type="button" className={className} data-kinely-ripple-ink="" onClick={event => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.detail ? event.clientX - box.left : box.width / 2;
        const y = event.detail ? event.clientY - box.top : box.height / 2;
        const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
        setInk({ id: ++sequence.current, x, y, size: Math.ceil(radius * 2.3) });
      }
      onClick?.(event);
    }} style={{
      position: "relative", isolation: "isolate", overflow: "hidden", color: "inherit", font: "inherit",
      maxWidth: "100%", overflowWrap: "anywhere", cursor: "pointer", padding: "7px 11px",
      borderRadius: 9, border: "1px solid currentColor", ...style,
    }}>
      <style>{`
        [data-kinely-ripple-ink] { background: transparent; }
        [data-kinely-ripple-ink]:active { background: color-mix(in srgb, CanvasText 12%, transparent); }
        .kinely-ripple-ink-stain { animation: kinely-ink-bloom 530ms cubic-bezier(.2,.55,.38,1) both; }
        @keyframes kinely-ink-bloom {
          from { opacity: .88; transform: translate(-50%,-50%) rotate(-13deg) scale(.08,.05); }
          43% { opacity: .69; }
          to { opacity: 0; transform: translate(-50%,-50%) rotate(8deg) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-ripple-ink-stain { display: none; } }
      `}</style>
      {ink && <span key={ink.id} aria-hidden="true" className="kinely-ripple-ink-stain"
        onAnimationEnd={() => setInk(current => current?.id === ink.id ? null : current)} style={{
          position: "absolute", left: ink.x, top: ink.y, width: ink.size, height: ink.size,
          zIndex: -1, pointerEvents: "none", borderRadius: "41% 55% 43% 57%",
          background: `radial-gradient(ellipse at 42% 46%, hsl(${color} 67% 48% / .49), transparent 65%), radial-gradient(ellipse at 54% 58%, hsl(${color + 38} 70% 53% / .39), transparent 70%)`,
        }} />}
      {label}
    </button>
  );
}
