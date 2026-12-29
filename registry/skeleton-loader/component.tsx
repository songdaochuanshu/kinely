import { useEffect, useRef, useState } from "react";

export type SkeletonLayout = "card" | "list" | "profile";

export interface SkeletonLoaderProps {
  /** Placeholder wireframe geometry preset. */
  layout?: SkeletonLayout;
  /** Number of body lines (1–5). */
  lines?: number;
  /** Shimmer sweep duration in seconds; 0 = static wireframe. */
  speed?: number;
  /** Cross-fade from skeleton into resolved sample content (or `children`). */
  loaded?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-skel-sweep {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}
@media (prefers-reduced-motion: reduce) {
  .kn-skel-sheen { display: none !important; }
}
`;

/**
 * SkeletonLoader — GPU-composited loading wireframe with an angled
 * botanical shimmer sweep and smooth cross-fade into loaded content.
 * Pauses shimmer offscreen and disables sweep under reduced motion.
 */
export function SkeletonLoader({
  layout = "card",
  lines = 3,
  speed = 1.6,
  loaded = false,
  children,
  className,
  style,
}: SkeletonLoaderProps) {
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

  const safeLines = Math.max(1, Math.min(6, Math.round(Number.isFinite(lines) ? lines : 3)));
  const safeSpeed = Math.max(0, Number.isFinite(speed) ? speed : 1.6);
  const animate = !loaded && !reduced && safeSpeed > 0;
  const running = animate && visible && tabVisible;

  const Bone = ({ w = "100%", h = 12, r = 7 }: { w?: number | string; h?: number; r?: number }) => (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        width: w,
        height: h,
        borderRadius: r,
        background: "color-mix(in srgb, currentColor 10%, transparent)",
        flex: "none",
      }}
    >
      {animate ? (
        <span
          aria-hidden="true"
          className="kn-skel-sheen"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--accent-ink, #bef264) 24%, transparent) 50%, transparent 100%)",
            animation: `kn-skel-sweep ${safeSpeed}s ease-in-out infinite`,
            animationPlayState: running ? "running" : "paused",
          }}
        />
      ) : null}
    </div>
  );

  return (
    <div
      ref={ref}
      role="status"
      aria-busy={!loaded}
      aria-label={loaded ? "Content loaded" : "Loading content"}
      className={className}
      style={{
        width: "100%",
        maxWidth: 400,
        margin: "0 auto",
        padding: "18px 20px",
        borderRadius: 16,
        border: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        textAlign: "left",
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>

      {loaded ? (
        <div
          style={{
            animation: reduced ? "none" : "none",
            opacity: 1,
            transition: reduced ? "none" : "opacity 320ms ease",
          }}
        >
          {children ?? (
            <div>
              <span
                style={{
                  display: "inline-block",
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 11,
                  letterSpacing: "0.1em",
                  color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                  marginBottom: 6,
                }}
              >
                READY // 200 OK
              </span>
              <h3 style={{ margin: "0 0 6px", fontSize: 18 }}>Telemetry payload hydrated</h3>
              <p style={{ margin: 0, fontSize: 13.5, opacity: 0.75, lineHeight: 1.5 }}>
                Toggle loaded off to inspect the GPU-composited shimmer wireframe again.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div aria-hidden="true" style={{ display: "grid", gap: 12 }}>
          {layout === "card" && <Bone w="100%" h={64} r={10} />}
          {layout === "profile" && (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Bone w={40} h={40} r={999} />
              <div style={{ flex: 1, display: "grid", gap: 7 }}>
                <Bone w="54%" h={13} />
                <Bone w="34%" h={10} />
              </div>
            </div>
          )}
          <div style={{ display: "grid", gap: 9 }}>
            {Array.from({ length: safeLines }, (_, i) => {
              const widths = ["88%", "100%", "66%", "92%", "58%", "78%"];
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {layout === "list" ? <Bone w={18} h={18} r={5} /> : null}
                  <div style={{ flex: 1 }}>
                    <Bone w={widths[i % widths.length]} h={11} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default SkeletonLoader;
