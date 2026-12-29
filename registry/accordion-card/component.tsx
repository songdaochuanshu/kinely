import { useEffect, useState } from "react";

export interface AccordionEntry {
  id: string;
  question: string;
  answer: string;
}

export interface AccordionCardProps {
  /** Initially expanded item index (-1 for all closed). */
  defaultOpen?: number;
  /** Allow multiple rows to stay expanded simultaneously. */
  allowMultiple?: boolean;
  /** Tighter vertical spacing preset. */
  compact?: boolean;
  /** Optional custom accordion items. */
  items?: AccordionEntry[];
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_ITEMS: AccordionEntry[] = [
  {
    id: "deps",
    question: "Does Kinely add an animation runtime?",
    answer: "No. Every component uses standard React hooks, CSS, SVG, or Canvas 2D.",
  },
  {
    id: "a11y",
    question: "How are reduced motion and keyboard handled?",
    answer: "Each file checks prefers-reduced-motion and uses native focusable controls.",
  },
  {
    id: "license",
    question: "Can I ship these in commercial client work?",
    answer: "Yes—free for commercial apps and sites; just do not resell as a UI kit.",
  },
];

/**
 * AccordionCard — collapsible disclosure card animated smoothly via CSS
 * Grid 0fr -> 1fr row interpolation with rotating plus/cross glyph and
 * native button aria-expanded semantics.
 */
export function AccordionCard({
  defaultOpen = 0,
  allowMultiple = false,
  compact = false,
  items = DEFAULT_ITEMS,
  className,
  style,
}: AccordionCardProps) {
  const list = items && items.length > 0 ? items : DEFAULT_ITEMS;
  const initIdx = Math.round(Number.isFinite(defaultOpen) ? defaultOpen : 0);
  const [openSet, setOpenSet] = useState<number[]>(() =>
    initIdx >= 0 && initIdx < list.length ? [initIdx] : [],
  );
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setOpenSet(initIdx >= 0 && initIdx < list.length ? [initIdx] : []);
  }, [initIdx, list.length]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const toggle = (i: number) => {
    setOpenSet((prev) => {
      const has = prev.includes(i);
      if (allowMultiple) {
        return has ? prev.filter((x) => x !== i) : [...prev, i];
      }
      return has ? [] : [i];
    });
  };

  return (
    <div
      className={className}
      style={{
        width: "100%",
        maxWidth: 430,
        margin: "0 auto",
        borderRadius: 16,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        overflow: "hidden",
        textAlign: "left",
        ...style,
      }}
    >
      {list.map((entry, i) => {
        const isOpen = openSet.includes(i);
        const panelId = `kn-acc-p-${entry.id}-${i}`;
        return (
          <div
            key={entry.id}
            style={{
              borderTop: i === 0 ? 0 : "1px dashed color-mix(in srgb, currentColor 16%, transparent)",
            }}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(i)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: compact ? "11px 16px" : "14px 18px",
                border: 0,
                background: isOpen ? "var(--chip, color-mix(in srgb, currentColor 7%, transparent))" : "transparent",
                color: "inherit",
                font: "inherit",
                fontWeight: 680,
                fontSize: compact ? 13.5 : 14.5,
                textAlign: "left",
                cursor: "pointer",
                outlineOffset: -2,
              }}
            >
              <span>{entry.question}</span>
              <span
                aria-hidden="true"
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 16,
                  lineHeight: 1,
                  color: isOpen ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
                  opacity: isOpen ? 1 : 0.6,
                  transform: isOpen && !reduced ? "rotate(45deg)" : "rotate(0deg)",
                  transition: reduced ? "none" : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
                  flex: "none",
                }}
              >
                {isOpen && reduced ? "−" : "+"}
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-hidden={!isOpen}
              style={{
                display: "grid",
                gridTemplateRows: isOpen ? "1fr" : "0fr",
                transition: reduced ? "none" : "grid-template-rows 300ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <div style={{ overflow: "hidden" }}>
                <p
                  style={{
                    margin: 0,
                    padding: compact ? "8px 16px 12px" : "10px 18px 15px",
                    fontSize: 13.5,
                    lineHeight: 1.55,
                    opacity: 0.78,
                  }}
                >
                  {entry.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default AccordionCard;
