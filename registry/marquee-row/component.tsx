import { useEffect, useMemo, useRef, useState } from "react";

export type MarqueeDirection = "left" | "right";

export interface MarqueeRowProps {
  /** Pipe-separated strip items (ignored when `itemList` is provided). */
  items?: string;
  /** Optional explicit list of strings. */
  itemList?: string[];
  /** Full loop duration in seconds. 0 = static row. */
  speed?: number;
  /** Scroll direction. */
  direction?: MarqueeDirection;
  /** Pause seamlessly when hovered or keyboard-focused. */
  pauseOnHover?: boolean;
  /** Gap between chips in px. */
  gap?: number;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-marquee-scroll {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .kn-marquee-track { animation: none !important; }
}
`;

/**
 * MarqueeRow — seamless infinite ticker row with edge fade masks and
 * Kinely mono chips. Pauses offscreen, when tab-hidden, and optionally
 * on hover/focus; falls back to a calm scrollable strip under
 * prefers-reduced-motion.
 */
export function MarqueeRow({
  items = "390px checked|Dark + light|Reduced motion|Offscreen pause|Zero deps|MIT + Commons",
  itemList,
  speed = 24,
  direction = "left",
  pauseOnHover = true,
  gap = 12,
  className,
  style,
}: MarqueeRowProps) {
  const tokens = useMemo(() => {
    if (itemList && itemList.length > 0) {
      return itemList.map((s) => String(s)).filter(Boolean);
    }
    const parsed = String(items ?? "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    return parsed.length > 0 ? parsed : ["Kinely", "Hand-tuned", "Self-contained"];
  }, [items, itemList]);

  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => setVisible(entry.isIntersecting),
        { threshold: 0.05 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 24);
  const safeGap = Math.max(4, Math.min(40, Number.isFinite(gap) ? gap : 12));
  const animate = !reduced && safeSpeed > 0;
  const running = animate && visible && tabVisible && !(pauseOnHover && hovered);

  const renderGroup = (ariaHidden: boolean) => (
    <div
      aria-hidden={ariaHidden}
      style={{
        display: "flex",
        alignItems: "center",
        gap: safeGap,
        paddingRight: safeGap,
        flexShrink: 0,
      }}
    >
      {tokens.map((tok, i) => (
        <span
          key={`${ariaHidden ? "b" : "a"}-${i}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 14px",
            borderRadius: 999,
            border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
            background: "color-mix(in srgb, currentColor 5%, transparent)",
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 12.5,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--accent-ink, var(--kinely-accent, #bef264))",
            }}
          />
          {tok}
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={ref}
      className={className}
      tabIndex={0}
      role="region"
      aria-label="Scrolling feature marquee"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        overflow: reduced ? "auto" : "hidden",
        maskImage: reduced
          ? undefined
          : "linear-gradient(to right, transparent, black 9%, black 91%, transparent)",
        WebkitMaskImage: reduced
          ? undefined
          : "linear-gradient(to right, transparent, black 9%, black 91%, transparent)",
        padding: "8px 0",
        outlineOffset: 4,
        borderRadius: 12,
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      {/* Hidden single-chip sizer reserves exact height without inflating grid min-content width */}
      {animate ? (
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "8px 14px",
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 12.5,
            lineHeight: 1.55,
            visibility: "hidden",
            pointerEvents: "none",
          }}
        >
          &nbsp;
        </span>
      ) : null}
      <div
        className="kn-marquee-track"
        style={{
          position: animate ? "absolute" : "relative",
          top: animate ? 8 : undefined,
          left: animate ? 0 : undefined,
          display: "flex",
          width: "max-content",
          animation: animate ? `kn-marquee-scroll ${safeSpeed}s linear infinite` : "none",
          animationDirection: direction === "right" ? "reverse" : "normal",
          animationPlayState: running ? "running" : "paused",
          willChange: animate ? "transform" : "auto",
        }}
      >
        {renderGroup(false)}
        {animate ? renderGroup(true) : null}
      </div>
    </div>
  );
}

export default MarqueeRow;
