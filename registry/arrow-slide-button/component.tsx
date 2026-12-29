"use client";

import type { CSSProperties, MouseEventHandler } from "react";

export interface ArrowSlideButtonProps {
  label?: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
  className?: string;
  style?: CSSProperties;
}

export default function ArrowSlideButton({
  label = "View details", href, onClick, className, style,
}: ArrowSlideButtonProps) {
  const appearance: CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: 7, color: "inherit", background: "transparent",
    font: "inherit", cursor: "pointer", textDecoration: "none", border: "1px solid currentColor",
    maxWidth: "100%", minWidth: 0, borderRadius: 10, padding: "6px 9px", ...style,
  };
  const content = <>
    <style>{`
      .kinely-slide-arrow { transition: transform 240ms cubic-bezier(.21,.72,.38,1); }
      [data-kinely-arrow-slide]:is(:hover,:focus-visible) .kinely-slide-arrow { transform: translateX(5px) scaleX(1.15); }
      [data-kinely-arrow-slide]:dir(rtl) svg { scale: -1 1; }
      @media (prefers-reduced-motion: reduce) { [data-kinely-arrow-slide] .kinely-slide-arrow { transition: none; transform: none !important; } }
    `}</style>
    <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{label}</span>
    <svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true" style={{ flex: "0 0 30px", overflow: "hidden" }}>
      <path d="M3 10h16m-5-5 5 5-5 5" className="kinely-slide-arrow" fill="none" stroke="currentColor"
        strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </>;
  return href
    ? <a href={href} className={className} data-kinely-arrow-slide="" style={appearance} onClick={onClick}>{content}</a>
    : <button type="button" className={className} data-kinely-arrow-slide="" style={appearance} onClick={onClick}>{content}</button>;
}
