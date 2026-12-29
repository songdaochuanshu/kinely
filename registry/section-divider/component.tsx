import { useEffect, useRef, useState } from "react";

export type DividerVariant = "wave" | "tilt" | "pulse";

export interface SectionDividerProps {
  /** Divider geometry preset. */
  variant?: DividerVariant;
  /** Divider height in px. */
  height?: number;
  /** Loop cycle duration in seconds; 0 = static divider. */
  speed?: number;
  /** Flip vertically. */
  flip?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-div-wave {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@keyframes kn-div-dash {
  from { stroke-dashoffset: 48; }
  to { stroke-dashoffset: 0; }
}
@keyframes kn-div-scan {
  0% { transform: translateX(-60%); opacity: 0; }
  20%, 80% { opacity: 1; }
  100% { transform: translateX(160%); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kn-div-anim { animation: none !important; }
}
`;

/**
 * SectionDivider — animated architectural section boundary (dual-layer
 * wave horizon, diagonal drafting cut, or scanning pulse rule). Pauses
 * offscreen and renders cleanly static under prefers-reduced-motion.
 */
export function SectionDivider({
  variant = "wave",
  height = 68,
  speed = 7,
  flip = false,
  className,
  style,
}: SectionDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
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

  const safeH = Math.max(28, Math.min(160, Number.isFinite(height) ? height : 68));
  const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 7);
  const animate = !reduced && safeSpeed > 0;
  const running = animate && visible && tabVisible;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        height: safeH,
        overflow: "hidden",
        transform: flip ? "scaleY(-1)" : undefined,
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>

      {variant === "wave" && (
        <>
          <svg
            className="kn-div-anim"
            viewBox="0 0 1200 100"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "200%",
              height: "100%",
              animation: animate ? `kn-div-wave ${safeSpeed * 1.35}s linear infinite` : "none",
              animationPlayState: running ? "running" : "paused",
            }}
          >
            <path
              d="M0 55 Q150 15 300 55 T600 55 T900 55 T1200 55 L1200 100 L0 100 Z"
              fill="var(--chip, color-mix(in srgb, currentColor 9%, transparent))"
            />
          </svg>
          <svg
            className="kn-div-anim"
            viewBox="0 0 1200 100"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "200%",
              height: "100%",
              animation: animate ? `kn-div-wave ${safeSpeed}s linear infinite` : "none",
              animationPlayState: running ? "running" : "paused",
            }}
          >
            <path
              d="M0 62 Q150 26 300 62 T600 62 T900 62 T1200 62"
              fill="none"
              stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
              strokeWidth="2.2"
            />
            <path
              d="M0 62 Q150 26 300 62 T600 62 T900 62 T1200 62 L1200 100 L0 100 Z"
              fill="color-mix(in srgb, currentColor 6%, transparent)"
            />
          </svg>
        </>
      )}

      {variant === "tilt" && (
        <svg
          viewBox="0 0 600 100"
          preserveAspectRatio="none"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <polygon
            points="0,78 600,22 600,100 0,100"
            fill="var(--chip, color-mix(in srgb, currentColor 8%, transparent))"
          />
          <line
            x1="0"
            y1="78"
            x2="600"
            y2="22"
            stroke="color-mix(in srgb, currentColor 22%, transparent)"
            strokeWidth="1.2"
          />
          <line
            className="kn-div-anim"
            x1="0"
            y1="78"
            x2="600"
            y2="22"
            stroke="var(--accent-ink, var(--kinely-accent, #bef264))"
            strokeWidth="2.4"
            strokeDasharray="16 32"
            style={{
              animation: animate ? `kn-div-dash ${Math.max(0.8, safeSpeed * 0.25)}s linear infinite` : "none",
              animationPlayState: running ? "running" : "paused",
            }}
          />
        </svg>
      )}

      {variant === "pulse" && (
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 1.5,
              background: "color-mix(in srgb, currentColor 18%, transparent)",
              overflow: "hidden",
            }}
          >
            {animate ? (
              <span
                className="kn-div-anim"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "45%",
                  background:
                    "linear-gradient(90deg, transparent, var(--accent-ink, var(--kinely-accent, #bef264)), transparent)",
                  animation: `kn-div-scan ${Math.max(1.2, safeSpeed * 0.45)}s ease-in-out infinite`,
                  animationPlayState: running ? "running" : "paused",
                }}
              />
            ) : null}
          </div>
          <span
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 10,
              height: 10,
              transform: "translate(-50%, -50%) rotate(45deg)",
              background: "var(--surface, #141b13)",
              border: "1.8px solid var(--accent-ink, var(--kinely-accent, #bef264))",
            }}
          />
        </div>
      )}
    </div>
  );
}

export default SectionDivider;
