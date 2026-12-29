import { useEffect, useRef, useState } from "react";

export interface HighlightSweepProps {
  /** Text preceding the highlighted span. */
  before?: string;
  /** Key phrase swept by the highlighter band. */
  highlight?: string;
  /** Text following the highlighted span. */
  after?: string;
  /** Marker sweep duration in ms. */
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * HighlightSweep — editorial phrase whose emphasized span is swept left
 * to right by a slanted Kinely acid-lime highlighter band on viewport
 * entry. Zero layout shift and instant highlight under reduced motion.
 */
export function HighlightSweep({
  before = "Ship motion that feels ",
  highlight = "hand-tuned",
  after = ", never canned.",
  duration = 680,
  className,
  style,
}: HighlightSweepProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [swept, setSwept] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setSwept(true);
      return;
    }
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setSwept(true);
    };
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setSwept(true);
            io?.disconnect();
          }
        },
        { threshold: 0.3 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, []);

  const safeDur = Math.max(150, Math.min(2200, Number.isFinite(duration) ? duration : 680));
  const active = swept || reduced;

  return (
    <span ref={ref} className={className} style={{ lineHeight: 1.35, ...style }}>
      {before}
      <mark
        style={{
          position: "relative",
          display: "inline-block",
          background: "transparent",
          color: active ? "var(--kinely-on-accent, #16200a)" : "inherit",
          padding: "0.02em 0.24em",
          margin: "0 0.04em",
          isolation: "isolate",
          transition: reduced ? "none" : `color ${Math.round(safeDur * 0.55)}ms ease ${Math.round(safeDur * 0.2)}ms`,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "0.06em -0.04em 0.04em",
            zIndex: -1,
            borderRadius: "0.2em",
            background: "var(--kinely-accent, #bef264)",
            transformOrigin: "0% 50%",
            transform: active ? "skewX(-6deg) scaleX(1)" : "skewX(-6deg) scaleX(0)",
            transition: reduced
              ? "none"
              : `transform ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            willChange: active ? "auto" : "transform",
          }}
        />
        {highlight || "\u00A0"}
      </mark>
      {after}
    </span>
  );
}

export default HighlightSweep;
