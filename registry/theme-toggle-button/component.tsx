import { useState, type CSSProperties } from "react";

export interface ThemeToggleButtonProps {
  /** Initial visual mode for this control; toggling never changes the document theme. */
  defaultTheme?: "light" | "dark";
  /** Visible state label used while the control is in light mode. */
  lightLabel?: string;
  /** Visible state label used while the control is in dark mode. */
  darkLabel?: string;
  /** Optional class name applied to the button. */
  className?: string;
  /** Inline style overrides for the button. */
  style?: CSSProperties;
}

const ROOT_CLASS = "kn-theme-toggle-button-v1";

/**
 * ThemeToggleButton — a compact, self-contained light/dark mode control with
 * a state preview. Its state is local to this component and does not alter the
 * surrounding page or document theme.
 */
export function ThemeToggleButton({
  defaultTheme = "light",
  lightLabel = "Light",
  darkLabel = "Dark",
  className = "",
  style = {},
}: ThemeToggleButtonProps) {
  const [theme, setTheme] = useState<"light" | "dark">(defaultTheme);
  const isDark = theme === "dark";
  const currentLabel = isDark ? darkLabel : lightLabel;
  const nextLabel = isDark ? lightLabel : darkLabel;

  return (
    <>
      <style>{`
        .${ROOT_CLASS} {
          box-sizing: border-box;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          max-width: 100%;
          min-height: 56px;
          padding: 9px 13px;
          border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
          border-radius: 14px;
          background: color-mix(in srgb, currentColor 4%, transparent);
          color: inherit;
          font: inherit;
          text-align: left;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 180ms ease, border-color 180ms ease;
        }
        .${ROOT_CLASS}:hover {
          background: color-mix(in srgb, currentColor 7%, transparent);
          border-color: color-mix(in srgb, currentColor 34%, transparent);
        }
        .${ROOT_CLASS}:focus-visible {
          outline: 3px solid var(--kinely-accent, #84cc16);
          outline-offset: 3px;
        }
        .${ROOT_CLASS} .kn-theme-toggle-button-v1__preview {
          transition: background-color 180ms ease, color 180ms ease;
        }
        @media (prefers-reduced-motion: reduce) {
          .${ROOT_CLASS},
          .${ROOT_CLASS} .kn-theme-toggle-button-v1__preview {
            transition: none;
          }
        }
      `}</style>
      <button
        type="button"
        className={`${ROOT_CLASS}${className ? ` ${className}` : ""}`}
        style={style}
        aria-pressed={isDark}
        aria-label={`Theme: ${currentLabel}. Activate to switch to ${nextLabel} mode.`}
        onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
      >
        <span
          aria-hidden="true"
          style={{
            boxSizing: "border-box",
            width: 34,
            height: 34,
            display: "grid",
            placeItems: "center",
            flex: "0 0 34px",
            borderRadius: 10,
            color: isDark ? "#fde68a" : "#475569",
            background: isDark ? "#202b3b" : "#f1f5f9",
          }}
        >
          {isDark ? (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20.1 15.2A8.5 8.5 0 0 1 8.8 3.9 8.7 8.7 0 1 0 20.1 15.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="m16.9 4.2.4 1.2 1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4.4-1.2Z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}
        </span>

        <span style={{ display: "grid", gap: 3, minWidth: 0, flex: "1 1 auto" }}>
          <span style={{ fontSize: 13, lineHeight: 1.15, fontWeight: 700, overflowWrap: "anywhere" }}>
            {currentLabel}
          </span>
          <span style={{ fontSize: 11, lineHeight: 1.15, opacity: 0.68 }}>
            Appearance
          </span>
        </span>

        <span
          className="kn-theme-toggle-button-v1__preview"
          aria-hidden="true"
          style={{
            boxSizing: "border-box",
            width: 54,
            height: 34,
            flex: "0 0 54px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 4,
            padding: "5px 6px",
            borderRadius: 8,
            border: `1px solid ${isDark ? "#42516a" : "#d7dee8"}`,
            background: isDark ? "#121a27" : "#ffffff",
            color: isDark ? "#cbd5e1" : "#64748b",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: isDark ? "#a3e635" : "#84cc16" }} />
            <span style={{ width: 23, height: 3, borderRadius: 3, background: "currentColor", opacity: 0.72 }} />
          </span>
          <span style={{ width: 34, height: 3, borderRadius: 3, background: "currentColor", opacity: 0.38 }} />
        </span>
      </button>
    </>
  );
}

export default ThemeToggleButton;
