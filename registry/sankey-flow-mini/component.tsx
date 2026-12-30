"use client";

import type { CSSProperties } from "react";

export interface SankeyFlow {
  from: string;
  to: string;
  value: number;
}
export interface SankeyFlowMiniProps {
  title?: string;
  hue?: number;
  flows?: readonly SankeyFlow[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly SankeyFlow[] = [
  { from: "Print", to: "Reading room", value: 12 },
  { from: "Print", to: "Archive", value: 7 },
  { from: "Digital", to: "Reading room", value: 9 },
  { from: "Digital", to: "Reference desk", value: 6 },
];
const format = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 6, notation: "compact" });

function anchors(values: ReadonlyMap<string, number>, scale: number, gap: number) {
  let y = 5;
  return new Map([...values].map(([label, volume], index) => {
    const height = volume * scale;
    const node = { y, next: y, height, index };
    y += height + gap;
    return [label, node] as const;
  }));
}

export default function SankeyFlowMini({
  title = "Library circulation", hue = 171, flows = sample, className, style,
}: SankeyFlowMiniProps) {
  const valid = flows.filter(({ value }) => Number.isFinite(value) && value > 0);
  const largest = valid.reduce((max, { value }) => Math.max(max, value), 0) || 1;
  const data = valid.map(flow => ({ ...flow, weight: flow.value / largest })).filter(flow => flow.weight > 0);
  const tint = Number.isFinite(hue) ? hue : 171;
  const before = new Map<string, number>();
  const after = new Map<string, number>();
  let total = 0;
  for (const { from, to, weight } of data) {
    before.set(from, (before.get(from) ?? 0) + weight);
    after.set(to, (after.get(to) ?? 0) + weight);
    total += weight;
  }
  const breaks = Math.max(0, before.size - 1, after.size - 1);
  const gap = Math.min(6, 60 / Math.max(1, breaks));
  const scale = (120 - breaks * gap) / (total || 1);
  const left = anchors(before, scale, gap);
  const right = anchors(after, scale, gap);
  const color = (index: number) => `color-mix(in srgb, CanvasText 17%, hsl(${tint + index * 51} 58% 51%))`;

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {data.length ? <>
        <svg width="100%" viewBox="0 0 320 130" aria-hidden="true" style={{ display: "block", maxHeight: 174, marginBlock: 5 }}>
          {data.map(({ from, to, weight }, index) => {
            const start = left.get(from);
            const end = right.get(to);
            if (!start || !end) return null;
            const height = weight * scale;
            const a = start.next;
            const b = end.next;
            start.next += height;
            end.next += height;
            return <path key={index}
              d={`M13 ${a} C123 ${a} 197 ${b} 307 ${b} V${b + height} C197 ${b + height} 123 ${a + height} 13 ${a + height}Z`}
              fill={color(start.index)} opacity={.53} />;
          })}
          {[...left].map(([key, node]) => <rect key={key} x={6} y={node.y} width={7} height={node.height} rx={1.5} fill={color(node.index)} />)}
          {[...right].map(([key, node]) => <rect key={key} x={307} y={node.y} width={7} height={node.height} rx={1.5} fill="currentColor" opacity={.48} />)}
        </svg>
        <ul style={{ display: "grid", gap: 3, listStyle: "none", padding: 0, margin: 0, fontSize: ".79em" }}>
          {data.map(({ from, to, value }, index) => <li key={index} style={{ display: "flex", flexWrap: "wrap", gap: "2px 7px" }}>
            <span><span aria-hidden="true" style={{ color: color(left.get(from)?.index ?? 0) }}>● </span>{from} → {to}</span>
            <strong>{format.format(value)}</strong>
          </li>)}
        </ul>
      </> : <p style={{ margin: "4px 0 0" }}>No positive flows to plot.</p>}
    </figure>
  );
}
