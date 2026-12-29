"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface BubblePoint {
  label: string;
  x: number;
  y: number;
  size: number;
}

export interface BubbleScatterProps {
  title?: string;
  points?: readonly BubblePoint[];
  maxRadius?: number;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly BubblePoint[] = [
  { label: "North", x: 12, y: 47, size: 12 },
  { label: "East", x: 36, y: 24, size: 27 },
  { label: "South", x: 53, y: 61, size: 43 },
  { label: "West", x: 82, y: 75, size: 35 },
];
const colors = ["#479682", "#6d83cc", "#bb8250", "#aa5c82"];
const number = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 5, notation: "compact" });

function fit(values: readonly number[], start: number, end: number) {
  const scale = values.reduce((largest, value) => Math.max(largest, Math.abs(value)), 1);
  const low = values.reduce((smallest, value) => Math.min(smallest, value / scale), Infinity);
  const high = values.reduce((largest, value) => Math.max(largest, value / scale), -Infinity);
  return (value: number) => high === low ? (start + end) / 2
    : start + (end - start) * ((value / scale - low) / (high - low));
}

export default function BubbleScatter({
  title = "Regional activity", points = sample, maxRadius = 19, className, style,
}: BubbleScatterProps) {
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const data = points.filter(({ x, y, size }) => Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(size) && size > 0);
  const largest = data.reduce((max, point) => Math.max(max, point.size), 0);
  const radius = Number.isFinite(maxRadius) ? Math.max(7, Math.min(24, maxRadius)) : 19;
  const projectX = fit(data.map(point => point.x), 31, 289);
  const projectY = fit(data.map(point => point.y), 110, 30);

  return (
    <figure ref={root} className={className} data-kinely-bubbles={visible ? "visible" : "paused"} style={{
      margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <style>{`
        .kinely-bubble-point { animation: kinely-bubble-appear 520ms ease-out both; transform-box: fill-box; transform-origin: center; }
        [data-kinely-bubbles="paused"] .kinely-bubble-point { animation-play-state: paused; }
        @keyframes kinely-bubble-appear { from { opacity: .45; transform: scale(.72); } }
        @media (prefers-reduced-motion: reduce) { .kinely-bubble-point { animation: none; } }
      `}</style>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      {data.length ? <>
        <svg aria-hidden="true" viewBox="0 0 320 140" width="100%" style={{ display: "block", maxHeight: 205 }}>
          <path d="M7 8V133H313 M7 99H313 M7 65H313 M7 31H313" fill="none" stroke="currentColor" opacity={.18} />
          {data.map(({ label, x, y, size }, index) => <circle key={index}
            className="kinely-bubble-point" cx={projectX(x)} cy={projectY(y)}
            r={Math.max(2.5, radius * Math.sqrt(size / largest))}
            fill={colors[index % colors.length]} fillOpacity={.64} stroke="currentColor" strokeOpacity={.38}
            style={{ animationDelay: `${Math.min(420, index * 56)}ms` }}>
            <title>{`${label}: x ${x}, y ${y}, size ${size}`}</title>
          </circle>)}
        </svg>
        <ul style={{ display: "flex", flexWrap: "wrap", columnGap: 10, rowGap: 4, padding: 0, margin: 0, listStyle: "none", fontSize: ".78em" }}>
          {data.map(({ label, x, y, size }, index) => <li key={index} style={{ minWidth: 0 }}>
            <span aria-hidden="true" style={{ color: colors[index % colors.length] }}>● </span>
            {label} ({number.format(x)}, {number.format(y)}) · {number.format(size)}
          </li>)}
        </ul>
      </> : <p style={{ margin: "6px 0 0" }}>No points to plot.</p>}
    </figure>
  );
}
