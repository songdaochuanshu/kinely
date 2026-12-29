import { useEffect, useRef, useState } from "react";

export type ShineButtonVariant = "accent" | "dark";

export interface ShineButtonProps {
  /** Button label text. */
  label?: string;
  /** Sweep a subtle specular ribbon periodically while visible. */
  autoShine?: boolean;
  /** Interval between periodic sweeps in ms. */
  interval?: number;
  /** Surface color style. */
  variant?: ShineButtonVariant;
  href?: string;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-shine-pass {
  0% { transform: translateX(-160%) skewX(-22deg); }
  32%, 100% { transform: translateX(260%) skewX(-22deg); }
}
@keyframes kn-shine-hover {
  from { transform: translateX(-160%) skewX(-22deg); }
  to { transform: translateX(260%) skewX(-22deg); }
}
@media (prefers-reduced-motion: reduce) {
  .kn-shine-band { display: none !important; }
}
`;

/**
 * ShineButton — high-contrast CTA pill swept by an angled specular
 * light ribbon on hover/focus and optionally on a calm periodic loop.
 * Pauses offscreen and hides motion under prefers-reduced-motion.
 */
export function ShineButton({
  label = "Copy component",
  autoShine = true,
  interval = 3400,
  variant = "accent",
  href,
  onClick,
  className,
  style,
}: ShineButtonProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [sweepTick, setSweepTick] = useState(0);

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

  const safeInterval = Math.max(1200, Math.min(10000, Number.isFinite(interval) ? interval : 3400));
  const running = !reduced && visible && tabVisible;

  const isAccent = variant === "accent";
  const shared: React.CSSProperties = {
    position: "relative",
    overflow: "hidden",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "13px 28px",
    borderRadius: 999,
    border: isAccent
      ? "1px solid transparent"
      : "1px solid color-mix(in srgb, var(--accent-ink, #bef264) 45%, transparent)",
    background: isAccent ? "var(--kinely-accent, #bef264)" : "var(--surface, #141b13)",
    color: isAccent ? "var(--kinely-on-accent, #16200a)" : "var(--ink, inherit)",
    font: "inherit",
    fontWeight: 700,
    fontSize: 15.5,
    textDecoration: "none",
    cursor: "pointer",
    outlineOffset: 3,
    ...style,
  };

  const triggerHoverSweep = () => {
    if (!reduced) setSweepTick((n) => n + 1);
  };

  const sheenColor = isAccent
    ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.68), transparent)"
    : "linear-gradient(90deg, transparent, rgba(190,242,100,0.42), transparent)";

  const inner = (
    <>
      <style>{KEYFRAMES}</style>
      {/* Periodic idle shine */}
      {autoShine && !reduced ? (
        <span
          aria-hidden="true"
          className="kn-shine-band"
          style={{
            position: "absolute",
            top: -8,
            bottom: -8,
            left: 0,
            width: "46%",
            background: sheenColor,
            pointerEvents: "none",
            animation: `kn-shine-pass ${safeInterval}ms ease-in-out infinite`,
            animationPlayState: running ? "running" : "paused",
          }}
        />
      ) : null}
      {/* On-demand hover/focus shine */}
      {sweepTick > 0 && !reduced ? (
        <span
          key={sweepTick}
          aria-hidden="true"
          className="kn-shine-band"
          style={{
            position: "absolute",
            top: -8,
            bottom: -8,
            left: 0,
            width: "52%",
            background: sheenColor,
            pointerEvents: "none",
            animation: "kn-shine-hover 620ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
          }}
        />
      ) : null}
      <span style={{ position: "relative", zIndex: 1 }}>{label || "Action"}</span>
    </>
  );

  const handlers = {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "touch") triggerHoverSweep();
    },
    onFocus: triggerHoverSweep,
  };

  return href ? (
    <a
      ref={ref as React.RefObject<HTMLAnchorElement>}
      href={href}
      onClick={onClick}
      className={className}
      style={shared}
      {...handlers}
    >
      {inner}
    </a>
  ) : (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      className={className}
      style={shared}
      {...handlers}
    >
      {inner}
    </button>
  );
}

export default ShineButton;
