import { useEffect, useRef, useState } from "react";

export interface SplitFlipTextProps {
  /** Display phrase whose characters flip into place. */
  text?: string;
  /** Delay between consecutive characters in ms. */
  stagger?: number;
  /** Flip settle duration per character in ms. */
  duration?: number;
  /** Replay every time the phrase scrolls back into view. */
  repeat?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * SplitFlipText — mechanical character-by-character 3D X-axis flip
 * entrance triggered on viewport entry. Preserves natural word wrapping,
 * exposes clean accessible text, and renders flat under reduced motion.
 */
export function SplitFlipText({
  text = "ENGINEERED FOR FEEL",
  stagger = 35,
  duration = 520,
  repeat = false,
  className,
  style,
}: SplitFlipTextProps) {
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
  const safeStagger = Math.max(0, Math.min(200, Number.isFinite(stagger) ? stagger : 35));
  const safeDur = Math.max(120, Math.min(1800, Number.isFinite(duration) ? duration : 520));
  const words = safeText.split(" ");

  let charIndex = 0;

  return (
    <span
      ref={ref}
      className={className}
      aria-label={safeText}
      style={{
        display: "inline-block",
        perspective: 700,
        ...style,
      }}
    >
      {words.map((word, wi) => (
        <span
          key={`w-${wi}`}
          aria-hidden="true"
          style={{ display: "inline-block", whiteSpace: "nowrap" }}
        >
          {Array.from(word).map((ch, ci) => {
            const idx = charIndex++;
            const active = shown || reduced;
            return (
              <span
                key={`c-${ci}`}
                style={{
                  display: "inline-block",
                  transformOrigin: "50% 85%",
                  backfaceVisibility: "hidden",
                  opacity: active ? 1 : 0,
                  transform: active ? "rotateX(0deg) translateY(0)" : "rotateX(-88deg) translateY(-0.18em)",
                  transition: reduced
                    ? "none"
                    : `transform ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * safeStagger}ms, opacity ${Math.round(safeDur * 0.65)}ms ease ${idx * safeStagger}ms`,
                  willChange: active ? "auto" : "transform, opacity",
                }}
              >
                {ch}
              </span>
            );
          })}
          {wi < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}

export default SplitFlipText;
