"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface ToastTriggerButtonProps {
  label?: string;
  message?: string;
  duration?: number;
  className?: string;
  style?: CSSProperties;
}

const button: CSSProperties = {
  color: "inherit", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", cursor: "pointer",
  font: "inherit", padding: "5px 7px", borderRadius: 7, background: "transparent",
  border: "1px solid color-mix(in srgb, currentColor 36%, transparent)",
};

export default function ToastTriggerButton({
  label = "Show notification", message = "Draft saved", duration = 0, className, style,
}: ToastTriggerButtonProps) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const sequence = useRef(0);
  const [toast, setToast] = useState(0);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [foreground, setForeground] = useState(true);
  const timeout = Number.isFinite(duration) && duration > 0 ? Math.min(30000, Math.max(2000, duration)) : 0;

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
    if (!toast || !visible || !foreground || busy || hovered || !timeout) return;
    const id = window.setTimeout(() => setToast(0), timeout);
    return () => window.clearTimeout(id);
  }, [toast, visible, foreground, busy, hovered, timeout]);

  return (
    <div ref={root} className={className} onFocus={() => setBusy(true)} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setBusy(false);
    }} onPointerEnter={event => { if (event.pointerType !== "touch") setHovered(true); }} onPointerLeave={() => setHovered(false)}
      style={{ display: "grid", justifyItems: "start", gap: 6, minWidth: 0, maxWidth: "min(100%, 20rem)", ...style }}>
      <button ref={trigger} type="button" style={button} onClick={() => setToast(++sequence.current)}>{label}</button>
      <div aria-hidden={!toast || undefined} style={{
        visibility: toast ? "visible" : "hidden", display: "flex", alignItems: "center", gap: 5, width: "100%", minWidth: 0,
        padding: 6, borderRadius: 8, border: "1px solid color-mix(in srgb, currentColor 31%, transparent)",
        color: "CanvasText", background: "color-mix(in srgb, Canvas 88%, #5f9b87)",
      }}>
        <span aria-hidden="true" style={{ fontWeight: 800 }}>✓</span>
        <span style={{ minWidth: 0, flex: 1, overflowWrap: "anywhere", fontSize: ".84em" }}>{message}</span>
        <button type="button" aria-label="Dismiss notification" tabIndex={toast ? 0 : -1}
          style={{ ...button, lineHeight: 1 }} onClick={() => { trigger.current?.focus(); setToast(0); }}>×</button>
      </div>
      <span role="status" style={{
        position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap",
      }}>{toast > 0 && <span key={toast}>{message}</span>}</span>
    </div>
  );
}
