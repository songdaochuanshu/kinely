"use client";

import type { CSSProperties } from "react";

export interface CheckboxPopButtonProps {
  label?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export default function CheckboxPopButton({
  label = "Include source files", defaultChecked = false, checked, disabled = false,
  onCheckedChange, className, style,
}: CheckboxPopButtonProps) {
  return (
    <label className={className} data-kinely-checkbox-pop="" style={{
      display: "inline-flex", alignItems: "center", gap: 8, position: "relative", minWidth: 0, maxWidth: "100%",
      padding: "7px 9px", border: "1px solid currentColor", borderRadius: 9,
      cursor: disabled ? "default" : "pointer", opacity: disabled ? .58 : 1, ...style,
    }}>
      <style>{`
        .kinely-pop-check { opacity: 0; }
        [data-kinely-checkbox-pop] input:checked + svg .kinely-pop-check {
          opacity: 1; animation: kinely-check-pop 230ms ease-out;
          transform-origin: center; transform-box: fill-box;
        }
        [data-kinely-checkbox-pop]:has(input:focus-visible) { outline: 2px solid currentColor; outline-offset: 3px; }
        @keyframes kinely-check-pop { from { transform: scale(.5); } 70% { transform: scale(1.17); } }
        @media (prefers-reduced-motion: reduce) {
          [data-kinely-checkbox-pop] input:checked + svg .kinely-pop-check { animation: none; }
        }
      `}</style>
      <input type="checkbox" checked={checked} defaultChecked={checked === undefined ? defaultChecked : undefined}
        disabled={disabled} onChange={event => onCheckedChange?.(event.currentTarget.checked)}
        style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      <svg width={21} height={21} aria-hidden="true" viewBox="0 0 22 22" fill="none"
        stroke="currentColor" style={{ flex: "0 0 21px" }}>
        <rect x={1.5} y={1.5} width={19} height={19} rx={5} strokeWidth={1.35} />
        <path className="kinely-pop-check" d="m6 11 3.2 3.2L16 7.5" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{label}</span>
    </label>
  );
}
