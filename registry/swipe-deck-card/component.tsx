"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

export interface SwipeDeckItem {
  title: string;
  detail: string;
  color?: string;
}

export interface SwipeDeckCardProps {
  title?: string;
  cards?: readonly SwipeDeckItem[];
  initialIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly SwipeDeckItem[] = [
  { title: "Paper study", detail: "Three graphite sketches", color: "#568e81" },
  { title: "Color study", detail: "Seven translucent swatches", color: "#a37290" },
  { title: "Type study", detail: "Two narrow display faces", color: "#928453" },
];
const button: CSSProperties = {
  font: "inherit", fontSize: ".82em", color: "inherit", border: "1px solid currentColor", borderRadius: 7,
  padding: "4px 7px", background: "transparent", cursor: "pointer",
};

export default function SwipeDeckCard({
  title = "Studio studies", cards = sample, initialIndex = 0, className, style,
}: SwipeDeckCardProps) {
  const [active, setActive] = useState(Number.isFinite(initialIndex) ? Math.max(0, Math.round(initialIndex)) : 0);
  const [drag, setDrag] = useState(0);
  const gesture = useRef<{ pointer: number; start: number } | null>(null);
  const current = Math.min(active, Math.max(0, cards.length - 1));

  const move = (shift: -1 | 1) => setActive(Math.max(0, Math.min(cards.length - 1, current + shift)));
  const begin = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || cards.length < 2) return;
    gesture.current = { pointer: event.pointerId, start: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const cancel = () => {
    gesture.current = null;
    setDrag(0);
  };

  return (
    <section className={className} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <style>{`
        @media (prefers-reduced-motion: reduce) { .kinely-swipe-deck-face { transform: none !important; } }
      `}</style>
      <h3 style={{ fontSize: "1em", margin: "0 0 6px" }}>{title}</h3>
      {cards.length ? <>
        <div style={{ position: "relative", isolation: "isolate", paddingBottom: 8, paddingInline: 4 }}>
          <span aria-hidden="true" style={{
            position: "absolute", inset: "7px 8px 0", zIndex: -1, borderRadius: 11,
            background: "color-mix(in srgb, Canvas 87%, CanvasText)", border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
          }} />
          <div onPointerDown={begin} onPointerCancel={cancel} onLostPointerCapture={cancel}
            onPointerMove={event => {
              if (gesture.current?.pointer !== event.pointerId) return;
              setDrag(Math.max(-18, Math.min(18, (event.clientX - gesture.current.start) * .28)));
            }} onPointerUp={event => {
              if (gesture.current?.pointer !== event.pointerId) return;
              const distance = event.clientX - gesture.current.start;
              const direction = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
              if (Math.abs(distance) >= 42) move(distance * direction < 0 ? 1 : -1);
              cancel();
            }} style={{
              display: "grid", minWidth: 0, touchAction: "pan-y", userSelect: cards.length > 1 ? "none" : undefined,
              cursor: cards.length > 1 ? "grab" : undefined,
            }}>
            {cards.map(({ title: label, detail, color = "#568e81" }, index) => <article key={index}
              className="kinely-swipe-deck-face" aria-hidden={index !== current || undefined} style={{
                gridArea: "1 / 1", visibility: index === current ? "visible" : "hidden",
                transform: index === current ? `translateX(${drag}px)` : undefined, minWidth: 0,
                borderRadius: 11, padding: 9, border: "1px solid color-mix(in srgb, currentColor 25%, transparent)",
                background: "Canvas", color: "CanvasText",
              }}>
              <div aria-hidden="true" style={{ height: 39, background: color, borderRadius: 7, opacity: .83, marginBottom: 5 }} />
              <strong>{label}</strong><p style={{ fontSize: ".82em", margin: 0 }}>{detail}</p>
            </article>)}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 5, marginTop: 6 }}>
          <button type="button" aria-disabled={current === 0} onClick={() => move(-1)}
            style={{ ...button, opacity: current === 0 ? .5 : 1 }}>Previous card</button>
          <span role="status" aria-label={`Card ${current + 1} of ${cards.length}: ${cards[current].title}`}
            style={{ fontSize: ".82em", fontVariantNumeric: "tabular-nums" }}>{current + 1} / {cards.length}</span>
          <button type="button" aria-disabled={current >= cards.length - 1} onClick={() => move(1)}
            style={{ ...button, opacity: current >= cards.length - 1 ? .5 : 1 }}>Next card</button>
        </div>
      </> : <p style={{ margin: 0 }}>No cards in this deck.</p>}
    </section>
  );
}
