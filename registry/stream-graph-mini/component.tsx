import { useId, type CSSProperties } from "react";

export interface StreamGraphSeries {
  label: string;
  values: number[];
}

export interface StreamGraphMiniProps {
  title?: string;
  series?: StreamGraphSeries[];
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

const sample = [
  { label: "Local", values: [6, 9, 12, 22, 18, 11, 8] },
  { label: "Regional", values: [8, 12, 14, 11, 20, 18, 9] },
  { label: "Overseas", values: [2, 4, 7, 8, 10, 13, 6] },
];

type Point = [number, number];

function edge(points: Point[]) {
  return points.slice(1).map(([x, y], index) => {
    const [lastX, lastY] = points[index];
    const middle = (x + lastX) / 2;
    return `C${middle} ${lastY} ${middle} ${y} ${x} ${y}`;
  }).join(" ");
}

export default function StreamGraphMini({
  title = "Rail bookings by channel", series = sample, hue = 203, className, style,
}: StreamGraphMiniProps) {
  const heading = useId();
  const color = Number.isFinite(hue) ? hue : 203;
  const groups = series.filter(group => group.values.length > 0);
  const samples = groups.reduce((max, group) => Math.max(max, group.values.length), 0);
  const length = Math.max(2, samples);
  const values = groups.map(group => Array.from({ length }, (_, index) => {
    const value = group.values[samples === 1 ? 0 : index] ?? 0;
    return Number.isFinite(value) ? Math.max(value, 0) : 0;
  }));
  const maximum = values.reduce((max, group) => group.reduce((peak, value) => Math.max(peak, value), max), 0);
  // Normalize before summing so large finite inputs cannot overflow the stack.
  const columns = Array.from({ length }, (_, i) => values.reduce((sum, group) => sum + group[i] / (maximum || 1), 0));
  const peak = columns.reduce((max, value) => Math.max(max, value), 1);
  const stack = columns.map(value => -value / 2);
  const y = (value: number) => 56 - value * 90 / peak;
  const bands = values.map((group, groupIndex) => {
    const lower: Point[] = [];
    const upper: Point[] = [];
    for (let index = 0; index < length; index++) {
      const x = 8 + index * 224 / (length - 1);
      const bottom = stack[index];
      const top = bottom + group[index] / (maximum || 1);
      lower.push([x, y(bottom)]);
      upper.push([x, y(top)]);
      stack[index] = top;
    }
    const returnEdge = lower.reverse();
    return {
      stroke: `hsl(${color + 64 * groupIndex} 62% 50%)`,
      path: `M${upper[0].join(" ")} ${edge(upper)} L${returnEdge[0].join(" ")} ${edge(returnEdge)} Z`,
    };
  });

  return (
    <figure aria-labelledby={heading} className={className}
      style={{ margin: 0, width: "100%", minWidth: 0, overflowWrap: "anywhere", ...style }}>
      <figcaption id={heading} style={{ fontWeight: 720 }}>{title}</figcaption>
      {maximum === 0 ? <p>No positive values to plot.</p> : <>
        <svg aria-hidden="true" viewBox="0 0 240 112" width="100%" style={{ display: "block", maxHeight: 150 }}>
          {[11, 34, 56, 78, 101].map(line => <path key={line} d={`M8 ${line}H232`} stroke="currentColor" opacity=".22" strokeDasharray="2 4" />)}
          {bands.map(({ path, stroke }, index) => <path key={index} d={path} fill={stroke} fillOpacity=".67" stroke={stroke} />)}
        </svg>
        <ul style={{ padding: 0, margin: 0, listStyle: "none", display: "grid", gap: 3, fontSize: 12 }}>
          {groups.map((group, index) => (
            <li key={index}>
              <span aria-hidden="true" style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%",
                background: bands[index].stroke, marginInlineEnd: 6 }} />
              <strong>{group.label}</strong> · {values[index].slice(0, group.values.length).join(", ")}
            </li>
          ))}
        </ul>
      </>}
    </figure>
  );
}
