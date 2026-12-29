"use client";

import type { CSSProperties } from "react";

export interface TreemapValue {
  label: string;
  value: number;
}

export interface TreemapTilesProps {
  title?: string;
  items?: readonly TreemapValue[];
  maxTiles?: number;
  className?: string;
  style?: CSSProperties;
}

interface TileRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const sample: readonly TreemapValue[] = [
  { label: "Articles", value: 42 }, { label: "Notes", value: 26 },
  { label: "Reference", value: 18 }, { label: "Interviews", value: 10 }, { label: "Other", value: 4 },
];
const format = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });

function layout(items: readonly TreemapValue[], rect: TileRect): (TreemapValue & TileRect)[] {
  if (items.length < 2) return items.map(item => ({ ...item, ...rect }));
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let index = 1;
  let first = items[0].value;
  while (index < items.length - 1 && first + items[index].value / 2 < total / 2) {
    first += items[index++].value;
  }
  const fraction = first / total;
  if (rect.width >= rect.height) {
    const width = rect.width * fraction;
    return [
      ...layout(items.slice(0, index), { ...rect, width }),
      ...layout(items.slice(index), { ...rect, x: rect.x + width, width: rect.width - width }),
    ];
  }
  const height = rect.height * fraction;
  return [
    ...layout(items.slice(0, index), { ...rect, height }),
    ...layout(items.slice(index), { ...rect, y: rect.y + height, height: rect.height - height }),
  ];
}

export default function TreemapTiles({
  title = "Library composition", items = sample, maxTiles = 8, className, style,
}: TreemapTilesProps) {
  const limit = Number.isFinite(maxTiles) ? Math.max(2, Math.min(18, Math.round(maxTiles))) : 8;
  const positive = items.filter(({ value }) => Number.isFinite(value) && value > 0).sort((a, b) => b.value - a.value);
  const scale = positive[0]?.value ?? 1;
  const visible = positive.slice(0, positive.length > limit ? limit - 1 : limit)
    .map(({ label, value }) => ({ label, value: value / scale }));
  if (positive.length > limit) visible.push({
    label: "Remaining items",
    value: positive.slice(limit - 1).reduce((total, item) => total + item.value / scale, 0),
  });
  const data = visible.filter(item => item.value > 0).sort((a, b) => b.value - a.value);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const tiles = layout(data, { x: 0, y: 0, width: 320, height: 136 });

  const color = (index: number) => `color-mix(in srgb, CanvasText 14%, hsl(${151 + index * 47} 47% 57%))`;
  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {tiles.length ? <>
        <svg width="100%" viewBox="0 0 320 136" aria-hidden="true" style={{ display: "block", maxHeight: 195, marginBlock: 7 }}>
          {tiles.map(({ x, y, width, height }, index) => <rect key={index} x={x} y={y} width={width} height={height}
            fill={color(index)} stroke="Canvas" strokeWidth={1.2} />)}
        </svg>
        <ul style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", padding: 0, margin: 0, listStyle: "none", fontSize: ".82em" }}>
          {tiles.map(({ label, value }, index) => <li key={index} style={{ minWidth: 0 }}>
            <span aria-hidden="true" style={{ color: color(index) }}>■ </span>
            {label} <strong>{format.format(value / total)}</strong>
          </li>)}
        </ul>
      </> : <p style={{ margin: "5px 0 0" }}>No positive values to plot.</p>}
    </figure>
  );
}
