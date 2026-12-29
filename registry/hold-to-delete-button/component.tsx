"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface HoldToDeleteButtonProps {
  label?: string;
  holdDuration?: number;
  disabled?: boolean;
  onDelete?: () => void;
  className?: string;
  style?: CSSProperties;
}

export default function HoldToDeleteButton({
  label = "Delete draft", holdDuration = 1100, disabled = false, onDelete, className, style,
}: HoldToDeleteButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const holding = useRef(false);
  const [state, setState] = useState<"idle" | "holding" | "armed" | "deleted">("idle");
  const message = useId();
  const duration = Number.isFinite(holdDuration) ? Math.max(500, Math.min(5000, holdDuration)) : 1100;

  const cancel = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    holding.current = false;
    setState(current => current === "holding" || current === "armed" ? "idle" : current);
  };
  const finish = () => {
    holding.current = false;
    timer.current = undefined;
    setState("deleted");
    onDelete?.();
  };
  const begin = () => {
    if (disabled || holding.current || state === "deleted") return;
    holding.current = true;
    setState("holding");
    timer.current = window.setTimeout(finish, duration);
  };

  useEffect(() => {
    const element = button.current;
    if (!element) return;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) cancel();
    });
    const onVisibility = () => { if (document.hidden) cancel(); };
    observer?.observe(element);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer.current);
      timer.current = undefined;
      holding.current = false;
      observer?.disconnect();
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  useEffect(() => { if (disabled) cancel(); }, [disabled]);

  const notices = {
    idle: "Hold the button or activate it twice to delete.",
    holding: "Keep holding. Release to cancel.",
    armed: "Activate again to delete. Escape cancels.",
    deleted: "Deleted.",
  };

  return (
    <div className={className} style={{ display: "grid", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <button ref={button} type="button" disabled={disabled} aria-disabled={state === "deleted" || undefined} aria-describedby={message}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || state === "deleted") return;
          event.currentTarget.setPointerCapture(event.pointerId);
          begin();
        }}
        onPointerMove={event => {
          if (!holding.current) return;
          const box = event.currentTarget.getBoundingClientRect();
          if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) cancel();
        }}
        onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel} onBlur={cancel}
        onKeyDown={event => {
          if (event.key === "Escape") cancel();
          if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
        }}
        onClick={event => {
          if (state === "deleted" || event.detail !== 0) return;
          if (state === "armed") finish();
          else setState("armed");
        }} style={{
          position: "relative", isolation: "isolate", overflow: "hidden", display: "grid", minWidth: 0,
          maxWidth: "100%", touchAction: "pan-y", userSelect: "none", color: "inherit", font: "inherit",
          overflowWrap: "anywhere", padding: "8px 10px", border: "1px solid currentColor",
          borderRadius: 9, background: "transparent", cursor: state === "deleted" || disabled ? "default" : "pointer",
        }}>
        <style>{`
          .kinely-hold-delete-progress { animation: kinely-hold-delete-grow linear both; transform-origin: left center; }
          .kinely-hold-delete-progress:dir(rtl) { transform-origin: right center; }
          @keyframes kinely-hold-delete-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
          @media (prefers-reduced-motion: reduce) { .kinely-hold-delete-progress { animation: none; } }
        `}</style>
        <span style={{ gridArea: "1 / 1", visibility: state === "armed" ? "hidden" : "visible" }}>{label}</span>
        <span style={{ gridArea: "1 / 1", visibility: state === "armed" ? "visible" : "hidden" }}>Confirm delete</span>
        {state === "holding" && <span aria-hidden="true" className="kinely-hold-delete-progress" style={{
          position: "absolute", zIndex: -1, inset: 0, pointerEvents: "none", animationDuration: `${duration}ms`,
          background: "color-mix(in srgb, #c66357 28%, transparent)",
        }} />}
      </button>
      <p id={message} role="status" style={{ margin: "4px 0 0", fontSize: ".78em", display: "grid", textAlign: "start" }}>
        {(Object.keys(notices) as (keyof typeof notices)[]).map(phase => <span key={phase} style={{
          gridArea: "1 / 1", visibility: state === phase ? "visible" : "hidden",
        }}>{notices[phase]}</span>)}
      </p>
    </div>
  );
}
