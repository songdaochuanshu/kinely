import { useEffect, useRef, useState } from "react";

export type GradientPalette = "lime" | "emerald" | "solar";

export interface GradientTextFlowProps {
  /** Headline or display phrase. */
  text?: string;
  /** Full shimmer cycle duration in seconds. 0 = static gradient. */
  speed?: number;
  /** Gradient angle in degrees. */
  angle?: number;
  /** Curated high-contrast palette tuned for both dark and light themes. */
  palette?: GradientPalette;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-grad-flow {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}
@media (prefers-reduced-motion: reduce) {
  .kn-grad-flow { animation: none !important; }
}
`;

const DARK_PALETTES: Record<GradientPalette, string> = {
  lime: "#eef3e4 0%, #bef264 26%, #34d399 50%, #d9f99d 74%, #eef3e4 100%",
  emerald: "#d1fae5 0%, #10b981 26%, #bef264 52%, #6ee7b7 78%, #d1fae5 100%",
  solar: "#fef9c3 0%, #bef264 28%, #facc15 54%, #a3e635 80%, #fef9c3 100%",
};

const LIGHT_PALETTES: Record<GradientPalette, string> = {
  lime: "#1a2410 0%, #3f6212 26%, #047857 50%, #4d7c0f 74%, #1a2410 100%",
  emerald: "#064e3b 0%, #059669 28%, #3f6212 54%, #0f766e 80%, #064e3b 100%",
  solar: "#365314 0%, #65a30d 28%, #b45309 54%, #4d7c0f 80%, #365314 100%",
};

function detectLight(): boolean {
  if (typeof document === "undefined") return false;
  const theme = document.documentElement.dataset.theme;
  if (theme === "light") return true;
  if (theme === "dark") return false;
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches;
}

/**
 * GradientTextFlow — display headline filled with a seamless flowing
 * gradient ribbon tuned separately for dark and light contrast. Pauses
 * offscreen and renders statically under prefers-reduced-motion.
 */
export function GradientTextFlow({
  text = "Motion with quiet precision",
  speed = 6,
  angle = 110,
  palette = "lime",
  className,
  style,
}: GradientTextFlowProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [light, setLight] = useState(detectLight);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const mo = new MutationObserver(() => setLight(detectLight()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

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
      mo.disconnect();
      io?.disconnect();
    };
  }, []);

  const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 6);
  const safeAngle = Number.isFinite(angle) ? angle : 110;
  const stops = (light ? LIGHT_PALETTES : DARK_PALETTES)[palette] ?? DARK_PALETTES.lime;
  const animate = !reduced && safeSpeed > 0;
  const running = animate && visible && tabVisible;

  return (
    <span
      ref={ref}
      className={className ? `kn-grad-flow ${className}` : "kn-grad-flow"}
      style={{
        display: "inline-block",
        backgroundImage: `linear-gradient(${safeAngle}deg, ${stops})`,
        backgroundSize: "200% 100%",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
        animation: animate ? `kn-grad-flow ${safeSpeed}s linear infinite` : "none",
        animationPlayState: running ? "running" : "paused",
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      {text || "\u00A0"}
    </span>
  );
}

export default GradientTextFlow;
