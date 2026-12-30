"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CalendarFlipCardProps {
  initialDate?: string;
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const day = 86_400_000;
const fallback = Date.UTC(2026, 3, 15);
const format = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" });

function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return fallback;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : fallback;
}

export default function CalendarFlipCard({
  initialDate = "2026-04-15", title = "Day planner", className, style,
}: CalendarFlipCardProps) {
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const time = Math.min(Date.UTC(9999, 11, 31), Math.max(-62167219200000, parseDate(initialDate) + offset * day));
  const date = new Date(time);
  return (
    <section ref={root} className={className} aria-label={title} style={{
      width: "100%", maxWidth: 310, boxSizing: "border-box", borderRadius: 14,
      border: "1px solid color-mix(in srgb, currentColor 25%, transparent)", overflow: "hidden", ...style,
    }}>
      <style>{`
        .kinely-calendar-sheet { transform-origin: top center; }
        .kinely-calendar-sheet[data-turn="yes"] { animation: kinely-calendar-turn 290ms ease-out both; }
        @keyframes kinely-calendar-turn { from { transform: perspective(260px) rotateX(-56deg); opacity: .55; } }
        @media (prefers-reduced-motion: reduce) { .kinely-calendar-sheet[data-turn="yes"] { animation: none; } }
      `}</style>
      <div style={{ padding: "8px 12px", background: "color-mix(in srgb, #c95068 22%, Canvas)",
        color: "CanvasText", fontWeight: 700, overflowWrap: "anywhere" }}>{title}</div>
      <div aria-live="polite" aria-atomic="true" style={{ minHeight: 100, display: "grid", placeItems: "center" }}>
        <time key={time} className="kinely-calendar-sheet" data-turn={visible && offset !== 0 ? "yes" : "no"}
          dateTime={date.toISOString().slice(0, 10)} style={{ display: "grid", justifyItems: "center", lineHeight: 1.1, gap: 3 }}>
          <span>{format.format(time)}</span>
          <strong style={{ fontSize: 38, fontVariantNumeric: "tabular-nums" }}>{date.getUTCDate()}</strong>
          <span>{weekday.format(time)}</span>
        </time>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 8 }}>
        {[-1, 1].map(direction => (
          <button key={direction} type="button" aria-label={direction < 0 ? "Previous day" : "Next day"}
            disabled={direction < 0 ? time <= -62167219200000 : time >= Date.UTC(9999, 11, 31)}
            onClick={() => setOffset(value => value + direction)} style={{
              minHeight: 36, borderRadius: 6, border: "1px solid currentColor", font: "inherit",
              background: "transparent", color: "inherit", cursor: "pointer",
            }}>{direction < 0 ? "←" : "→"}</button>
        ))}
      </div>
    </section>
  );
}
