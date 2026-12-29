"use client";

import { useId, useRef, useState, type CSSProperties } from "react";

export interface SplitAction {
  id: string;
  label: string;
  onSelect?: () => void;
}
export interface SplitActionButtonProps {
  label?: string;
  alternativesLabel?: string;
  actions?: readonly SplitAction[];
  onPrimary?: () => void;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly SplitAction[] = [
  { id: "text", label: "Save as text" }, { id: "archive", label: "Save as archive" },
];
const button: CSSProperties = {
  color: "inherit", font: "inherit", cursor: "pointer", background: "transparent", borderRadius: 7,
  border: "1px solid color-mix(in srgb, currentColor 42%, transparent)", padding: "5px 7px",
  minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
};

export default function SplitActionButton({
  label = "Save draft", alternativesLabel = "Other save options", actions = sample, onPrimary, className, style,
}: SplitActionButtonProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const expanded = open && actions.length > 0;

  const choose = (name: string, action?: () => void) => {
    try {
      action?.();
      setStatus(`Selected: ${name}`);
    } catch {
      setStatus(`Action failed: ${name}`);
    }
  };

  return (
    <div className={className} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={event => {
      if (event.key === "Escape" && expanded) {
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    }} style={{ display: "grid", minWidth: 0, maxWidth: "100%", gap: 4, ...style }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: 3, justifyContent: "center" }}>
        <button type="button" onClick={() => { setOpen(false); choose(label, onPrimary); }} style={button}>{label}</button>
        <button ref={trigger} type="button" disabled={!actions.length} aria-label={alternativesLabel}
          aria-expanded={expanded} aria-controls={id} onClick={() => setOpen(!open)} style={button}>
          <span aria-hidden="true">{expanded ? "▴" : "▾"}</span>
        </button>
      </div>
      <ul id={id} aria-hidden={!expanded || undefined} style={{
        display: "flex", flexWrap: "wrap", gap: 4, listStyle: "none", margin: 0, padding: 0, justifyContent: "center",
        visibility: expanded ? "visible" : "hidden",
      }}>
        {actions.map(action => <li key={action.id} style={{ minWidth: 0 }}>
          <button type="button" tabIndex={expanded ? 0 : -1} style={{ ...button, fontSize: ".82em" }} onClick={() => {
            setOpen(false);
            trigger.current?.focus();
            choose(action.label, action.onSelect);
          }}>{action.label}</button>
        </li>)}
      </ul>
      <p role="status" style={{ margin: 0, minHeight: "1.45em", overflowWrap: "anywhere", fontSize: ".8em" }}>{status}</p>
    </div>
  );
}
