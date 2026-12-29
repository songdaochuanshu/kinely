"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface CopyButtonProps {
  text?: string;
  label?: string;
  successLabel?: string;
  failureLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export default function CopyButton({
  text = "npm run build", label = "Copy command", successLabel = "Copied",
  failureLabel = "Copy failed", className, style,
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number>(undefined);
  const active = useRef(false);
  const pending = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    if (pending.current) return;
    pending.current = true;
    window.clearTimeout(timer.current);
    setStatus("idle");
    let result = false;
    try {
      await navigator.clipboard.writeText(text);
      result = true;
    } catch {
      const focused = document.activeElement;
      const field = document.createElement("textarea");
      field.value = text;
      field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none";
      field.readOnly = true;
      document.body.append(field);
      field.select();
      try {
        result = document.execCommand("copy");
      } catch {
        result = false;
      } finally {
        field.remove();
        if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
      }
    }
    pending.current = false;
    if (!active.current) return;
    setStatus(result ? "copied" : "failed");
    timer.current = window.setTimeout(() => setStatus("idle"), 2500);
  };

  return (
    <span className={className} style={{ display: "inline-grid", justifyItems: "start", minWidth: 0, maxWidth: "100%", ...style }}>
      <button type="button" onClick={() => void copy()} disabled={!text} style={{
        font: "inherit", color: "inherit", background: "transparent", cursor: "pointer",
        padding: "8px 13px", borderRadius: 9, border: "1px solid currentColor",
        maxWidth: "100%", overflowWrap: "anywhere",
      }}>
        {label}
      </button>
      <span role="status" style={{ minHeight: "1.5em", fontSize: ".82em", overflowWrap: "anywhere" }}>
        {status === "copied" ? successLabel : status === "failed" ? failureLabel : ""}
      </span>
    </span>
  );
}
