import { useEffect, useRef, useState } from "react";

export interface StickyStackItem {
  id: string;
  step: string;
  title: string;
  body: string;
}

export interface StickyStackProps {
  /** Vertical offset step between pinned cards in px. */
  stepOffset?: number;
  /** Scale compression for cards buried deeper in the stack. */
  scaleStep?: number;
  /** Scroll container height in px. Pass 0 to use document scroll. */
  viewportHeight?: number;
  /** Custom stacked sections. */
  items?: StickyStackItem[];
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_ITEMS: StickyStackItem[] = [
  {
    id: "01",
    step: "01 // STRUCTURE",
    title: "Sticky stepped cadence",
    body: "Each chapter pins to the top rail while the next section glides smoothly over it.",
  },
  {
    id: "02",
    step: "02 // DEPTH",
    title: "Subtle depth compression",
    body: "Pinned cards scale down gently as newer sections take focus—no jarring jumps.",
  },
  {
    id: "03",
    step: "03 // KEYBOARD",
    title: "Scrollable by wheel or keys",
    body: "Focus this frame and use Up/Down arrows or PageDown to inspect each pinned card.",
  },
  {
    id: "04",
    step: "04 // OWNERSHIP",
    title: "Pure CSS sticky + rAF",
    body: "Zero scroll-jacking libraries. Works inside a card container or across a full page.",
  },
];

/**
 * StickyStack — scroll-driven sticky section stack that pins each
 * chapter in a stepped cascade and compresses covered cards gently.
 * Focusable for keyboard scrolling; pauses listeners offscreen and
 * skips scale motion under prefers-reduced-motion.
 */
export function StickyStack({
  stepOffset = 14,
  scaleStep = 0.04,
  viewportHeight = 220,
  items = DEFAULT_ITEMS,
  className,
  style,
}: StickyStackProps) {
  const safeItems = items && items.length > 0 ? items : DEFAULT_ITEMS;
  const hostRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0); // 0..(n-1)
  const [reduced, setReduced] = useState(false);

  const safeOffset = Math.max(4, Math.min(32, Number.isFinite(stepOffset) ? stepOffset : 14));
  const safeScale = Math.max(0, Math.min(0.1, Number.isFinite(scaleStep) ? scaleStep : 0.04));
  const safeHeight = Math.max(0, Math.min(520, Number.isFinite(viewportHeight) ? viewportHeight : 220));
  const internalScroll = safeHeight > 0;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const el = hostRef.current;
    if (!el) return () => mq.removeEventListener("change", onMotion);

    let raf = 0;
    let active = false;

    const update = () => {
      raf = 0;
      const steps = Math.max(1, safeItems.length - 1);
      if (internalScroll) {
        const max = el.scrollHeight - el.clientHeight;
        const frac = max > 0 ? Math.max(0, Math.min(1, el.scrollTop / max)) : 0;
        setScrollProgress(frac * steps);
      } else {
        const rect = el.getBoundingClientRect();
        const max = Math.max(1, rect.height - window.innerHeight * 0.5);
        const frac = Math.max(0, Math.min(1, -rect.top / max));
        setScrollProgress(frac * steps);
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    const target: EventTarget = internalScroll ? el : window;
    const attach = () => {
      if (active) return;
      active = true;
      target.addEventListener("scroll", schedule, { passive: true });
      update();
    };
    const detach = () => {
      if (!active) return;
      active = false;
      target.removeEventListener("scroll", schedule);
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) attach();
        else detach();
      },
      { threshold: 0.02 },
    );
    io.observe(el);

    return () => {
      detach();
      io.disconnect();
      mq.removeEventListener("change", onMotion);
    };
  }, [internalScroll, safeItems.length]);

  return (
    <div
      ref={hostRef}
      className={className}
      tabIndex={internalScroll ? 0 : undefined}
      role="region"
      aria-label="Sticky stacked sections"
      style={{
        position: "relative",
        width: "100%",
        height: internalScroll ? safeHeight : "auto",
        overflowY: internalScroll ? "auto" : "visible",
        borderRadius: internalScroll ? 16 : 0,
        border: internalScroll ? "1px solid color-mix(in srgb, currentColor 18%, transparent)" : undefined,
        padding: internalScroll ? "14px 14px 28px" : 0,
        background: internalScroll ? "color-mix(in srgb, currentColor 3%, transparent)" : "transparent",
        outlineOffset: 4,
        ...style,
      }}
    >
      <div style={{ display: "grid", gap: internalScroll ? 54 : 36 }}>
        {safeItems.map((item, i) => {
          const buried = Math.max(0, scrollProgress - i);
          const scale = reduced ? 1 : Math.max(0.84, 1 - buried * safeScale);
          const opacity = reduced ? 1 : Math.max(0.55, 1 - buried * 0.14);

          return (
            <article
              key={item.id}
              style={{
                position: "sticky",
                top: i * safeOffset,
                zIndex: i + 1,
                borderRadius: 14,
                padding: "16px 18px",
                border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
                background: "var(--surface, #141b13)",
                boxShadow: "0 10px 24px rgba(0, 0, 0, 0.16)",
                transformOrigin: "50% 0%",
                transform: `scale(${scale.toFixed(3)})`,
                opacity: Number(opacity.toFixed(2)),
                transition: reduced ? "none" : "transform 110ms linear, opacity 110ms linear",
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                    fontSize: 11,
                    letterSpacing: "0.12em",
                    color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                  }}
                >
                  {item.step}
                </span>
                {i === 0 && internalScroll ? (
                  <span
                    style={{
                      fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                      fontSize: 10.5,
                      opacity: 0.55,
                    }}
                  >
                    SCROLL ↓
                  </span>
                ) : null}
              </div>
              <h3 style={{ margin: "6px 0 4px", fontSize: 17, lineHeight: 1.25 }}>{item.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, opacity: 0.74, lineHeight: 1.48 }}>{item.body}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default StickyStack;
