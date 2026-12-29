import { Children, useEffect, useRef, useState } from "react";

export interface FadeInUpProps {
  /** Initial downward offset in px. */
  distance?: number;
  /** Stagger delay between child items in ms. */
  stagger?: number;
  /** Transition duration per item in ms. */
  duration?: number;
  /** Re-trigger every time the container scrolls back into view. */
  repeat?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_ROWS = [
  { code: "01", title: "Transform-only entrance", note: "Zero layout reflow" },
  { code: "02", title: "Staggered child cadence", note: "Configurable per-row delay" },
  { code: "03", title: "Reduced-motion ready", note: "Renders in place immediately" },
];

/**
 * FadeInUp — staggered scroll-entrance group container that eases each
 * child upward into place sequentially on viewport entry. Renders
 * built-in editorial spec rows when `children` is omitted; instant in
 * place under prefers-reduced-motion.
 */
export function FadeInUp({
  distance = 22,
  stagger = 90,
  duration = 650,
  repeat = false,
  children,
  className,
  style,
}: FadeInUpProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setShown(true);
      return;
    }
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setShown(true);
    };
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setShown(true);
            if (!repeat) io?.disconnect();
          } else if (repeat) {
            setShown(false);
          }
        },
        { threshold: 0.18 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, [repeat]);

  const safeDist = Math.max(0, Math.min(80, Number.isFinite(distance) ? distance : 22));
  const safeStagger = Math.max(0, Math.min(400, Number.isFinite(stagger) ? stagger : 90));
  const safeDur = Math.max(150, Math.min(2000, Number.isFinite(duration) ? duration : 650));

  const nodes = children
    ? Children.toArray(children)
    : DEFAULT_ROWS.map((row) => (
        <div
          key={row.code}
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 12,
            padding: "11px 14px",
            borderRadius: 12,
            border: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
            background: "color-mix(in srgb, currentColor 4%, transparent)",
            textAlign: "left",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "baseline", gap: 10, minWidth: 0 }}>
            <span
              style={{
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11.5,
                fontWeight: 700,
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
              }}
            >
              {row.code}
            </span>
            <strong style={{ fontSize: 14.5 }}>{row.title}</strong>
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 11,
              opacity: 0.6,
              whiteSpace: "nowrap",
            }}
          >
            {row.note}
          </span>
        </div>
      ));

  const active = shown || reduced;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        display: "grid",
        gap: 8,
        width: "100%",
        maxWidth: 440,
        margin: "0 auto",
        ...style,
      }}
    >
      {nodes.map((node, i) => (
        <div
          key={i}
          style={{
            opacity: active ? 1 : 0,
            transform: active ? "translate3d(0, 0, 0)" : `translate3d(0, ${safeDist}px, 0)`,
            transition: reduced
              ? "none"
              : `opacity ${safeDur}ms ease ${i * safeStagger}ms, transform ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1) ${i * safeStagger}ms`,
            willChange: active ? "auto" : "opacity, transform",
          }}
        >
          {node}
        </div>
      ))}
    </div>
  );
}

export default FadeInUp;
