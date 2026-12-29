import { useEffect, useId, useRef, useState } from "react";

export interface BorderBeamCardProps {
  /** Card heading. */
  title?: string;
  /** Supporting card copy. */
  description?: string;
  /** Mono label shown at top of card. */
  badge?: string;
  /** Orbit duration in seconds. 0 = static corner accent. */
  duration?: number;
  /** Luminous beam length as percentage of perimeter (8–48). */
  beamSize?: number;
  /** Border corner radius in px. */
  radius?: number;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-beam-orbit {
  from { stroke-dashoffset: 100; }
  to { stroke-dashoffset: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kn-beam-stroke { animation: none !important; }
}
`;

/**
 * BorderBeamCard — card framed by a precision SVG light beam tracing
 * continuously along its rounded perimeter. Pauses offscreen and when
 * hidden; rests cleanly at a corner highlight under reduced motion.
 */
export function BorderBeamCard({
  title = "Perimeter Beam",
  description = "A luminous light segment tracing the exact rounded perimeter track. Pauses automatically offscreen.",
  badge = "ORBIT // ACTIVE",
  duration = 5,
  beamSize = 24,
  radius = 18,
  children,
  className,
  style,
}: BorderBeamCardProps) {
  const uid = useId().replace(/:/g, "");
  const cardRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 320, h: 164 });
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

    const el = cardRef.current;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    if (el) {
      const measure = () => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
        }
      };
      measure();
      ro = new ResizeObserver(measure);
      ro.observe(el);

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
      ro?.disconnect();
    };
  }, []);

  const safeDuration = Math.max(0, Number.isFinite(duration) ? duration : 5);
  const safeBeam = Math.max(6, Math.min(50, Number.isFinite(beamSize) ? beamSize : 24));
  const safeRadius = Math.max(0, Math.min(Math.min(size.w, size.h) / 2, Number.isFinite(radius) ? radius : 18));
  const animate = !reduced && safeDuration > 0;
  const running = animate && visible && tabVisible;

  const gradId = `kn-beam-g-${uid}`;
  const blurId = `kn-beam-b-${uid}`;

  return (
    <div
      ref={cardRef}
      className={className}
      tabIndex={0}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 440,
        margin: "0 auto",
        borderRadius: safeRadius,
        padding: "24px 24px 22px",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        border: "1px solid color-mix(in srgb, currentColor 14%, transparent)",
        outlineOffset: 4,
        textAlign: "left",
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      <svg
        aria-hidden="true"
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        style={{
          position: "absolute",
          inset: -1,
          width: "calc(100% + 2px)",
          height: "calc(100% + 2px)",
          pointerEvents: "none",
          overflow: "visible",
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" stopOpacity="0.2" />
            <stop offset="50%" stopColor="var(--accent-ink, var(--kinely-accent, #bef264))" stopOpacity="1" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.9" />
          </linearGradient>
          <filter id={blurId} x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        </defs>
        {/* Soft outer bloom pass */}
        <rect
          className="kn-beam-stroke"
          x={1}
          y={1}
          width={Math.max(1, size.w - 2)}
          height={Math.max(1, size.h - 2)}
          rx={safeRadius}
          ry={safeRadius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={3.6}
          strokeOpacity={0.5}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${safeBeam} ${100 - safeBeam}`}
          strokeDashoffset={16}
          filter={`url(#${blurId})`}
          style={{
            animation: animate ? `kn-beam-orbit ${safeDuration}s linear infinite` : "none",
            animationPlayState: running ? "running" : "paused",
          }}
        />
        {/* Crisp core beam pass */}
        <rect
          className="kn-beam-stroke"
          x={1}
          y={1}
          width={Math.max(1, size.w - 2)}
          height={Math.max(1, size.h - 2)}
          rx={safeRadius}
          ry={safeRadius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={1.8}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${safeBeam} ${100 - safeBeam}`}
          strokeDashoffset={16}
          style={{
            animation: animate ? `kn-beam-orbit ${safeDuration}s linear infinite` : "none",
            animationPlayState: running ? "running" : "paused",
          }}
        />
      </svg>

      {badge ? (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 11,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "var(--accent-ink, var(--kinely-accent, #bef264))",
            marginBottom: 10,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--accent-ink, var(--kinely-accent, #bef264))",
            }}
          />
          {badge}
        </span>
      ) : null}

      <h3 style={{ margin: "0 0 8px", fontSize: 20, lineHeight: 1.25, letterSpacing: "-0.02em" }}>
        {title}
      </h3>
      {description ? (
        <p style={{ margin: 0, opacity: 0.74, fontSize: 14.5, lineHeight: 1.55 }}>{description}</p>
      ) : null}
      {children}
    </div>
  );
}

export default BorderBeamCard;
