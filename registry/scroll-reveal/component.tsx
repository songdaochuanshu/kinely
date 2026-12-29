import { useEffect, useRef, useState } from "react";

export interface ScrollRevealProps {
  children: React.ReactNode;
  /** Rise distance in px. */
  offset?: number;
  /** Delay before revealing, ms. */
  delay?: number;
  /** Reveal every time it enters, instead of once. */
  repeat?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ScrollReveal — wraps any content and eases it up into place as it
 * enters the viewport. Transform + opacity only; content is never
 * hidden from assistive tech, and reduced-motion shows it in place.
 */
export function ScrollReveal({
  children,
  offset = 28,
  delay = 0,
  repeat = false,
  className,
  style,
}: ScrollRevealProps) {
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
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (!repeat) io.disconnect();
        } else if (repeat) {
          setShown(false);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [repeat]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown || reduced ? "translateY(0)" : `translateY(${offset}px)`,
        transition: reduced
          ? "none"
          : `opacity 800ms ease ${delay}ms, transform 800ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        willChange: shown ? "auto" : "opacity, transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default ScrollReveal;
