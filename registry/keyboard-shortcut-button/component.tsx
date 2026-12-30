"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface KeyboardShortcutButtonProps {
  label?: string;
  shortcut?: string;
  global?: boolean;
  onActivate?: () => void;
  className?: string;
  style?: CSSProperties;
}

const modifiers = ["alt", "ctrl", "meta", "shift"];
const aliases: Readonly<Record<string, string>> = { control: "ctrl", esc: "escape", spacebar: "space", " ": "space" };

function normalize(key: string) {
  const lower = key.toLowerCase();
  return aliases[lower] ?? lower;
}
const editable = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

export default function KeyboardShortcutButton({
  label = "Open tools", shortcut = "Alt+Shift+K", global = false, onActivate, className, style,
}: KeyboardShortcutButtonProps) {
  const control = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [uses, setUses] = useState(0);
  const keys = shortcut.split("+").map(key => key.trim()).filter(Boolean);
  const normalized = keys.map(normalize);
  const key = normalized.find(part => !modifiers.includes(part));
  const valid = key !== undefined && normalized.filter(part => !modifiers.includes(part)).length === 1
    && new Set(normalized).size === normalized.length;

  const handle = (event: KeyboardEvent) => {
    if (!valid || event.defaultPrevented || event.isComposing) return;
    if (event.altKey !== normalized.includes("alt") || event.ctrlKey !== normalized.includes("ctrl")
      || event.metaKey !== normalized.includes("meta") || event.shiftKey !== normalized.includes("shift")) return;
    const pressed = normalize(event.key);
    const physical = /^Key[A-Z]$/.test(event.code) ? event.code.slice(-1).toLowerCase() : "";
    if (pressed !== key && physical !== key) return;
    event.preventDefault();
    if (!event.repeat) control.current?.click();
  };

  useEffect(() => {
    const element = control.current;
    if (!element || !global || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [global]);

  useEffect(() => {
    if (!global || !visible || !["alt", "ctrl", "meta"].some(modifier => normalized.includes(modifier))) return;
    const onKey = (event: KeyboardEvent) => {
      if (document.hidden || event.target instanceof Element && event.target.closest(editable)) return;
      handle(event);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [global, visible, shortcut]);

  return (
    <div className={className} style={{ display: "inline-grid", minWidth: 0, maxWidth: "100%", ...style }}>
      <button ref={control} type="button" aria-keyshortcuts={valid ? normalized.map((part, index) => {
        if (part === "ctrl") return "Control";
        if (part === "escape") return "Escape";
        if (part === "space") return "Space";
        if (modifiers.includes(part)) return part[0].toUpperCase() + part.slice(1);
        return keys[index];
      }).join("+") : undefined} onKeyDown={event => handle(event.nativeEvent)} onClick={() => {
        setUses(value => value + 1);
        onActivate?.();
      }} style={{
        color: "inherit", font: "inherit", display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: 6,
        minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", padding: "6px 8px", cursor: "pointer",
        borderRadius: 8, border: "1px solid currentColor", background: "transparent",
      }}>
        {label}
        {valid && <span aria-hidden="true" style={{ display: "inline-flex", flexWrap: "wrap", gap: 3 }}>
          {keys.map((part, index) => <kbd key={index} style={{
            fontSize: ".78em", padding: "1px 4px", borderRadius: 4,
            background: "color-mix(in srgb, currentColor 11%, transparent)",
          }}>{part}</kbd>)}
        </span>}
      </button>
      <span role="status" style={{ minHeight: "1.45em", fontSize: ".79em", marginTop: 3 }}>
        {uses ? `Activated ${uses} ${uses === 1 ? "time" : "times"}.` : ""}
      </span>
    </div>
  );
}
