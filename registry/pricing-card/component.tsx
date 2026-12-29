import { useEffect, useState } from "react";

export interface PricingCardProps {
  /** Plan tier name. */
  plan?: string;
  /** Base monthly price in USD. */
  monthlyPrice?: number;
  /** Highlight tier with Kinely accent frame and badge. */
  featured?: boolean;
  /** Primary action button text. */
  ctaLabel?: string;
  /** Optional custom feature checklist items. */
  features?: string[];
  onAction?: (cycle: "monthly" | "annual") => void;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_FEATURES = [
  "72 self-contained TSX components",
  "Dark, light & 390px verified",
  "MIT + Commons commercial use",
];

/**
 * PricingCard — editorial tier card with an interactive monthly/annual
 * billing toggle (-20% annual), tabular price transition, checklist,
 * and featured lime highlight state.
 */
export function PricingCard({
  plan = "Pro Studio",
  monthlyPrice = 29,
  featured = true,
  ctaLabel = "Start building",
  features = DEFAULT_FEATURES,
  onAction,
  className,
  style,
}: PricingCardProps) {
  const [annual, setAnnual] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const safeMonthly = Math.max(0, Number.isFinite(monthlyPrice) ? Math.round(monthlyPrice) : 29);
  const price = annual ? Math.round(safeMonthly * 0.8) : safeMonthly;
  const list = features && features.length > 0 ? features : DEFAULT_FEATURES;

  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 380,
        margin: "0 auto",
        padding: "20px 22px",
        borderRadius: 18,
        border: featured
          ? "1.5px solid var(--accent-ink, var(--kinely-accent, #bef264))"
          : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: featured
          ? "linear-gradient(160deg, var(--chip, rgba(190,242,100,0.1)), color-mix(in srgb, currentColor 3%, transparent))"
          : "color-mix(in srgb, currentColor 4%, transparent)",
        boxShadow: featured ? "5px 5px 0 var(--chip, rgba(190,242,100,0.12))" : undefined,
        textAlign: "left",
        ...style,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div>
          {featured ? (
            <span
              style={{
                display: "inline-block",
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                marginBottom: 2,
              }}
            >
              ★ RECOMMENDED
            </span>
          ) : null}
          <h3 style={{ margin: 0, fontSize: 19, lineHeight: 1.2 }}>{plan}</h3>
        </div>

        {/* Interactive Monthly / Annual billing pill */}
        <button
          type="button"
          role="switch"
          aria-checked={annual}
          aria-label="Toggle annual billing (-20%)"
          onClick={() => setAnnual((a) => !a)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 10px",
            borderRadius: 999,
            border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
            background: "color-mix(in srgb, currentColor 5%, transparent)",
            color: "inherit",
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 11,
            cursor: "pointer",
            outlineOffset: 2,
          }}
        >
          <span style={{ opacity: annual ? 0.55 : 1, fontWeight: annual ? 500 : 700 }}>MO</span>
          <span style={{ opacity: 0.35 }}>/</span>
          <span
            style={{
              color: annual ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
              opacity: annual ? 1 : 0.6,
              fontWeight: annual ? 700 : 500,
            }}
          >
            YR -20%
          </span>
        </button>
      </div>

      {/* Tabular price row */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "14px 0 14px" }}>
        <strong
          style={{
            fontSize: 36,
            fontWeight: 820,
            letterSpacing: "-0.035em",
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
            transition: reduced ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          ${price}
        </strong>
        <span style={{ fontSize: 13.5, opacity: 0.65 }}>/ month {annual ? "(billed yearly)" : ""}</span>
      </div>

      {/* Checklist */}
      <ul
        style={{
          listStyle: "none",
          margin: "0 0 16px",
          padding: 0,
          display: "grid",
          gap: 8,
          fontSize: 13.5,
        }}
      >
        {list.map((item, i) => (
          <li key={i} style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <span
              aria-hidden="true"
              style={{
                width: 17,
                height: 17,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                background: "var(--chip, rgba(190,242,100,0.14))",
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                fontSize: 11,
                fontWeight: 800,
                flex: "none",
              }}
            >
              ✓
            </span>
            <span style={{ opacity: 0.86 }}>{item}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onAction?.(annual ? "annual" : "monthly")}
        style={{
          width: "100%",
          padding: "11px 18px",
          borderRadius: 999,
          border: featured ? "1px solid transparent" : "1px solid color-mix(in srgb, currentColor 24%, transparent)",
          background: featured ? "var(--kinely-accent, #bef264)" : "transparent",
          color: featured ? "var(--kinely-on-accent, #16200a)" : "inherit",
          font: "inherit",
          fontWeight: 700,
          fontSize: 14.5,
          cursor: "pointer",
          outlineOffset: 3,
          transition: reduced ? "none" : "transform 160ms ease",
        }}
      >
        {ctaLabel || "Select plan"}
      </button>
    </div>
  );
}

export default PricingCard;
