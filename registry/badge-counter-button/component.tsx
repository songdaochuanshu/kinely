"use client";

import { useState, type CSSProperties } from "react";

export interface BadgeCounterButtonProps {
  label?: string;
  initialCount?: number;
  count?: number;
  max?: number;
  onCountChange?: (count: number) => void;
  className?: string;
  style?: CSSProperties;
}

function integer(value: number, fallback: number) {
  return Number.isFinite(value) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.round(value))) : fallback;
}

export default function BadgeCounterButton({
  label = "Add to queue", initialCount = 2, count, max = 9, onCountChange, className, style,
}: BadgeCounterButtonProps) {
  const [local, setLocal] = useState(initialCount);
  const value = integer(count ?? local, 0);
  const cap = Math.max(1, integer(max, 9));
  const display = value > cap ? `${cap}+` : String(value);
  return (
    <button type="button" className={className} aria-label={`${label}, ${value} items`} onClick={() => {
      const next = Math.min(Number.MAX_SAFE_INTEGER, value + 1);
      if (next === value) return;
      if (count === undefined) setLocal(next);
      onCountChange?.(next);
    }} style={{
      color: "inherit", font: "inherit", display: "inline-flex", alignItems: "center", gap: 7,
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", padding: "6px 8px", cursor: "pointer",
      borderRadius: 8, border: "1px solid currentColor", background: "transparent", ...style,
    }}>
      <span style={{ minWidth: 0 }}>{label}</span>
      <span aria-hidden="true" style={{
        display: "grid", placeItems: "center", paddingInline: 4, borderRadius: 99, fontSize: ".82em",
        background: "color-mix(in srgb, currentColor 13%, transparent)", fontVariantNumeric: "tabular-nums",
        maxWidth: "45%", minWidth: 0,
      }}>
        <span style={{ gridArea: "1 / 1", visibility: "hidden" }}>{cap}+</span>
        <span style={{ gridArea: "1 / 1" }}>{display}</span>
      </span>
    </button>
  );
}
