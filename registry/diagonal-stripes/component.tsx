import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface DiagonalStripesProps {
  /** Direction of the repeating diagonal bands, in degrees. */
  angle?: number;
  /** Distance between stripe repeats, in pixels. */
  gap?: number;
  /** Stripe layer strength, from 0 (invisible) to 1 (full strength). */
  opacity?: number;
  /** Time for one slow drift cycle, in seconds; 0 disables motion. */
  speed?: number;
  /** Enable gentle drift when motion is allowed. */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * DiagonalStripes — a CSS-gradient hero surface with offset stripe layers
 * and a soft accent glow. Its aspect ratio reserves space before paint;
 * motion is still for reduced-motion users and pauses while hidden/offscreen.
 */
export function DiagonalStripes({
  angle = 135,
  gap = 44,
  opacity = 0.24,
  speed = 34,
  animated = true,
  className = "",
  style = {},
}: DiagonalStripesProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);

  const safeAngle = Number.isFinite(angle) ? angle : 135;
  const safeGap = Math.max(8, Math.min(200, Number.isFinite(gap) ? gap : 44));
  const safeOpacity = Math.max(0, Math.min(1, Number.isFinite(opacity) ? opacity : 0.24));
  const safeSpeed = Math.max(0, Math.min(600, Number.isFinite(speed) ? speed : 34));
  const shouldAnimate = animated && safeSpeed > 0;

  useEffect(() => {
    const element = rootRef.current;
    if (!element || !shouldAnimate) {
      setMotionAllowed(false);
      return;
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    let inView = false;

    const syncMotion = () => {
      setMotionAllowed(!reduced && inView && !document.hidden);
    };
    const observer = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          inView = Boolean(entry?.isIntersecting);
          syncMotion();
        }, { threshold: 0 });

    if (observer) observer.observe(element);

    const onVisibility = () => syncMotion();
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      syncMotion();
    };

    document.addEventListener("visibilitychange", onVisibility);
    mq.addEventListener("change", onMotionChange);
    syncMotion();

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener("change", onMotionChange);
    };
  }, [shouldAnimate]);

  const layerStyle: CSSProperties = {
    position: "absolute",
    inset: "-12%",
    backgroundImage:
      "repeating-linear-gradient(var(--kn-diagonal-stripes-angle), transparent 0 calc(var(--kn-diagonal-stripes-gap) * 0.68), color-mix(in srgb, currentColor 52%, transparent) calc(var(--kn-diagonal-stripes-gap) * 0.68) calc(var(--kn-diagonal-stripes-gap) * 0.82), transparent calc(var(--kn-diagonal-stripes-gap) * 0.82) var(--kn-diagonal-stripes-gap))",
    pointerEvents: "none",
    willChange: motionAllowed ? "transform" : "auto",
  };

  return (
    <div
      ref={rootRef}
      className={`kn-diagonal-stripes${className ? ` ${className}` : ""}`}
      aria-hidden="true"
      style={{
        position: "relative",
        display: "block",
        width: "100%",
        aspectRatio: "16 / 7",
        minHeight: 180,
        maxHeight: 420,
        overflow: "hidden",
        isolation: "isolate",
        borderRadius: 24,
        color: "var(--kinely-accent, currentColor)",
        backgroundColor: "color-mix(in srgb, currentColor 3%, transparent)",
        "--kn-diagonal-stripes-angle": `${safeAngle}deg`,
        "--kn-diagonal-stripes-gap": `${safeGap}px`,
        ...style,
      } as CSSProperties}
    >
      <style>{`
        @keyframes knDiagonalStripesDriftFront {
          from { transform: translate3d(-8px, -5px, 0); }
          to { transform: translate3d(8px, 5px, 0); }
        }
        @keyframes knDiagonalStripesDriftBack {
          from { transform: translate3d(7px, 5px, 0); }
          to { transform: translate3d(-7px, -5px, 0); }
        }
      `}</style>
      <div
        style={{
          ...layerStyle,
          opacity: safeOpacity,
          backgroundPosition: "0 0",
          animation: shouldAnimate ? `knDiagonalStripesDriftFront ${safeSpeed}s ease-in-out infinite alternate` : "none",
          animationPlayState: motionAllowed ? "running" : "paused",
        }}
      />
      <div
        style={{
          ...layerStyle,
          opacity: safeOpacity * 0.58,
          backgroundPosition: "calc(var(--kn-diagonal-stripes-gap) * 0.5) calc(var(--kn-diagonal-stripes-gap) * 0.5)",
          transform: "scale(1.015)",
          animation: shouldAnimate ? `knDiagonalStripesDriftBack ${safeSpeed * 1.13}s ease-in-out infinite alternate` : "none",
          animationPlayState: motionAllowed ? "running" : "paused",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage:
            "radial-gradient(ellipse at 16% 42%, color-mix(in srgb, var(--kinely-accent, currentColor) 24%, transparent), transparent 48%), radial-gradient(ellipse at 86% 62%, color-mix(in srgb, currentColor 13%, transparent), transparent 44%)",
        }}
      />
    </div>
  );
}

export default DiagonalStripes;
