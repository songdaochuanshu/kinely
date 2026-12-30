"use client";

import { useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";

export interface ScratchRevealCardProps {
  title?: string;
  message?: string;
  className?: string;
  style?: CSSProperties;
}

const columns = 14;
const rows = 7;
const tileCount = columns * rows;

export default function ScratchRevealCard({
  title = "Field note", message = "Meet at the west gate at dusk.", className, style,
}: ScratchRevealCardProps) {
  const region = useId();
  const pointer = useRef<number | null>(null);
  const [erased, setErased] = useState<ReadonlySet<number>>(() => new Set());
  const revealed = erased.size >= tileCount * .52;

  function scratch(event: PointerEvent<HTMLDivElement>) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;
    const column = Math.floor((event.clientX - left) / width * columns);
    const row = Math.floor((event.clientY - top) / height * rows);
    if (column < 0 || column >= columns || row < 0 || row >= rows) return;
    setErased(previous => {
      if (previous.size >= tileCount * .52) return previous;
      const next = new Set(previous);
      for (let y = Math.max(0, row - 1); y <= Math.min(rows - 1, row + 1); y++) {
        for (let x = Math.max(0, column - 1); x <= Math.min(columns - 1, column + 1); x++) {
          next.add(y * columns + x);
        }
      }
      return next.size === previous.size ? previous : next;
    });
  }

  return (
    <article className={className} style={{
      width: "100%", maxWidth: 400, boxSizing: "border-box", padding: 14, borderRadius: 14,
      border: "1px solid color-mix(in srgb, currentColor 22%, transparent)", overflowWrap: "anywhere", ...style,
    }}>
      <header style={{ fontWeight: 720, marginBottom: 8 }}>{title}</header>
      <div id={region} style={{ position: "relative", display: "grid", alignItems: "center", minHeight: 104,
        background: "color-mix(in srgb, #2f9788 18%, Canvas)", color: "CanvasText", borderRadius: 9, overflow: "hidden" }}>
        <p aria-hidden={!revealed} style={{ margin: 0, padding: 14 }}>{message}</p>
        {!revealed && <div aria-hidden="true" onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          pointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          scratch(event);
        }} onPointerMove={event => { if (pointer.current === event.pointerId) scratch(event); }}
          onLostPointerCapture={() => { pointer.current = null; }}
          style={{ position: "absolute", inset: 0, touchAction: "none", cursor: "crosshair", userSelect: "none" }}>
          <svg width="100%" height="100%" viewBox="0 0 140 70" preserveAspectRatio="none">
            {Array.from({ length: tileCount }, (_, index) => erased.has(index) ? null : (
              <rect key={index} x={index % columns * 10} y={Math.floor(index / columns) * 10} width="10.1" height="10.1"
                fill={(index + Math.floor(index / columns)) % 2 ? "#324b52" : "#283e48"} />
            ))}
          </svg>
          {erased.size === 0 && <span style={{
            position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#edf9f7",
            pointerEvents: "none", fontWeight: 650,
          }}>Scratch to uncover</span>}
        </div>}
      </div>
      <button type="button" aria-controls={region} aria-expanded={revealed} onClick={() => {
        pointer.current = null;
        setErased(revealed ? new Set() : new Set(Array.from({ length: tileCount }, (_, index) => index)));
      }} style={{
        marginTop: 10, minWidth: "10em", minHeight: 36, maxWidth: "100%", padding: "4px 10px",
        font: "inherit", background: "transparent", color: "inherit", cursor: "pointer",
        border: "1px solid currentColor", borderRadius: 8,
      }}>{revealed ? "Cover message" : "Reveal message"}</button>
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
        {revealed ? message : ""}
      </span>
    </article>
  );
}
