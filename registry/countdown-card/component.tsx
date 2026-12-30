"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CountdownCardProps {
  title?: string;
  seconds?: number;
  className?: string;
  style?: CSSProperties;
}

const button: CSSProperties = {
  color: "inherit", font: "inherit", fontSize: ".8em", borderRadius: 7, background: "transparent",
  border: "1px solid currentColor", padding: "4px 7px", cursor: "pointer",
};

export default function CountdownCard({ title = "Review timer", seconds = 18, className, style }: CountdownCardProps) {
  const root = useRef<HTMLElement>(null);
  const duration = Number.isFinite(seconds) ? Math.max(0, Math.min(3599, Math.round(seconds))) * 1000 : 18000;
  const [remaining, setRemaining] = useState(duration);
  const [requested, setRequested] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const finished = remaining <= 0;
  const display = Math.ceil(remaining / 1000);

  useEffect(() => {
    setRequested(false);
    setRemaining(duration);
  }, [duration]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (observer) observer.observe(element);
    else setVisible(true);
    const update = () => setForeground(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!requested || !visible || !foreground || finished) return;
    let previous = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const elapsed = now - previous;
      previous = now;
      setRemaining(value => Math.max(0, value - elapsed));
    }, 125);
    return () => window.clearInterval(id);
  }, [requested, visible, foreground, finished, duration]);

  return (
    <article ref={root} className={className} data-kinely-countdown={requested && visible && foreground && !finished ? "running" : "idle"} style={{
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", padding: 11, borderRadius: 12,
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)", ...style,
    }}>
      <h3 style={{ margin: 0, fontSize: "1em" }}>{title}</h3>
      <p role="timer" aria-label={`${display} seconds remaining`} style={{
        margin: "4px 0", fontSize: "1.55em", fontWeight: 700, fontVariantNumeric: "tabular-nums",
      }}>
        {String(Math.floor(display / 60)).padStart(2, "0")}:{String(display % 60).padStart(2, "0")}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        <button type="button" aria-pressed={requested && !finished} aria-disabled={finished || undefined}
          onClick={() => { if (!finished) setRequested(value => !value); }} style={button}>Run countdown</button>
        <button type="button" onClick={() => { setRequested(false); setRemaining(duration); }} style={button}>Reset</button>
      </div>
      <p role="status" style={{ margin: "4px 0 0", minHeight: "1.45em", fontSize: ".79em" }}>
        {finished ? "Time is up." : ""}
      </p>
    </article>
  );
}
