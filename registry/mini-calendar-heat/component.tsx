import type { CSSProperties } from "react";

export interface MiniCalendarHeatProps {
  /** Number of calendar weeks to show (clamped to 1–52). */
  weeks?: number;
  /** Integer seed used to generate a stable pseudo-activity pattern. */
  seed?: number;
  /** Short visible and accessible label for the calendar. */
  label?: string;
  /** Show the less-to-more intensity key. */
  showLegend?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DAY_LABELS = ["M", "", "W", "", "F", "", ""];
const LEVEL_FILLS = [
  "color-mix(in srgb, currentColor 5%, transparent)",
  "color-mix(in srgb, currentColor 17%, transparent)",
  "color-mix(in srgb, currentColor 34%, transparent)",
  "color-mix(in srgb, currentColor 54%, transparent)",
  "color-mix(in srgb, currentColor 78%, transparent)",
];

function intensityFor(seedBits: number, week: number, day: number): number {
  let value =
    seedBits ^ Math.imul(week + 1, 0x9e3779b1) ^ Math.imul(day + 1, 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  value ^= value >>> 16;
  const sample = (value >>> 0) % 100;
  if (sample < 43) return 0;
  if (sample < 65) return 1;
  if (sample < 82) return 2;
  if (sample < 94) return 3;
  return 4;
}

/**
 * MiniCalendarHeat — a compact, static contribution grid with deterministic
 * seeded pseudo-data. It uses no external data, assets, or animation runtime.
 */
export function MiniCalendarHeat({
  weeks = 12,
  seed = 17,
  label = "Activity",
  showLegend = true,
  className,
  style,
}: MiniCalendarHeatProps) {
  const weekCount = Number.isFinite(weeks)
    ? Math.min(52, Math.max(1, Math.round(weeks)))
    : 12;
  const seedBits = (Number.isFinite(seed) ? Math.trunc(seed) : 17) >>> 0;
  const cellSize = 10;
  const gap = 3;
  const labelWidth = 17;
  const viewWidth = labelWidth + weekCount * cellSize + (weekCount - 1) * gap;
  const viewHeight = 7 * cellSize + 6 * gap;
  const cells = Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => intensityFor(seedBits, week, day)),
  );
  const activeDays = cells.reduce(
    (total, week) => total + week.filter((level) => level > 0).length,
    0,
  );
  const rootClassName = ["kn-mini-calendar-heat", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={rootClassName}
      role="group"
      tabIndex={0}
      aria-label={`${label || "Activity"} calendar, ${weekCount} weeks, ${activeDays} active days`}
      style={{
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 8,
        width: "100%",
        minWidth: 0,
        color: "inherit",
        fontFamily: "inherit",
        ...style,
      }}
    >
      <style>{`.kn-mini-calendar-heat:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:4px}`}</style>
      {label ? (
        <div
          style={{
            fontSize: 12,
            fontWeight: 650,
            lineHeight: 1.25,
            letterSpacing: "0.01em",
          }}
        >
          {label}
        </div>
      ) : null}
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        width={viewWidth}
        height={viewHeight}
        style={{
          display: "block",
          width: "100%",
          maxWidth: viewWidth,
          height: "auto",
          flex: "none",
        }}
      >
        {DAY_LABELS.map((dayLabel, day) =>
          dayLabel ? (
            <text
              key={`day-${day}`}
              x={0}
              y={day * (cellSize + gap) + 7.5}
              fill="currentColor"
              opacity={0.52}
              fontSize={7.5}
              fontFamily="inherit"
            >
              {dayLabel}
            </text>
          ) : null,
        )}
        {cells.map((week, weekIndex) =>
          week.map((level, dayIndex) => (
            <rect
              key={`${weekIndex}-${dayIndex}`}
              x={labelWidth + weekIndex * (cellSize + gap)}
              y={dayIndex * (cellSize + gap)}
              width={cellSize}
              height={cellSize}
              rx={2.3}
              fill={LEVEL_FILLS[level]}
            />
          )),
        )}
      </svg>
      {showLegend ? (
        <div
          aria-label="Intensity legend: less activity to more activity"
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 5,
            color: "inherit",
            fontSize: 10,
            lineHeight: 1,
          }}
        >
          <span style={{ opacity: 0.62 }}>Less</span>
          {LEVEL_FILLS.map((fill, level) => (
            <span
              key={`legend-${level}`}
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: 2.3,
                background: fill,
                flex: "none",
              }}
            />
          ))}
          <span style={{ opacity: 0.62 }}>More</span>
        </div>
      ) : null}
    </div>
  );
}

export default MiniCalendarHeat;
