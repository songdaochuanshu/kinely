import { useEffect, useRef, useState } from "react";

export interface WaveTextProps {
  /** Display phrase whose glyphs undulate along a sine wave. */
  text?: string;
  /** Vertical wave lift in px. */
  amplitude?: number;
  /** Wave cycle duration in seconds; 0 = static. */
  speed?: number;
  /** Animate only while hovered or focused. */
  hoverOnly?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-wave-char {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(calc(-1 * var(--kn-wave-amp, 7px))); }
}
@media (prefers-reduced-motion: reduce) {
  .kn-wave-ch { animation: none !important; transform: none !important; }
}
`;

/**
 * WaveText — harmonic sine-wave glyph undulation using pure CSS
 * transforms and staggered phase delays. Pauses offscreen and when
 * tab-hidden; remains flat under prefers-reduced-motion.
 */
export function WaveText({
  text = "Fluid harmonic rhythm",
  amplitude = 7,
  speed = 1.8,
  hoverOnly = false,
  className,
  style,
}: WaveTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);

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

  const safeText = String(text ?? "");
  const safeAmp = Math.max(0, Math.min(24, Number.isFinite(amplitude) ? amplitude : 7));
  const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1.8);
  const words = safeText.split(" ");
  const animate = !reduced && safeSpeed > 0 && safeAmp > 0;
  const running = animate && visible && tabVisible && (!hoverOnly || hovered);

  let charIdx = 0;

  return (
    <span
      ref={ref}
      className={className}
      aria-label={safeText}
      tabIndex={hoverOnly ? 0 : undefined}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={
        {
          display: "inline-block",
          paddingTop: safeAmp * 0.5,
          outlineOffset: 4,
          borderRadius: 6,
          "--kn-wave-amp": `${safeAmp}px`,
          ...style,
        } as React.CSSProperties
      }
    >
      <style>{KEYFRAMES}</style>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden="true" style={{ display: "inline-block", whiteSpace: "nowrap" }}>
          {Array.from(word).map((ch, ci) => {
            const idx = charIdx++;
            return (
              <span
                key={ci}
                className="kn-wave-ch"
                style={{
                  display: "inline-block",
                  animation: animate ? `kn-wave-char ${safeSpeed}s ease-in-out infinite` : "none",
                  animationDelay: `${(-idx * 0.085).toFixed(3)}s`,
                  animationPlayState: running ? "running" : "paused",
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

export default WaveText;
