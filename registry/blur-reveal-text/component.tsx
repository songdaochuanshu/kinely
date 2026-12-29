import { useEffect, useRef, useState } from "react";

export interface BlurRevealTextProps {
  text: string;
  /** Delay before the first word starts, ms. */
  delay?: number;
  /** Extra delay per word, ms. */
  stagger?: number;
  /** Starting blur radius, px. */
  blur?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * BlurRevealText — words resolve out of blur and rise into place,
 * once, when scrolled into view. Screen readers get the plain text;
 * reduced-motion users get it instantly with no transform.
 */
export function BlurRevealText({
  text,
  delay = 0,
  stagger = 70,
  blur = 12,
  className,
  style,
}: BlurRevealTextProps) {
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
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span ref={ref} className={className} style={style} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            opacity: shown ? 1 : 0,
            filter: shown || reduced ? "blur(0px)" : `blur(${blur}px)`,
            transform: shown || reduced ? "translateY(0)" : "translateY(0.35em)",
            transition: reduced
              ? "none"
              : `opacity 700ms ease ${delay + i * stagger}ms, filter 700ms ease ${delay + i * stagger}ms, transform 700ms cubic-bezier(0.22,1,0.36,1) ${delay + i * stagger}ms`,
            willChange: shown ? "auto" : "opacity, filter, transform",
          }}
        >
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

export default BlurRevealText;
