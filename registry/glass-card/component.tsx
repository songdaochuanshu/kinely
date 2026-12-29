import type { CSSProperties } from "react";

export interface GlassCardProps {
  /** Short category label displayed above the title. */
  eyebrow?: string;
  /** Primary heading for the card. */
  title?: string;
  /** Supporting explanatory text. */
  description?: string;
  /** Optional static action label; it does not create an interactive control. */
  action?: string;
  /** Optional class applied to the card. */
  className?: string;
  /** Optional inline style overrides. */
  style?: CSSProperties;
}

/**
 * GlassCard — a quiet content card with a translucent, layered surface and
 * subtle luminous edge. Its optional action is a label only, not a control.
 */
export function GlassCard({
  eyebrow = "FEATURED CATEGORY",
  title = "Thoughtful by design",
  description = "A clear, considered space for the ideas and details that matter.",
  action = "",
  className = "",
  style = {},
}: GlassCardProps) {
  const classes = ["kn-glass-card", className].filter(Boolean).join(" ");

  return (
    <>
      <style>{`
        .kn-glass-card {
          --kn-gc-surface: rgba(19, 27, 37, 0.76);
          --kn-gc-edge-a: rgba(225, 255, 236, 0.66);
          --kn-gc-edge-b: rgba(157, 211, 255, 0.22);
          --kn-gc-glow: rgba(173, 243, 197, 0.14);
          box-sizing: border-box;
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          width: 100%;
          max-width: 440px;
          min-width: 0;
          margin-inline: auto;
          padding: clamp(20px, 5.8vw, 30px);
          overflow: hidden;
          border: 1px solid rgba(211, 238, 232, 0.3);
          border-radius: 22px;
          color: inherit;
          background: var(--kn-gc-surface);
          box-shadow: 0 16px 44px rgba(6, 15, 24, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.15);
          -webkit-backdrop-filter: blur(16px) saturate(1.16);
          backdrop-filter: blur(16px) saturate(1.16);
          transition: transform 220ms cubic-bezier(0.2, 0.75, 0.25, 1), box-shadow 220ms ease;
        }
        .kn-glass-card::before {
          content: "";
          position: absolute;
          z-index: -1;
          inset: 0;
          pointer-events: none;
          border-radius: inherit;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.12), transparent 42%, rgba(175, 226, 255, 0.045));
        }
        .kn-glass-card__eyebrow {
          display: block;
          margin: 0 0 11px;
          color: inherit;
          font: 700 10px/1.3 ui-sans-serif, system-ui, sans-serif;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          opacity: 0.68;
        }
        .kn-glass-card__title {
          max-width: 100%;
          margin: 0;
          font: 650 clamp(22px, 6vw, 30px)/1.12 ui-sans-serif, system-ui, sans-serif;
          letter-spacing: -0.035em;
          overflow-wrap: anywhere;
        }
        .kn-glass-card__description {
          max-width: 52ch;
          margin: 12px 0 0;
          font: 400 14px/1.65 ui-sans-serif, system-ui, sans-serif;
          opacity: 0.76;
          overflow-wrap: anywhere;
        }
        .kn-glass-card__action {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-top: 22px;
          padding: 8px 11px;
          border: 1px solid rgba(220, 245, 235, 0.2);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.055);
          font: 650 11px/1.2 ui-sans-serif, system-ui, sans-serif;
          letter-spacing: 0.02em;
        }
        .kn-glass-card__arrow {
          display: inline-block;
          width: 12px;
          height: 12px;
          opacity: 0.78;
        }
        @supports (color: color-mix(in srgb, white 50%, transparent)) {
          .kn-glass-card {
            border-color: transparent;
            background:
              linear-gradient(var(--kn-gc-surface), var(--kn-gc-surface)) padding-box,
              linear-gradient(135deg,
                color-mix(in srgb, currentColor 32%, transparent),
                color-mix(in srgb, var(--kn-gc-edge-a) 76%, transparent),
                color-mix(in srgb, var(--kn-gc-edge-b) 68%, transparent),
                color-mix(in srgb, currentColor 13%, transparent)) border-box;
            box-shadow:
              0 16px 44px rgba(6, 15, 24, 0.16),
              0 0 24px color-mix(in srgb, var(--kn-gc-glow) 75%, transparent),
              inset 0 1px 0 color-mix(in srgb, white 18%, transparent);
          }
          .kn-glass-card__action {
            border-color: color-mix(in srgb, currentColor 16%, transparent);
            background: color-mix(in srgb, currentColor 5%, transparent);
          }
        }
        @media (hover: hover) and (pointer: fine) {
          .kn-glass-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 20px 50px rgba(6, 15, 24, 0.2), 0 0 28px var(--kn-gc-glow), inset 0 1px 0 rgba(255, 255, 255, 0.17);
          }
        }
        :root[data-theme="light"] .kn-glass-card,
        [data-theme="light"] .kn-glass-card,
        .theme-light .kn-glass-card,
        .kn-glass-card[data-surface="light"] {
          --kn-gc-surface: rgba(255, 255, 255, 0.78);
          --kn-gc-edge-a: rgba(91, 145, 117, 0.64);
          --kn-gc-edge-b: rgba(74, 125, 171, 0.24);
          --kn-gc-glow: rgba(91, 165, 121, 0.11);
          border-color: rgba(38, 77, 60, 0.2);
          box-shadow: 0 14px 38px rgba(36, 63, 51, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.86);
        }
        @media (prefers-color-scheme: light) {
          :root:not([data-theme="dark"]) .kn-glass-card {
            --kn-gc-surface: rgba(255, 255, 255, 0.78);
            --kn-gc-edge-a: rgba(91, 145, 117, 0.64);
            --kn-gc-edge-b: rgba(74, 125, 171, 0.24);
            --kn-gc-glow: rgba(91, 165, 121, 0.11);
            border-color: rgba(38, 77, 60, 0.2);
            box-shadow: 0 14px 38px rgba(36, 63, 51, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.86);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .kn-glass-card,
          .kn-glass-card:hover {
            transition: none;
            transform: none;
          }
        }
      `}</style>
      <article className={classes} style={style}>
        {eyebrow ? <span className="kn-glass-card__eyebrow">{eyebrow}</span> : null}
        <h3 className="kn-glass-card__title">{title}</h3>
        <p className="kn-glass-card__description">{description}</p>
        {action ? (
          <span className="kn-glass-card__action">
            <span>{action}</span>
            <svg className="kn-glass-card__arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3.25 8h9.5M8.5 3.75 12.75 8 8.5 12.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        ) : null}
      </article>
    </>
  );
}

export default GlassCard;
