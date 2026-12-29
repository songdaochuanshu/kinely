"use client";

import type { CSSProperties } from "react";

export type WeatherCondition = "sunny" | "cloudy" | "rain";
export interface WeatherCardProps {
  location?: string;
  condition?: WeatherCondition;
  temperature?: number | null;
  humidity?: number | null;
  unit?: "C" | "F";
  className?: string;
  style?: CSSProperties;
}

const conditions = {
  sunny: { label: "Sunny", path: "M21 7V3m0 36v-4M7 21H3m36 0h-4M11 11 8 8m26 26-3-3m0-20 3-3M8 34l3-3M21 13a8 8 0 1 1 0 16 8 8 0 0 1 0-16Z", color: "#a77739" },
  cloudy: { label: "Cloudy", path: "M11 29a6 6 0 0 1-1-12 10 10 0 0 1 19-1 6.5 6.5 0 1 1 3 13Z", color: "#657f99" },
  rain: { label: "Rain", path: "M10 25a5.5 5.5 0 0 1 0-11 10 10 0 0 1 19-1 6 6 0 1 1 3 12ZM13 29l-2 5m10-5-2 5m10-5-2 5", color: "#477c94" },
};

export default function WeatherCard({
  location = "North harbor", condition = "cloudy", temperature = 18, humidity = 66, unit = "C", className, style,
}: WeatherCardProps) {
  const weather = conditions[condition] ?? conditions.cloudy;
  const degrees = typeof temperature === "number" && Number.isFinite(temperature)
    ? unit === "F" ? temperature * 1.8 + 32 : temperature
    : NaN;
  const hasHumidity = typeof humidity === "number" && Number.isFinite(humidity) && humidity >= 0 && humidity <= 100;

  return (
    <article className={className} style={{
      padding: 11, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", borderRadius: 12,
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)",
      background: `linear-gradient(135deg, color-mix(in srgb, Canvas 88%, ${weather.color}), Canvas)`,
      color: "CanvasText", ...style,
    }}>
      <header style={{ display: "flex", gap: 9, alignItems: "center" }}>
        <svg width="39" height="39" viewBox="0 0 42 42" aria-hidden="true" style={{ flex: "0 0 39px" }}>
          <path d={weather.path} fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: "1em" }}>{location}</h3>
          <p style={{ margin: 0, fontSize: ".83em" }}>{weather.label}</p>
        </div>
      </header>
      <dl style={{ display: "flex", flexWrap: "wrap", gap: "3px 12px", margin: "7px 0 0" }}>
        <div><dt style={{ fontSize: ".75em" }}>Temperature</dt><dd style={{ margin: 0, fontWeight: 690, fontVariantNumeric: "tabular-nums" }}>
          {Number.isFinite(degrees) ? `${Math.round(degrees)} °${unit === "F" ? "F" : "C"}` : "Unavailable"}
        </dd></div>
        <div><dt style={{ fontSize: ".75em" }}>Humidity</dt><dd style={{ margin: 0, fontWeight: 690, fontVariantNumeric: "tabular-nums" }}>
          {hasHumidity ? `${Math.round(humidity)}%` : "Unavailable"}
        </dd></div>
      </dl>
    </article>
  );
}
