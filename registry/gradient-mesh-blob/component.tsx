import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface GradientMeshBlobProps {
  /** Base color hue in degrees (0–360). */
  hue?: number;
  /** Overall color-field strength (0–1.4). */
  intensity?: number;
  /** Drift speed multiplier (0 disables motion). */
  speed?: number;
  /** Enable slow ambient drifting when motion is allowed. */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

type GradientBlobStyle = CSSProperties & {
  "--gmb-hue": number;
  "--gmb-intensity": number;
  "--gmb-duration": string;
};

/**
 * GradientMeshBlob — a procedural hero backdrop of three softly blurred,
 * drifting color fields with a quiet dotted contour. It is decorative only.
 */
export function GradientMeshBlob({
  hue = 208,
  intensity = 0.85,
  speed = 0.6,
  animated = true,
  className = "",
  style = {},
}: GradientMeshBlobProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);

  const safeHue = ((Number.isFinite(hue) ? hue : 208) % 360 + 360) % 360;
  const safeIntensity = Math.max(0, Math.min(1.4, Number.isFinite(intensity) ? intensity : 0.85));
  const safeSpeed = Math.max(0, Math.min(2.5, Number.isFinite(speed) ? speed : 0.6));

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let reduced = media.matches;

    const syncMotion = () => {
      setMotionAllowed(Boolean(animated && safeSpeed > 0 && visible && !reduced && !document.hidden));
    };

    const observer = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          syncMotion();
        }, { threshold: 0.01 })
      : null;

    if (observer) observer.observe(root);
    else visible = true;

    const onVisibilityChange = () => syncMotion();
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      syncMotion();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    media.addEventListener("change", onMotionPreferenceChange);
    syncMotion();

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      media.removeEventListener("change", onMotionPreferenceChange);
    };
  }, [animated, safeSpeed]);

  const duration = safeSpeed > 0 ? `${42 / safeSpeed}s` : "42s";
  const visualStyle: GradientBlobStyle = {
    "--gmb-hue": safeHue,
    "--gmb-intensity": safeIntensity,
    "--gmb-duration": duration,
    ...style,
  };

  return (
    <div
      ref={rootRef}
      className={`kinely-gradient-mesh-blob${motionAllowed ? " kinely-gradient-mesh-blob--moving" : ""}${className ? ` ${className}` : ""}`}
      aria-hidden="true"
      style={visualStyle}
    >
      <style>{`
        .kinely-gradient-mesh-blob {
          position: relative;
          isolation: isolate;
          display: block;
          width: 100%;
          height: 100%;
          min-height: 180px;
          overflow: hidden;
          border-radius: inherit;
          color: CanvasText;
          background: color-mix(in srgb, Canvas 94%, transparent);
        }
        .kinely-gradient-mesh-blob__field {
          position: absolute;
          width: 72%;
          height: 86%;
          border-radius: 50%;
          filter: blur(clamp(34px, 8vw, 86px));
          opacity: calc(var(--gmb-intensity) * 0.42);
          transform: translate3d(0, 0, 0) scale(1);
          will-change: transform;
          pointer-events: none;
        }
        .kinely-gradient-mesh-blob__field--one {
          left: -14%;
          top: -28%;
          background: radial-gradient(ellipse at center, hsl(calc(var(--gmb-hue) - 32) 82% 66% / 0.82) 0%, hsl(calc(var(--gmb-hue) - 32) 78% 62% / 0.36) 38%, transparent 72%);
        }
        .kinely-gradient-mesh-blob__field--two {
          right: -12%;
          top: 4%;
          width: 68%;
          height: 82%;
          background: radial-gradient(ellipse at center, hsl(calc(var(--gmb-hue) + 18) 76% 60% / 0.76) 0%, hsl(calc(var(--gmb-hue) + 18) 72% 58% / 0.32) 42%, transparent 74%);
        }
        .kinely-gradient-mesh-blob__field--three {
          left: 19%;
          bottom: -44%;
          width: 72%;
          height: 92%;
          background: radial-gradient(ellipse at center, hsl(calc(var(--gmb-hue) + 62) 74% 65% / 0.72) 0%, hsl(calc(var(--gmb-hue) + 62) 68% 60% / 0.28) 42%, transparent 74%);
        }
        .kinely-gradient-mesh-blob__contour {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: visible;
          color: CanvasText;
          opacity: 0.24;
          pointer-events: none;
        }
        .kinely-gradient-mesh-blob__contour path {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.25;
          stroke-linecap: round;
          stroke-dasharray: 1 8;
          vector-effect: non-scaling-stroke;
        }
        .kinely-gradient-mesh-blob--moving .kinely-gradient-mesh-blob__field--one {
          animation: kinelyGmbDriftOne var(--gmb-duration) ease-in-out infinite alternate;
        }
        .kinely-gradient-mesh-blob--moving .kinely-gradient-mesh-blob__field--two {
          animation: kinelyGmbDriftTwo calc(var(--gmb-duration) * 1.17) ease-in-out infinite alternate;
        }
        .kinely-gradient-mesh-blob--moving .kinely-gradient-mesh-blob__field--three {
          animation: kinelyGmbDriftThree calc(var(--gmb-duration) * 1.31) ease-in-out infinite alternate;
        }
        @keyframes kinelyGmbDriftOne {
          from { transform: translate3d(-2%, -1%, 0) scale(0.96); }
          to { transform: translate3d(8%, 7%, 0) scale(1.08); }
        }
        @keyframes kinelyGmbDriftTwo {
          from { transform: translate3d(2%, 4%, 0) scale(1.04); }
          to { transform: translate3d(-8%, -5%, 0) scale(0.94); }
        }
        @keyframes kinelyGmbDriftThree {
          from { transform: translate3d(4%, -4%, 0) scale(0.95); }
          to { transform: translate3d(-5%, 5%, 0) scale(1.06); }
        }
        @media (prefers-reduced-motion: reduce) {
          .kinely-gradient-mesh-blob__field { animation: none !important; will-change: auto; }
        }
      `}</style>
      <span className="kinely-gradient-mesh-blob__field kinely-gradient-mesh-blob__field--one" />
      <span className="kinely-gradient-mesh-blob__field kinely-gradient-mesh-blob__field--two" />
      <span className="kinely-gradient-mesh-blob__field kinely-gradient-mesh-blob__field--three" />
      <svg className="kinely-gradient-mesh-blob__contour" viewBox="0 0 640 360" preserveAspectRatio="none">
        <path d="M-24 132 C92 78 151 205 270 152 S442 72 664 130" />
        <path d="M-16 184 C112 132 176 254 306 202 S478 129 662 184" />
        <path d="M-28 238 C92 190 191 302 332 251 S506 188 674 240" />
      </svg>
    </div>
  );
}

export default GradientMeshBlob;
