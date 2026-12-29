"use client";

import type { CSSProperties } from "react";

export interface CandleSample {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface CandlestickMiniProps {
  title?: string;
  candles?: readonly CandleSample[];
  visibleCount?: number;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly CandleSample[] = [
  { label: "Mon", open: 41, high: 45, low: 37, close: 44 },
  { label: "Tue", open: 44, high: 46, low: 38, close: 40 },
  { label: "Wed", open: 40, high: 49, low: 39, close: 48 },
  { label: "Thu", open: 48, high: 51, low: 45, close: 46 },
  { label: "Fri", open: 46, high: 54, low: 45, close: 52 },
];
const number = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 6, notation: "compact" });

export default function CandlestickMini({
  title = "Daily price range", candles = sample, visibleCount = 8, className, style,
}: CandlestickMiniProps) {
  const limit = Number.isFinite(visibleCount) ? Math.max(1, Math.min(24, Math.round(visibleCount))) : 8;
  const data = candles.filter(({ open, close, low, high }) => [open, close, low, high].every(Number.isFinite))
    .slice(-limit).map(({ label, open, close, low, high }) => ({
      label, open, close, low: Math.min(low, open, close, high), high: Math.max(high, open, close, low),
    }));
  const scale = data.reduce((max, { low, high }) => Math.max(max, Math.abs(low), Math.abs(high)), 1);
  const min = data.reduce((previous, { low }) => Math.min(previous, low / scale), Infinity);
  const max = data.reduce((previous, { high }) => Math.max(previous, high / scale), -Infinity);
  const y = (value: number) => max === min ? 58 : 105 - 94 * ((value / scale - min) / (max - min));
  const spacing = 300 / Math.max(1, data.length);
  const width = Math.min(17, spacing * .56);

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {data.length ? <>
        <svg viewBox="0 0 320 116" width="100%" role="img" aria-label={data.map(({ label, open, high, low, close }) =>
          `${label}: open ${open}, high ${high}, low ${low}, close ${close}`
        ).join(". ")} style={{ display: "block", maxHeight: 205 }}>
          <path d="M10 11H310 M10 58H310 M10 105H310" fill="none" stroke="currentColor" opacity={.2} />
          {data.map(({ label, open, high, low, close }, index) => {
            const rise = close >= open;
            const x = 10 + (index + .5) * spacing;
            const color = rise ? "currentColor" : "color-mix(in srgb, #a75a47 65%, currentColor)";
            return <g key={index} stroke={color}>
              <title>{`${label}: open ${open}, high ${high}, low ${low}, close ${close}`}</title>
              <path d={`M${x} ${y(high)}V${y(low)}`} strokeWidth={1.4} />
              <rect x={x - width / 2} y={Math.min(y(open), y(close))} width={width}
                height={Math.max(1.4, Math.abs(y(open) - y(close)))} rx={1}
                fill={rise ? "Canvas" : color} strokeWidth={1.4} />
            </g>;
          })}
        </svg>
        <p style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", margin: 0, fontSize: ".8em" }}>
          <span>Range {number.format(min * scale)}–{number.format(max * scale)}</span>
          <span>Hollow up · solid down</span>
        </p>
      </> : <p style={{ margin: "6px 0 0" }}>No price samples.</p>}
    </figure>
  );
}
