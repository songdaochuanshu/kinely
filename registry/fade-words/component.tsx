import { useEffect, useRef, useState } from "react";

export interface FadeWordsProps {
  /** Headline or sentence to reveal word-by-word. */
  text?: string;
  /** Delay between consecutive words in ms. */
  stagger?: number;
  /** Rise duration per word in ms. */
  duration?: number;
  /** Re-animate each time the element enters the viewport. */
  repeat?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * FadeWords — Swiss-style baseline-masked word entrance where each word
 * glides upward out of its own line mask with zero blur cost. Exposes
 * clean screen-reader text and renders immediately under reduced motion.
 */
export function FadeWords({
  text = "Every frame earns its place on screen",
  stagger = 65,
  duration = 580,
  repeat = false,
  className,
  style,
}: FadeWordsProps) {
  const ref = useRef<HTMLSpanElement>(null);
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
        { threshold: 0.25 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, [repeat]);

  const safeText = String(text ?? "");
  const words = safeText.split(/\s+/).filter(Boolean);
  const safeStagger = Math.max(0, Math.min(260, Number.isFinite(stagger) ? stagger : 65));
  const safeDur = Math.max(150, Math.min(1800, Number.isFinite(duration) ? duration : 580));
  const active = shown || reduced;

  return (
    <span ref={ref} className={className} aria-label={safeText} style={style}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "bottom",
            paddingBottom: "0.08em",
            marginBottom: "-0.08em",
          }}
        >
          <span
            style={{
              display: "inline-block",
              opacity: active ? 1 : 0,
              transform: active ? "translate3d(0, 0, 0)" : "translate3d(0, 105%, 0)",
              transition: reduced
                ? "none"
                : `transform ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1) ${i * safeStagger}ms, opacity ${Math.round(safeDur * 0.7)}ms ease ${i * safeStagger}ms`,
              willChange: active ? "auto" : "transform, opacity",
            }}
          >
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

export default FadeWords;
