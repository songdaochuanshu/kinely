"use client";

import { useId, useRef, useState, type CSSProperties } from "react";

export interface SpeedDialAction {
  id: string;
  label: string;
  onSelect?: () => void;
}

export interface SpeedDialProps {
  label?: string;
  actions?: readonly SpeedDialAction[];
  onSelect?: (id: string) => void;
  className?: string;
  style?: CSSProperties;
}

const sample = [
  { id: "note", label: "New note" },
  { id: "folder", label: "New folder" },
  { id: "link", label: "Copy link" },
] as const;

const button: CSSProperties = {
  font: "inherit", color: "inherit", background: "transparent", cursor: "pointer",
  padding: "6px 10px", border: "1px solid currentColor", borderRadius: 8,
  maxWidth: "100%", overflowWrap: "anywhere",
};

export default function SpeedDial({ label = "Quick actions", actions = sample, onSelect, className, style }: SpeedDialProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useId();
  const expanded = open && actions.length > 0;

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div className={className} style={{ minWidth: 0, maxWidth: "100%", ...style }} onKeyDown={(event) => {
      if (event.key !== "Escape" || !expanded) return;
      event.stopPropagation();
      close();
    }}>
      <button ref={trigger} type="button" aria-expanded={expanded} aria-controls={list}
        disabled={!actions.length} onClick={() => setOpen(!open)} style={button}>
        <span aria-hidden="true">{expanded ? "− " : "+ "}</span>{label}
      </button>
      <div style={{ display: "grid", marginTop: 8 }}>
        <ul id={list} aria-hidden={!expanded || undefined} style={{
          gridArea: "1 / 1", visibility: expanded ? "visible" : "hidden",
          display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 6, padding: 0, margin: 0, listStyle: "none",
        }}>
          {actions.map((action) => (
            <li key={action.id} style={{ minWidth: 0 }}>
              <button type="button" style={button} tabIndex={expanded ? 0 : -1} onClick={() => {
                action.onSelect?.();
                onSelect?.(action.id);
                setSelected(action.label);
                close();
              }}>{action.label}</button>
            </li>
          ))}
        </ul>
      </div>
      <p role="status" style={{ margin: "4px 0 0", minHeight: "1.4em", fontSize: ".8em", overflowWrap: "anywhere" }}>
        {selected && `Selected: ${selected}`}
      </p>
    </div>
  );
}
