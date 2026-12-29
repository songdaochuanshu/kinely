"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface LollipopChartValue {
  label: string;
  value: number;
}
export interface LollipopChartProps {
  title?: string;
  values?: readonly LollipopChartValue[];
  sortByValue?: boolean;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly LollipopChartValue[] = [
  { label: "Alpha", value: 62 }, { label: "Beta", value: -19 }, { label: "Gamma", value: 35 }, { label: "Delta", value: 48 },
];
const format = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 5, notation: "compact" });

export default function LollipopChart({
  title = "Change by group", values = sample, sortByValue = false, className, style,
}: LollipopChartProps) {
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const data = values.filter(({ value }) => Number.isFinite(value));
  if (sortByValue) data.sort((a, b) => b.value - a.value);
  const scale = data.reduce((max, entry) => Math.max(max, Math.abs(entry.value)), 1);
  const min = data.reduce((min, entry) => Math.min(min, entry.value / scale), 0);
  const max = data.reduce((max, entry) => Math.max(max, entry.value / scale), 0);
  const x = (value: number) => max === min ? 90 : 7 + 166 * (value / scale - min) / (max - min);

  return (
    <figure ref={root} className={className} data-kinely-lollipop-chart={visible ? "active" : "paused"} style={{
      margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        .kinely-lollipop-chart-stem { animation: kinely-lollipop-chart-draw 600ms ease-out both; }
        [data-kinely-lollipop-chart="paused"] .kinely-lollipop-chart-stem { animation-play-state: paused; }
        @keyframes kinely-lollipop-chart-draw { from { stroke-dasharray: 1; stroke-dashoffset: 1; } to { stroke-dasharray: 1; stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .kinely-lollipop-chart-stem { animation: none; } }
      `}</style>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {data.length ? <ul style={{
        display: "grid", gap: 4, padding: 0, margin: "5px 0 0", listStyle: "none", fontSize: ".82em",
      }}>
        {data.map(({ label, value }, index) => {
          const color = value < 0 ? "#a96852" : "#468d77";
          return <li key={index} style={{
            display: "grid", gridTemplateColumns: "minmax(0, 30%) minmax(0, 1fr) minmax(0, 4ch)", gap: 5, alignItems: "center",
          }}>
            <span>{label}</span>
            <svg aria-hidden="true" width="100%" viewBox="0 0 180 14" style={{ display: "block" }}>
              <path d={`M7 7H173 M${x(0)} 1V13`} stroke="currentColor" opacity={.24} fill="none" />
              <path className="kinely-lollipop-chart-stem" pathLength={1} d={`M${x(0)} 7H${x(value)}`} stroke={color}
                strokeWidth={1.75} style={{ animationDelay: `${Math.min(420, 55 * index)}ms` }} />
              <circle cx={x(value)} cy={7} r={4} fill={value < 0 ? "Canvas" : color} stroke={color} strokeWidth={1.4} />
            </svg>
            <strong style={{ textAlign: "end", fontVariantNumeric: "tabular-nums" }}>{format.format(value)}</strong>
          </li>;
        })}
      </ul> : <p style={{ margin: "4px 0 0" }}>No values to plot.</p>}
    </figure>
  );
}
