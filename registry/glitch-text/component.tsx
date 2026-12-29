import { useEffect, useRef, useState } from "react";

export type GlitchMode = "pulse" | "hover" | "continuous";

export interface GlitchTextProps {
  /** Display headline text. */
  text?: string;
  /** Horizontal slice displacement in px. */
  intensity?: number;
  /** Trigger cadence: periodic pulse, hover/focus only, or continuous. */
  mode?: GlitchMode;
  /** Animation cycle duration in seconds. */
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-glitch-a {
  0%, 76%, 100% { clip-path: inset(0 0 100% 0); transform: translateX(0); }
  78% { clip-path: inset(12% 0 62% 0); transform: translateX(calc(-1 * var(--kn-gl-shift, 4px))); }
  82% { clip-path: inset(56% 0 18% 0); transform: translateX(var(--kn-gl-shift, 4px)); }
  86% { clip-path: inset(28% 0 42% 0); transform: translateX(calc(-0.6 * var(--kn-gl-shift, 4px))); }
}
@keyframes kn-glitch-b {
  0%, 76%, 100% { clip-path: inset(100% 0 0 0); transform: translateX(0); }
  79% { clip-path: inset(48% 0 22% 0); transform: translateX(var(--kn-gl-shift, 4px)); }
  83% { clip-path: inset(16% 0 58% 0); transform: translateX(calc(-1 * var(--kn-gl-shift, 4px))); }
  87% { clip-path: inset(68% 0 8% 0); transform: translateX(calc(0.7 * var(--kn-gl-shift, 4px))); }
}
@keyframes kn-glitch-cont-a {
  0% { clip-path: inset(10% 0 66% 0); transform: translateX(calc(-1 * var(--kn-gl-shift, 4px))); }
  33% { clip-path: inset(52% 0 16% 0); transform: translateX(var(--kn-gl-shift, 4px)); }
  66% { clip-path: inset(28% 0 44% 0); transform: translateX(calc(-0.7 * var(--kn-gl-shift, 4px))); }
  100% { clip-path: inset(68% 0 10% 0); transform: translateX(var(--kn-gl-shift, 4px)); }
}
@keyframes kn-glitch-cont-b {
  0% { clip-path: inset(58% 0 14% 0); transform: translateX(var(--kn-gl-shift, 4px)); }
  33% { clip-path: inset(18% 0 56% 0); transform: translateX(calc(-1 * var(--kn-gl-shift, 4px))); }
  66% { clip-path: inset(70% 0 8% 0); transform: translateX(calc(0.7 * var(--kn-gl-shift, 4px))); }
  100% { clip-path: inset(24% 0 48% 0); transform: translateX(calc(-1 * var(--kn-gl-shift, 4px))); }
}
@media (prefers-reduced-motion: reduce) {
  .kn-glitch-layer { display: none !important; }
}
`;

/**
 * GlitchText — dual-channel chromatic slice glitch headline using crisp
 * CSS clip-path bands (acid-lime + emerald-cyan) over stable base text.
 * Pauses offscreen and hides glitch layers under prefers-reduced-motion.
 */
export function GlitchText({
  text = "SIGNAL // LOCKED",
  intensity = 4,
  mode = "pulse",
  speed = 2.8,
  className,
  style,
}: GlitchTextProps) {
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
      io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  const safeText = String(text ?? "");
  const safeInt = Math.max(1, Math.min(14, Number.isFinite(intensity) ? intensity : 4));
  const safeSpeed = Math.max(0.4, Math.min(10, Number.isFinite(speed) ? speed : 2.8));

  const active =
    !reduced &&
    visible &&
    tabVisible &&
    (mode === "pulse" || mode === "continuous" || (mode === "hover" && hovered));

  const fastMode = mode === "continuous" || mode === "hover";
  const animA = fastMode
    ? `kn-glitch-cont-a ${Math.max(0.35, safeSpeed * 0.25).toFixed(2)}s steps(2, end) infinite`
    : `kn-glitch-a ${safeSpeed}s steps(1, end) infinite`;
  const animB = fastMode
    ? `kn-glitch-cont-b ${Math.max(0.35, safeSpeed * 0.25).toFixed(2)}s steps(2, end) infinite`
    : `kn-glitch-b ${safeSpeed}s steps(1, end) infinite`;

  return (
    <span
      ref={ref}
      className={className}
      tabIndex={mode === "hover" ? 0 : undefined}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={
        {
          position: "relative",
          display: "inline-grid",
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          cursor: mode === "hover" ? "pointer" : "default",
          outlineOffset: 4,
          borderRadius: 6,
          "--kn-gl-shift": `${safeInt}px`,
          ...style,
        } as React.CSSProperties
      }
    >
      <style>{KEYFRAMES}</style>
      <span style={{ gridArea: "1 / 1" }}>{safeText || "\u00A0"}</span>

      {!reduced ? (
        <>
          <span
            aria-hidden="true"
            className="kn-glitch-layer"
            style={{
              gridArea: "1 / 1",
              color: "var(--accent-ink, var(--kinely-accent, #bef264))",
              pointerEvents: "none",
              opacity: active ? 0.92 : 0,
              animation: active ? animA : "none",
              animationPlayState: active ? "running" : "paused",
            }}
          >
            {safeText}
          </span>
          <span
            aria-hidden="true"
            className="kn-glitch-layer"
            style={{
              gridArea: "1 / 1",
              color: "#2dd4bf",
              pointerEvents: "none",
              opacity: active ? 0.85 : 0,
              animation: active ? animB : "none",
              animationPlayState: active ? "running" : "paused",
            }}
          >
            {safeText}
          </span>
        </>
      ) : null}
    </span>
  );
}

export default GlitchText;
