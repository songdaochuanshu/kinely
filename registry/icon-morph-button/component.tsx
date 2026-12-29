"use client";

import { useState, type CSSProperties } from "react";

export interface IconMorphButtonProps {
  label?: string;
  defaultPlaying?: boolean;
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export default function IconMorphButton({
  label = "Playback", defaultPlaying = false, playing, onPlayingChange, className, style,
}: IconMorphButtonProps) {
  const [local, setLocal] = useState(defaultPlaying);
  const active = playing ?? local;
  return (
    <button type="button" className={className} aria-label={label} aria-pressed={active}
      data-kinely-icon-morph={active ? "playing" : "paused"}
      onClick={() => {
        if (playing === undefined) setLocal(!active);
        onPlayingChange?.(!active);
      }}
      style={{
        width: 48, height: 48, flex: "0 0 auto", padding: 10, display: "inline-grid", placeItems: "center",
        background: "color-mix(in srgb, currentColor 8%, transparent)", color: "inherit",
        border: "1px solid currentColor", borderRadius: 12, cursor: "pointer", ...style,
      }}>
      <style>{`
        [data-kinely-icon-morph] .kinely-morph-sheet {
          width: 24px; height: 24px; display: block; background: currentColor;
          clip-path: polygon(7px 3px, 22px 12px, 7px 21px, 7px 21px, 7px 21px, 7px 3px, 7px 3px, 7px 3px);
          transition: clip-path 240ms ease;
        }
        [data-kinely-icon-morph="playing"] .kinely-morph-sheet {
          clip-path: polygon(5px 3px, 9px 3px, 9px 21px, 14px 21px, 14px 3px, 19px 3px, 19px 21px, 5px 21px);
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kinely-icon-morph] .kinely-morph-sheet { transition: none; }
        }
      `}</style>
      <span aria-hidden="true" className="kinely-morph-sheet" />
    </button>
  );
}
