"use client";

import type { CSSProperties } from "react";

export interface WaterfallChange {
  label: string;
  value: number;
}

export interface WaterfallChartProps {
  title?: string;
  startingValue?: number;
  changes?: readonly WaterfallChange[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly WaterfallChange[] = [
  { label: "Sales", value: 34 },
  { label: "Refunds", value: -13 },
  { label: "Fees", value: -8 },
];
const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2, notation: "compact" });

export default function WaterfallChart({
  title = "Balance changes", startingValue = 40, changes = sample, className, style,
}: WaterfallChartProps) {
  const finite = (value: number) => Number.isFinite(value) ? value : 0;
  const start = finite(startingValue);
  const scale = changes.reduce((max, change) => Math.max(max, Math.abs(finite(change.value))), Math.max(1, Math.abs(start)));
  let running = start / scale;
  const bars = [{ label: "Opening", from: 0, to: running }];
  for (const change of changes) {
    const next = running + finite(change.value) / scale;
    bars.push({ label: change.label, from: running, to: next });
    running = next;
  }
  bars.push({ label: "Closing", from: 0, to: running });

  const high = bars.reduce((value, bar) => Math.max(value, bar.from, bar.to), 0);
  const low = bars.reduce((value, bar) => Math.min(value, bar.from, bar.to), 0);
  const y = (value: number) => 113 - (value - low) * 98 / (high - low || 1);
  const step = 304 / bars.length;
  const labels = [
    `Opening ${format.format(start)}`,
    ...changes.map(({ label, value }) => `${label} ${format.format(finite(value))}`),
    `Closing ${format.format(running * scale)}`,
  ];
  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      <svg viewBox="0 0 320 125" role="img" aria-label={labels.join(", ")} style={{ width: "100%", display: "block", maxHeight: 220 }}>
        <line x1={8} x2={312} y1={y(0)} y2={y(0)} stroke="currentColor" strokeDasharray="4 3" opacity={0.55} />
        {bars.map((bar, index) => {
          const x = 8 + index * step;
          return <g key={index}>
            {index < bars.length - 1 && <path d={`M${x + step * 0.8} ${y(bar.to)} h${step * 0.4}`} stroke="currentColor" opacity={0.4} />}
            <rect x={x + step * 0.18} y={Math.min(y(bar.from), y(bar.to))} width={step * 0.64}
              rx={Math.min(step * 0.12, 3)} height={Math.max(1, Math.abs(y(bar.to) - y(bar.from)))}
              fill={index === 0 || index === bars.length - 1 ? "currentColor" : bar.to >= bar.from ? "#40886d" : "#bc643f"}>
              <title>{labels[index]}</title>
            </rect>
          </g>;
        })}
      </svg>
      <ul aria-hidden="true" style={{
        display: "flex", flexWrap: "wrap", gap: "3px 10px", margin: 0, padding: 0, listStyle: "none", fontSize: ".8em",
      }}>
        {labels.map((label, index) => <li key={index}>{label}</li>)}
      </ul>
    </figure>
  );
}
