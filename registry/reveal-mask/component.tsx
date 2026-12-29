import { useEffect, useRef, useState } from "react";

export type RevealMaskDirection = "left" | "right" | "up" | "down";

export interface RevealMaskProps {
  /** Direction the mask curtain wipes across. */
  direction?: RevealMaskDirection;
  /** Reveal wipe duration in ms. */
  duration?: number;
  /** Optional delay before reveal begins, ms. */
  delay?: number;
  /** Re-mask when scrolled away and replay on re-entry. */
  repeat?: boolean;
  /** Default heading shown when `children` is omitted. */
  title?: string;
  /** Default body copy shown when `children` is omitted. */
  description?: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const HIDDEN_CLIP: Record<RevealMaskDirection, string> = {
  left: "inset(0 100% 0 0)",
  right: "inset(0 0 0 100%)",
  up: "inset(100% 0 0 0)",
  down: "inset(0 0 100% 0)",
};

/**
 * RevealMask — editorial clip-path wipe reveal paired with a sweeping
 * lime accent curtain edge. Content remains accessible to assistive
 * tech throughout and renders unmasked under prefers-reduced-motion.
 */
export function RevealMask({
  direction = "left",
  duration = 780,
  delay = 0,
  repeat = false,
  title = "Clip-Path Mask Reveal",
  description = "Unmasks cleanly along any edge with zero layout shift. Replay or toggle direction to test.",
  children,
  className,
  style,
}: RevealMaskProps) {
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
        { threshold: 0.2 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, [repeat]);

  const safeDur = Math.max(120, Math.min(2400, Number.isFinite(duration) ? duration : 780));
  const safeDelay = Math.max(0, Math.min(1200, Number.isFinite(delay) ? delay : 0));
  const unmasked = shown || reduced;

  const horizontal = direction === "left" || direction === "right";
  const barPos: React.CSSProperties =
    direction === "left"
      ? { top: 0, bottom: 0, left: 0, width: 3, transform: unmasked ? "translateX(10000%)" : "translateX(0)" }
      : direction === "right"
        ? { top: 0, bottom: 0, right: 0, width: 3, transform: unmasked ? "translateX(-10000%)" : "translateX(0)" }
        : direction === "up"
          ? { left: 0, right: 0, bottom: 0, height: 3, transform: unmasked ? "translateY(-8000%)" : "translateY(0)" }
          : { left: 0, right: 0, top: 0, height: 3, transform: unmasked ? "translateY(8000%)" : "translateY(0)" };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 16,
        width: "100%",
        ...style,
      }}
    >
      <div
        style={{
          clipPath: unmasked ? "inset(0 0 0 0)" : HIDDEN_CLIP[direction] ?? HIDDEN_CLIP.left,
          opacity: unmasked ? 1 : 0.01,
          transition: reduced
            ? "none"
            : `clip-path ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1) ${safeDelay}ms, opacity 240ms ease ${safeDelay}ms`,
          willChange: unmasked ? "auto" : "clip-path",
        }}
      >
        {children ?? (
          <div
            style={{
              padding: "22px 24px",
              borderRadius: 16,
              border: "1px dashed var(--accent-ink, var(--kinely-accent, #bef264))",
              background: "var(--chip, color-mix(in srgb, currentColor 8%, transparent))",
              textAlign: "left",
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11,
                letterSpacing: "0.12em",
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                marginBottom: 8,
              }}
            >
              MASK // {direction.toUpperCase()}
            </span>
            <h3 style={{ margin: "0 0 6px", fontSize: 19, lineHeight: 1.25 }}>{title}</h3>
            <p style={{ margin: 0, opacity: 0.76, fontSize: 14, lineHeight: 1.5 }}>{description}</p>
          </div>
        )}
      </div>

      {/* Sweeping leading accent hairline */}
      {!reduced ? (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            background: "var(--accent-ink, var(--kinely-accent, #bef264))",
            opacity: unmasked ? 0 : 0.9,
            pointerEvents: "none",
            transition: `${horizontal ? "transform" : "transform"} ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1) ${safeDelay}ms, opacity 220ms ease ${safeDelay + Math.round(safeDur * 0.72)}ms`,
            ...barPos,
          }}
        />
      ) : null}
    </div>
  );
}

export default RevealMask;
