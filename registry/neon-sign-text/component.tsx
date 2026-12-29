import { useEffect, useRef, useState } from "react";

export interface NeonSignTextProps {
  /** Text rendered as accessible, selectable HTML text. */
  text?: string;
  /** CSS color used for the neon tube and restrained glow. */
  color?: string;
  /** Enable a slow, low-amplitude glow variation. */
  flicker?: boolean;
  /** CSS font-weight for the sign lettering. */
  weight?: number;
  className?: string;
  style?: React.CSSProperties;
}

const NEON_SIGN_TEXT_STYLES = `
.kn-neon-sign-text {
  display: inline-block;
  box-sizing: border-box;
  max-width: 100%;
  color: color-mix(in srgb, var(--kn-neon-sign-color) 76%, currentColor);
  font-family: inherit;
  font-size: clamp(1.5rem, 8vw, 4.25rem);
  font-weight: var(--kn-neon-sign-weight, 700);
  letter-spacing: 0.035em;
  line-height: 1.16;
  overflow-wrap: anywhere;
  text-shadow:
    0 0 0.045em color-mix(in srgb, var(--kn-neon-sign-color) 92%, transparent),
    0 0 0.16em color-mix(in srgb, var(--kn-neon-sign-color) 58%, transparent),
    0 0 0.42em color-mix(in srgb, var(--kn-neon-sign-color) 28%, transparent);
  -webkit-text-stroke: 0.012em color-mix(in srgb, var(--kn-neon-sign-color) 52%, currentColor);
}

.kn-neon-sign-text.kn-neon-sign-text--active {
  animation: kn-neon-sign-text-glow 5.2s ease-in-out infinite;
}

@keyframes kn-neon-sign-text-glow {
  0%, 39%, 43%, 100% {
    opacity: 1;
    text-shadow:
      0 0 0.045em color-mix(in srgb, var(--kn-neon-sign-color) 92%, transparent),
      0 0 0.16em color-mix(in srgb, var(--kn-neon-sign-color) 58%, transparent),
      0 0 0.42em color-mix(in srgb, var(--kn-neon-sign-color) 28%, transparent);
  }
  41% {
    opacity: 0.94;
    text-shadow:
      0 0 0.04em color-mix(in srgb, var(--kn-neon-sign-color) 82%, transparent),
      0 0 0.14em color-mix(in srgb, var(--kn-neon-sign-color) 48%, transparent),
      0 0 0.36em color-mix(in srgb, var(--kn-neon-sign-color) 22%, transparent);
  }
}

[data-theme="light"] .kn-neon-sign-text,
.theme-light .kn-neon-sign-text {
  text-shadow:
    0 0 0.035em color-mix(in srgb, var(--kn-neon-sign-color) 72%, transparent),
    0 0 0.12em color-mix(in srgb, var(--kn-neon-sign-color) 36%, transparent),
    0 0 0.28em color-mix(in srgb, var(--kn-neon-sign-color) 18%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .kn-neon-sign-text.kn-neon-sign-text--active {
    animation: none;
  }
}
`;

/**
 * NeonSignText — semantic HTML lettering with a restrained layered glow.
 * Optional flicker is deliberately slow and subtle, and pauses when hidden,
 * offscreen, or when the user requests reduced motion.
 */
export function NeonSignText({
  text = "NEON SIGN",
  color = "#7df9ff",
  flicker = false,
  weight = 700,
  className,
  style,
}: NeonSignTextProps) {
  const textRef = useRef<HTMLSpanElement>(null);
  const [flickerActive, setFlickerActive] = useState(false);

  useEffect(() => {
    const node = textRef.current;
    if (!node || typeof window === "undefined" || typeof document === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let inView = false;

    const updateAnimation = () => {
      setFlickerActive(Boolean(flicker && inView && !reducedMotion && !document.hidden));
    };

    const observer = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          inView = Boolean(entry?.isIntersecting);
          updateAnimation();
        }, { threshold: 0.01 })
      : null;

    if (observer) {
      observer.observe(node);
    }

    const onVisibilityChange = () => updateAnimation();
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      updateAnimation();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);
    updateAnimation();

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [flicker]);

  const safeWeight = Number.isFinite(weight) ? Math.min(900, Math.max(100, weight)) : 700;
  const customStyle: React.CSSProperties & {
    "--kn-neon-sign-color": string;
    "--kn-neon-sign-weight": number;
  } = {
    "--kn-neon-sign-color": color,
    "--kn-neon-sign-weight": safeWeight,
    ...style,
  };

  return (
    <>
      <style>{NEON_SIGN_TEXT_STYLES}</style>
      <span
        ref={textRef}
        className={`kn-neon-sign-text${flickerActive ? " kn-neon-sign-text--active" : ""}${className ? ` ${className}` : ""}`}
        style={customStyle}
      >
        {text}
      </span>
    </>
  );
}

export default NeonSignText;
