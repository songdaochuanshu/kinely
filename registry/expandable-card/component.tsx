import { useId, useState } from "react";
import type { CSSProperties } from "react";

export interface ExpandableCardProps {
  /** Main heading shown whether the card is open or closed. */
  title?: string;
  /** Short always-visible introduction beneath the heading. */
  summary?: string;
  /** Supporting content revealed when the card is expanded. */
  detail?: string;
  /** Whether the detail area starts expanded. */
  initiallyOpen?: boolean;
  /** Optional additional class name for the card root. */
  className?: string;
  /** Optional inline styles applied to the card root. */
  style?: CSSProperties;
}

const QUICK_CHECKS = ["Overview", "Helpful context", "Next step"];

/**
 * ExpandableCard — an always-visible category summary with a concise,
 * user-controlled details panel. The disclosure changes instantly and uses
 * native button semantics; it has no automatic or decorative motion.
 */
export function ExpandableCard({
  title = "Explore this category",
  summary = "Open this card for a little more detail.",
  detail = "Use this space to share the information that matters.",
  initiallyOpen = false,
  className = "",
  style,
}: ExpandableCardProps) {
  const generatedId = useId();
  const buttonId = `kinely-expandable-card-${generatedId}-button`;
  const panelId = `kinely-expandable-card-${generatedId}-panel`;
  const [isOpen, setIsOpen] = useState(initiallyOpen);

  return (
    <article
      className={`kinely-expandable-card-v1${className ? ` ${className}` : ""}`}
      style={style}
    >
      <style>{`
        .kinely-expandable-card-v1 {
          box-sizing: border-box;
          width: 100%;
          min-width: 0;
          overflow: hidden;
          border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
          border-radius: 18px;
          color: var(--kinely-foreground, currentColor);
          background: var(--kinely-surface, color-mix(in srgb, currentColor 4%, transparent));
          text-align: left;
        }
        .kinely-expandable-card-v1 *,
        .kinely-expandable-card-v1 *::before,
        .kinely-expandable-card-v1 *::after {
          box-sizing: border-box;
        }
        .kinely-expandable-card-v1__trigger {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: center;
          gap: 14px;
          width: 100%;
          min-height: 76px;
          padding: 17px 19px;
          border: 0;
          color: inherit;
          background: transparent;
          font: inherit;
          text-align: left;
          cursor: pointer;
        }
        .kinely-expandable-card-v1__trigger:hover {
          background: color-mix(in srgb, currentColor 4%, transparent);
        }
        .kinely-expandable-card-v1__trigger:focus-visible {
          position: relative;
          z-index: 1;
          outline: 3px solid var(--kinely-accent, #78a52a);
          outline-offset: -4px;
          border-radius: 12px;
        }
        .kinely-expandable-card-v1__copy {
          display: grid;
          min-width: 0;
          gap: 5px;
        }
        .kinely-expandable-card-v1__title {
          margin: 0;
          font-size: 16px;
          font-weight: 720;
          line-height: 1.25;
          letter-spacing: -0.015em;
          overflow-wrap: anywhere;
        }
        .kinely-expandable-card-v1__summary {
          margin: 0;
          color: color-mix(in srgb, currentColor 72%, transparent);
          font-size: 13px;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }
        .kinely-expandable-card-v1__indicator {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          flex: none;
          border: 1px solid color-mix(in srgb, currentColor 17%, transparent);
          border-radius: 50%;
          color: var(--kinely-accent, currentColor);
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 19px;
          font-weight: 500;
          line-height: 1;
        }
        .kinely-expandable-card-v1__panel {
          padding: 0 19px 18px;
          border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
        }
        .kinely-expandable-card-v1__detail {
          margin: 14px 0;
          color: color-mix(in srgb, currentColor 82%, transparent);
          font-size: 13.5px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }
        .kinely-expandable-card-v1__checklist-label {
          margin: 0 0 8px;
          color: color-mix(in srgb, currentColor 56%, transparent);
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
        .kinely-expandable-card-v1__checklist {
          display: flex;
          flex-wrap: wrap;
          gap: 7px 16px;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .kinely-expandable-card-v1__check {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: color-mix(in srgb, currentColor 78%, transparent);
          font-size: 11.5px;
          line-height: 1.5;
        }
        .kinely-expandable-card-v1__checkmark {
          color: var(--kinely-accent, #78a52a);
          font-size: 12px;
          font-weight: 800;
        }
        @media (max-width: 420px) {
          .kinely-expandable-card-v1 { border-radius: 15px; }
          .kinely-expandable-card-v1__trigger { min-height: 72px; padding: 15px; gap: 10px; }
          .kinely-expandable-card-v1__panel { padding: 0 15px 16px; }
          .kinely-expandable-card-v1__checklist { gap: 6px 12px; }
        }
      `}</style>
      <button
        id={buttonId}
        type="button"
        className="kinely-expandable-card-v1__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="kinely-expandable-card-v1__copy">
          <span className="kinely-expandable-card-v1__title">{title}</span>
          <span className="kinely-expandable-card-v1__summary">{summary}</span>
        </span>
        <span className="kinely-expandable-card-v1__indicator" aria-hidden="true">
          {isOpen ? "−" : "+"}
        </span>
      </button>
      <div
        id={panelId}
        className="kinely-expandable-card-v1__panel"
        role="region"
        aria-labelledby={buttonId}
        hidden={!isOpen}
      >
        <p className="kinely-expandable-card-v1__detail">{detail}</p>
        <p className="kinely-expandable-card-v1__checklist-label">A quick checklist</p>
        <ul className="kinely-expandable-card-v1__checklist">
          {QUICK_CHECKS.map((item) => (
            <li className="kinely-expandable-card-v1__check" key={item}>
              <span className="kinely-expandable-card-v1__checkmark" aria-hidden="true">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default ExpandableCard;
