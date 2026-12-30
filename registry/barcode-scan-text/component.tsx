"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface BarcodeScanTextProps {
  text?: string;
  hue?: number;
  period?: number;
  className?: string;
  style?: CSSProperties;
}

export default function BarcodeScanText({
  text = "Collection 04", hue = 183, period = 4.5, className, style,
}: BarcodeScanTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const tint = Number.isFinite(hue) ? hue : 183;
  const duration = Number.isFinite(period) ? Math.max(2.4, Math.min(16, period)) : 4.5;
  return (
    <span ref={root} className={className} data-kinely-barcode={visible ? "active" : "paused"} style={{
      display: "inline-block", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      position: "relative", overflow: "hidden", isolation: "isolate", ...style,
    }}>
      <style>{`
        .kinely-barcode-pass { animation: kinely-barcode-sweep var(--kinely-barcode-period) ease-in-out infinite; }
        [data-kinely-barcode="paused"] .kinely-barcode-pass { animation-play-state: paused; }
        @keyframes kinely-barcode-sweep {
          0%, 16% { transform: translateX(-112%); }
          76%, 100% { transform: translateX(310%); }
        }
        @media (prefers-reduced-motion: reduce) { .kinely-barcode-pass { animation: none; opacity: .52; } }
        @media (forced-colors: active) { .kinely-barcode-pass { display: none; } }
      `}</style>
      <span aria-hidden="true" className="kinely-barcode-pass" style={{
        "--kinely-barcode-period": `${duration}s`, position: "absolute", inset: "12% auto 9% 0",
        width: "35%", zIndex: -1, pointerEvents: "none",
        background: `repeating-linear-gradient(90deg, hsl(${tint} 67% 48% / .26) 0 2px, transparent 2px 5px, hsl(${tint + 29} 67% 48% / .19) 5px 8px, transparent 8px 10px)`,
        maskImage: "linear-gradient(90deg, transparent, black 30% 74%, transparent)",
      } as CSSProperties} />
      {text}
    </span>
  );
}
