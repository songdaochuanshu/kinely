"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface TickerFlipTextProps {
  words?: string;
  interval?: number;
  className?: string;
  style?: CSSProperties;
}

const control: CSSProperties = {
  font: "inherit", fontSize: "max(.78rem, .46em)", color: "inherit", cursor: "pointer", padding: "4px 7px",
  borderRadius: 6, background: "transparent", border: "1px solid currentColor",
};

export default function TickerFlipText({
  words = "Sketch | Prototype | Refine", interval = 2400, className, style,
}: TickerFlipTextProps) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);
  const values = words.split("|").map(word => word.trim()).filter(Boolean).slice(0, 16);
  const count = values.length;
  const period = Number.isFinite(interval) ? Math.min(15000, Math.max(900, interval)) : 2400;
  const index = count ? step % count : 0;

  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!document.hidden && !preference.matches);
    observer.observe(element);
    update();
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!visible || !enabled || paused || count < 2) return;
    const timer = window.setInterval(() => setStep(value => (value + 1) % count), period);
    return () => window.clearInterval(timer);
  }, [visible, enabled, paused, count, period]);

  return (
    <div ref={root} className={className} data-kinely-ticker-flip="" data-running={visible && enabled && !paused} style={{
      display: "grid", justifyItems: "center", gap: ".27em", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        .kinely-ticker-flip-word { animation: kinely-ticker-flip-in 370ms ease-out both; transform-origin: center bottom; }
        [data-kinely-ticker-flip][data-running="false"] .kinely-ticker-flip-word { animation: none; }
        @keyframes kinely-ticker-flip-in { from { opacity: .4; transform: perspective(320px) rotateX(-33deg) translateY(.16em); } }
        @media (prefers-reduced-motion: reduce) { .kinely-ticker-flip-word { animation: none; } }
      `}</style>
      <div data-ticker-index={index} style={{ display: "grid", minWidth: 0, maxWidth: "100%" }}>
        {values.map((value, slot) => <span key={slot} className={slot === index && step > 0 ? "kinely-ticker-flip-word" : undefined}
          aria-hidden={slot !== index || undefined} style={{
            gridArea: "1 / 1", minWidth: 0, visibility: slot === index ? "visible" : "hidden",
          }}>{value}</span>)}
      </div>
      {count > 1 && <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 5 }}>
        <button type="button" style={control} onClick={() => {
          setPaused(true);
          setStep(value => (value + 1) % count);
        }}>Next word</button>
        <button type="button" style={control} disabled={!enabled} aria-pressed={paused} onClick={() => setPaused(value => !value)}>
          Pause ticker
        </button>
      </div>}
    </div>
  );
}
