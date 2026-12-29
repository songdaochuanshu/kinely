"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

export interface SwipeConfirmButtonProps {
  label?: string;
  threshold?: number;
  disabled?: boolean;
  onConfirm?: () => void;
  className?: string;
  style?: CSSProperties;
}

export default function SwipeConfirmButton({
  label = "Confirm selection", threshold = 65, disabled = false, onConfirm, className, style,
}: SwipeConfirmButtonProps) {
  const gesture = useRef<{ pointer: number; start: number; length: number; direction: number } | null>(null);
  const suppressClick = useRef(false);
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<"idle" | "armed" | "confirmed">("idle");
  const limit = (Number.isFinite(threshold) ? Math.min(90, Math.max(35, threshold)) : 65) / 100;

  const distance = (event: PointerEvent<HTMLButtonElement>) => {
    const pointer = gesture.current;
    if (!pointer || pointer.pointer !== event.pointerId) return 0;
    return Math.max(0, Math.min(1, (event.clientX - pointer.start) * pointer.direction / pointer.length));
  };

  const resetGesture = () => {
    gesture.current = null;
    setProgress(0);
  };

  const confirm = () => {
    setState("confirmed");
    onConfirm?.();
  };

  return (
    <div className={className} style={{ display: "grid", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <button type="button" disabled={disabled} onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        suppressClick.current = false;
        const direction = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
        gesture.current = {
          pointer: event.pointerId, start: event.clientX,
          length: Math.max(1, event.currentTarget.clientWidth - 26), direction,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={event => {
        if (gesture.current?.pointer === event.pointerId) setProgress(distance(event));
      }} onPointerUp={event => {
        if (gesture.current?.pointer !== event.pointerId) return;
        const amount = distance(event);
        suppressClick.current = Math.abs(event.clientX - gesture.current.start) >= 8;
        resetGesture();
        if (amount >= limit) confirm();
      }} onPointerCancel={resetGesture} onLostPointerCapture={resetGesture}
        onKeyDown={event => {
          if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
          if (event.key === "Escape" && state === "armed") setState("idle");
        }} onClick={event => {
          if (event.detail !== 0 && suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          if (state === "armed") confirm();
          else setState("armed");
        }} style={{
          position: "relative", isolation: "isolate", display: "grid", minWidth: 0, maxWidth: "100%",
          overflowWrap: "anywhere", touchAction: "pan-y", userSelect: "none",
          color: "inherit", font: "inherit", cursor: disabled ? "default" : "pointer",
          padding: "8px 10px", background: "transparent", border: "1px solid currentColor", borderRadius: 10,
        }}>
        <span aria-hidden="true" style={{
          position: "absolute", zIndex: -1, insetBlock: 0, insetInlineStart: 0,
          borderRadius: "inherit", width: `${progress * 100}%`, pointerEvents: "none",
          background: "color-mix(in srgb, currentColor 15%, transparent)",
        }} />
        <span aria-hidden={state === "armed" || undefined} style={{
          gridArea: "1 / 1", visibility: state === "armed" ? "hidden" : "visible",
        }}>{label}</span>
        <span aria-hidden={state !== "armed" || undefined} style={{
          gridArea: "1 / 1", visibility: state === "armed" ? "visible" : "hidden",
        }}>Confirm now</span>
      </button>
      <p role="status" style={{ display: "grid", margin: "4px 0 0", fontSize: ".8em", textAlign: "start" }}>
        {(["idle", "armed", "confirmed"] as const).map((phase, index) => <span key={phase} aria-hidden={state !== phase || undefined}
          style={{ gridArea: "1 / 1", visibility: state === phase ? "visible" : "hidden" }}>
          {["Swipe forward or activate twice.", "Activate again to confirm. Escape cancels.", "Confirmed."][index]}
        </span>)}
      </p>
    </div>
  );
}
