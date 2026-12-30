import type { CSSProperties } from "react";

export interface BulletChartRow {
  label: string;
  value: number;
  target: number;
}

export interface BulletChartRowsProps {
  title?: string;
  rows?: BulletChartRow[];
  maximum?: number;
  className?: string;
  style?: CSSProperties;
}

const sample = [
  { label: "Orders packed", value: 76, target: 84 },
  { label: "Orders dispatched", value: 68, target: 65 },
  { label: "Returns processed", value: 43, target: 55 },
];

export default function BulletChartRows({
  title = "Warehouse shift", rows = sample, maximum = 100, className, style,
}: BulletChartRowsProps) {
  const limit = Number.isFinite(maximum) && maximum > 0 ? maximum : 100;
  const validRows = rows.filter(row => Number.isFinite(row.value) && Number.isFinite(row.target));
  const percent = (value: number) => Math.min(1, Math.max(0, value / limit)) * 100;
  return (
    <figure className={className} style={{ margin: 0, width: "100%", minWidth: 0, overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 720, marginBottom: 9 }}>{title}</figcaption>
      {validRows.length === 0 ? <p>No measurements available.</p> : <>
        <div aria-hidden="true" style={{ fontSize: 12, marginBottom: 8 }}>Solid bar = actual · Vertical tick = target</div>
        <ul style={{ display: "grid", gap: 10, listStyle: "none", padding: 0, margin: 0 }}>
          {validRows.map(({ label, value, target }, index) => (
            <li key={index}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 10px", fontSize: 13 }}>
                <strong>{label}</strong><span>Actual {value} · Target {target}</span>
              </div>
              <div aria-hidden="true" style={{
                height: 18, borderRadius: 4, marginTop: 4, position: "relative", overflow: "hidden", color: "CanvasText",
                background: "linear-gradient(90deg, color-mix(in srgb, currentColor 20%, Canvas) 0 50%, color-mix(in srgb, currentColor 13%, Canvas) 50% 75%, color-mix(in srgb, currentColor 7%, Canvas) 75%)",
              }}>
                <div style={{ position: "absolute", top: 5, bottom: 5, left: 0, width: `${percent(value)}%`, background: "#328b81" }} />
                <div style={{ position: "absolute", top: 2, bottom: 2, left: `clamp(0px, calc(${percent(target)}% - 1px), calc(100% - 2px))`, width: 2, background: "currentColor" }} />
              </div>
            </li>
          ))}
        </ul>
      </>}
    </figure>
  );
}
