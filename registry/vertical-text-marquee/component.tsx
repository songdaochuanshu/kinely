import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface VerticalTextMarqueeProps {
  /** Short phrase shown in the clipped scrolling rail. */
  text?: string;
  /** Time in seconds for one phrase-height loop. */
  duration?: number;
  /** Move the phrase downward instead of upward. */
  reverse?: boolean;
  /** Visible rail height in pixels. */
  height?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * VerticalTextMarquee — a compact, clipped phrase rail with a seamless
 * vertical loop, one accessible label, and still/offscreen-safe fallbacks.
 */
export function VerticalTextMarquee({
  text = "Make room for what matters",
  duration = 8,
  reverse = false,
  height = 56,
  className = "",
  style = {},
}: VerticalTextMarqueeProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [running, setRunning] = useState(false);
  const phrase = text.trim() || "A short message";
  const safeDuration = Number.isFinite(duration) ? Math.max(1, Math.min(120, duration)) : 8;
  const safeHeight = Number.isFinite(height) ? Math.max(24, Math.min(512, height)) : 56;
  const railStyle: CSSProperties = {
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    height: safeHeight,
    boxSizing: "border-box",
    position: "relative",
    overflow: "hidden",
    border: "1px solid color-mix(in srgb, currentColor 24%, transparent)",
    borderRadius: 10,
    background: "color-mix(in srgb, currentColor 6%, transparent)",
    color: "inherit",
    ...style,
  };
  // Keep the rail contained even if a caller's style attempts to loosen it.
  railStyle.width = "100%";
  railStyle.maxWidth = "100%";
  railStyle.minWidth = 0;
  railStyle.boxSizing = "border-box";
  railStyle.position = "relative";
  railStyle.overflow = "hidden";

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    let visible = false;
    const syncPlayback = () => setRunning(visible && !document.hidden && !reducedMotion);
    const onVisibilityChange = () => syncPlayback();
    document.addEventListener("visibilitychange", onVisibilityChange);

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        syncPlayback();
      }, { threshold: 0.01 });
      observer.observe(rail);
    } else {
      visible = true;
      syncPlayback();
    }

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={railRef}
      className={`kn-vtm-rail${className ? ` ${className}` : ""}`}
      role="img"
      aria-label={phrase}
      tabIndex={0}
      style={railStyle}
    >
      <style>{`
        @keyframes kn-vtm-rise {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(0, -50%, 0); }
        }
        .kn-vtm-rail:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 3px;
        }
        .kn-vtm-track {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          animation-name: kn-vtm-rise;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          animation-fill-mode: both;
          will-change: transform;
        }
        .kn-vtm-item {
          display: flex;
          flex: 0 0 100%;
          align-items: center;
          width: 100%;
          min-width: 0;
          max-width: 100%;
          box-sizing: border-box;
          padding-inline: 14px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font: inherit;
          font-weight: 650;
          line-height: 1.2;
          letter-spacing: 0.01em;
        }
        .kn-vtm-track[data-running="true"] { animation-play-state: running; }
        .kn-vtm-track[data-running="false"] { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .kn-vtm-track { animation: none !important; transform: none !important; }
        }
      `}</style>
      <div
        className="kn-vtm-track"
        aria-hidden="true"
        data-running={running && !reducedMotion ? "true" : "false"}
        style={{
          animationDuration: `${safeDuration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        <span className="kn-vtm-item">{phrase}</span>
        <span className="kn-vtm-item">{phrase}</span>
      </div>
    </div>
  );
}

export default VerticalTextMarquee;
