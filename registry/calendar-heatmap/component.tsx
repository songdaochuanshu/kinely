"use client";

import type { CSSProperties } from "react";

export interface CalendarHeatmapProps {
  title?: string;
  startDate?: string;
  weeks?: number;
  values?: Readonly<Record<string, number>>;
  className?: string;
  style?: CSSProperties;
}

const day = 86400000;
const initial = "2026-06-01";
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const label = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const hidden: CSSProperties = {
  position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap",
};
const asISO = (millis: number) => new Date(millis).toISOString().split("T")[0];
const sample = Object.fromEntries(Array.from({ length: 84 }, (_, index) => [
  asISO(Date.parse(initial) + index * day), (index * 11 + Math.floor(index / 7) * 3) % 13,
]));

export default function CalendarHeatmap({
  title = "Practice calendar", startDate = initial, weeks = 10, values = sample, className, style,
}: CalendarHeatmapProps) {
  const parsed = /^\d{4}-\d{2}-\d{2}$/u.test(startDate) ? Date.parse(`${startDate}T00:00:00Z`) : NaN;
  const start = Number.isFinite(parsed) && asISO(parsed) === startDate ? parsed : Date.parse(initial);
  const monday = start - ((new Date(start).getUTCDay() + 6) % 7) * day;
  const count = Number.isFinite(weeks) ? Math.max(1, Math.min(22, Math.round(weeks))) : 10;
  const columns = Array.from({ length: count }, (_, index) => monday + 7 * index * day);
  const read = (date: number) => {
    const value = values[asISO(date)];
    return Number.isFinite(value) && value >= 0 ? value : undefined;
  };
  let max = 0;
  let hasSamples = false;
  for (const week of columns) {
    for (let i = 0; i < 7; i++) {
      const value = read(week + i * day);
      if (value === undefined) continue;
      hasSamples = true;
      max = Math.max(max, value);
    }
  }

  return (
    <figure className={className} style={{ margin: 0, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <figcaption style={{ fontWeight: 700 }}>{title}</figcaption>
      <p style={{ margin: "2px 0", fontSize: ".8em" }}>{label.format(monday)} – {label.format(monday + (count * 7 - 1) * day)}</p>
      <table style={{ tableLayout: "fixed", width: "100%", borderCollapse: "separate", borderSpacing: "2px", fontSize: ".73em" }}>
        <caption style={hidden}>{title} by weekday and week</caption>
        <colgroup><col style={{ width: "3.2ch" }} />{columns.map(week => <col key={week} />)}</colgroup>
        <thead><tr><th scope="col"><span style={hidden}>Weekday</span></th>
          {columns.map(week => <th key={week} scope="col"><span style={hidden}>Week of {label.format(week)}</span></th>)}
        </tr></thead>
        <tbody>{days.map((name, row) => <tr key={name}>
          <th scope="row" style={{ textAlign: "start", fontWeight: 625, padding: 0 }}>{name}</th>
          {columns.map(week => {
            const date = week + row * day;
            const value = read(date);
            const description = `${label.format(date)}: ${value ?? "no sample"}`;
            const background = value === undefined ? "transparent" : value === 0
              ? "color-mix(in srgb, currentColor 13%, transparent)"
              : `color-mix(in srgb, #448e77 ${18 + 74 * value / max}%, Canvas)`;
            return <td key={week} title={description} style={{
              height: 12, padding: 0, borderRadius: 2, background,
              outline: value === undefined ? "1px dashed color-mix(in srgb, currentColor 20%, transparent)" : undefined,
              outlineOffset: -1,
            }}><span style={hidden}>{description}</span></td>;
          })}
        </tr>)}</tbody>
      </table>
      <p style={{ margin: "4px 0 0", fontSize: ".76em" }}>{hasSamples
        ? `Dashed cells have no sample. Colored cells run from 0 to ${max}.`
        : "No samples in this range."}</p>
    </figure>
  );
}
