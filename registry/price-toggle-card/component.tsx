"use client";

import { useId, useState, type CSSProperties } from "react";

export type BillingInterval = "monthly" | "yearly";

export interface PriceToggleCardProps {
  title?: string;
  monthly?: number;
  yearly?: number;
  currency?: string;
  initialInterval?: BillingInterval;
  onIntervalChange?: (interval: BillingInterval) => void;
  className?: string;
  style?: CSSProperties;
}

export default function PriceToggleCard({
  title = "Workshop demo", monthly = 0, yearly = 0, currency = "USD", initialInterval = "monthly",
  onIntervalChange, className, style,
}: PriceToggleCardProps) {
  const name = useId();
  const [interval, setInterval] = useState<BillingInterval>(initialInterval);
  const current = interval === "yearly" ? "yearly" : "monthly";
  let format: Intl.NumberFormat;
  try {
    format = new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 });
  } catch {
    format = new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
  }
  const display = (value: number) => Number.isFinite(value) && value >= 0 ? format.format(value) : "Price unavailable";
  const options = [
    { id: "monthly", label: "Monthly", price: display(monthly), unit: "per month" },
    { id: "yearly", label: "Yearly", price: display(yearly), unit: "per year" },
  ] as const;

  return (
    <article className={className} style={{
      padding: 14, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)", borderRadius: 14, ...style,
    }}>
      <h3 style={{ fontSize: "1em", margin: "0 0 8px" }}>{title}</h3>
      <fieldset style={{ border: 0, padding: 0, margin: 0, minInlineSize: 0 }}>
        <legend style={{ fontSize: ".8em", marginBottom: 4, padding: 0 }}>Billing interval</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {options.map(({ id, label }) => <label key={id} style={{
            display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 8,
            border: "1px solid color-mix(in srgb, currentColor 28%, transparent)",
            background: current === id ? "color-mix(in srgb, currentColor 10%, transparent)" : undefined,
          }}>
            <input type="radio" name={name} checked={current === id} onChange={() => {
              setInterval(id);
              onIntervalChange?.(id);
            }} style={{ margin: 0, accentColor: "CanvasText" }} />
            {label}
          </label>)}
        </div>
      </fieldset>
      <div role="status" style={{ display: "grid", marginTop: 8 }}>
        {options.map(({ id, price, unit }) => <p key={id} aria-hidden={current !== id || undefined} style={{
          gridArea: "1 / 1", margin: 0, minWidth: 0, visibility: current === id ? "visible" : "hidden",
        }}>
          <strong style={{ fontSize: "1.35em", fontVariantNumeric: "tabular-nums" }}>{price}</strong>{" "}
          <span style={{ fontSize: ".84em" }}>{unit}</span>
        </p>)}
      </div>
    </article>
  );
}
