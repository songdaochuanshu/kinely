import { useCallback, useEffect, useRef, useState } from "react";

export interface StackedCardItem {
  id: string;
  tag: string;
  title: string;
  body: string;
}

export interface StackedCardsProps {
  /** Vertical offset step between stacked cards in px. */
  offset?: number;
  /** Scale decrement per card depth level. */
  scaleStep?: number;
  /** Auto-advance the deck on a timer (pauses offscreen and on hover/focus). */
  autoPlay?: boolean;
  /** Auto-advance interval in ms. */
  interval?: number;
  /** Optional custom card items. */
  cards?: StackedCardItem[];
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_CARDS: StackedCardItem[] = [
  {
    id: "01",
    tag: "01 // COPY TSX",
    title: "Code you actually own",
    body: "Every file is self-contained React + TypeScript with zero lock-in.",
  },
  {
    id: "02",
    tag: "02 // ACCESSIBLE",
    title: "Keyboard & reduced motion",
    body: "Arrow keys step the deck; reduced-motion users see instant swaps.",
  },
  {
    id: "03",
    tag: "03 // OFFSCREEN",
    title: "Idle-aware playback",
    body: "Timers and frame loops pause automatically when scrolled out of sight.",
  },
  {
    id: "04",
    tag: "04 // THEMED",
    title: "Dark forest & warm paper",
    body: "Tuned contrast tokens keep every card crisp in dark and light mode.",
  },
];

/**
 * StackedCards — layered card deck where clicking, pressing arrow keys,
 * or auto-play cycles the top card to the rear while the deck rises
 * smoothly forward. Pauses auto-play offscreen, on hover/focus, and
 * under prefers-reduced-motion.
 */
export function StackedCards({
  offset = 12,
  scaleStep = 0.05,
  autoPlay = false,
  interval = 3200,
  cards = DEFAULT_CARDS,
  className,
  style,
}: StackedCardsProps) {
  const safeCards = cards && cards.length > 0 ? cards : DEFAULT_CARDS;
  const count = safeCards.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setActive((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    setActive((i) => i % count);
  }, [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => setVisible(entry.isIntersecting),
        { threshold: 0.15 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!autoPlay || reduced || paused || !visible || !tabVisible || count <= 1) return;
    const ms = Math.max(800, Number.isFinite(interval) ? interval : 3200);
    const t = window.setInterval(next, ms);
    return () => window.clearInterval(t);
  }, [autoPlay, reduced, paused, visible, tabVisible, interval, count, next]);

  const safeOffset = Math.max(0, Math.min(28, Number.isFinite(offset) ? offset : 12));
  const safeScale = Math.max(0, Math.min(0.14, Number.isFinite(scaleStep) ? scaleStep : 0.05));
  const visibleLayers = Math.min(count, 4);
  const deckHeight = 148 + (visibleLayers - 1) * safeOffset;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  return (
    <div
      ref={rootRef}
      className={className}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={{
        width: "100%",
        maxWidth: 400,
        margin: "0 auto",
        ...style,
      }}
    >
      <div
        role="region"
        aria-label="Stacked card deck"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onClick={next}
        style={{
          position: "relative",
          height: deckHeight,
          cursor: count > 1 ? "pointer" : "default",
          outlineOffset: 6,
          borderRadius: 18,
          userSelect: "none",
        }}
      >
        {safeCards.map((card, i) => {
          const depth = (i - active + count) % count;
          const hidden = depth >= visibleLayers;
          const scale = Math.max(0.72, 1 - depth * safeScale);
          const ty = depth * safeOffset;
          const rot = depth === 0 ? 0 : depth % 2 === 1 ? 1.4 : -1.4;
          const zIndex = count - depth;
          const opacity = hidden ? 0 : Math.max(0.45, 1 - depth * 0.18);

          return (
            <div
              key={card.id}
              aria-hidden={depth !== 0}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                minHeight: 140,
                padding: "20px 22px",
                borderRadius: 16,
                border:
                  depth === 0
                    ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
                    : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
                background: "var(--surface, #141b13)",
                boxShadow:
                  depth === 0
                    ? "0 14px 30px rgba(0, 0, 0, 0.22)"
                    : "0 4px 12px rgba(0, 0, 0, 0.12)",
                zIndex,
                opacity,
                transformOrigin: "50% 0%",
                transform: `translateY(${ty}px) scale(${scale}) rotate(${rot}deg)`,
                transition: reduced
                  ? "none"
                  : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease, border-color 280ms ease",
                textAlign: "left",
                pointerEvents: depth === 0 ? "auto" : "none",
              }}
            >
              <span
                style={{
                  display: "block",
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 11,
                  letterSpacing: "0.12em",
                  color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                  marginBottom: 8,
                }}
              >
                {card.tag}
              </span>
              <h3 style={{ margin: "0 0 6px", fontSize: 18, lineHeight: 1.25 }}>{card.title}</h3>
              <p style={{ margin: 0, opacity: 0.74, fontSize: 13.5, lineHeight: 1.5 }}>{card.body}</p>
            </div>
          );
        })}
      </div>

      {count > 1 ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 10,
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 12,
          }}
        >
          <span style={{ opacity: 0.7 }}>
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous card"
              style={{
                border: "1px solid color-mix(in srgb, currentColor 22%, transparent)",
                background: "transparent",
                color: "inherit",
                borderRadius: 999,
                padding: "3px 10px",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              ←
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next card"
              style={{
                border: "1px solid color-mix(in srgb, currentColor 22%, transparent)",
                background: "transparent",
                color: "inherit",
                borderRadius: 999,
                padding: "3px 10px",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default StackedCards;
