import { useEffect, useState } from "react";

export type ZoomArtwork = "topo" | "prism" | "meadow";

export interface ImageZoomCardProps {
  /** Card title below the media viewport. */
  title?: string;
  /** Supporting caption. */
  caption?: string;
  /** Cover scale factor on hover/focus (1–1.25). */
  zoom?: number;
  /** Procedural CSS + SVG cover style (no external image requests). */
  artwork?: ZoomArtwork;
  /** Optional custom media element replacing the procedural cover. */
  media?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

function ProceduralCover({ artwork }: { artwork: ZoomArtwork }) {
  if (artwork === "prism") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background:
            "conic-gradient(from 210deg at 52% 55%, #16200a, #365314, #bef264, #065f46, #0f172a, #16200a)",
          position: "relative",
        }}
      >
        <svg viewBox="0 0 320 140" style={{ width: "100%", height: "100%", display: "block" }}>
          <polygon points="160,18 232,118 88,118" fill="none" stroke="rgba(238,243,228,0.55)" strokeWidth="1.4" />
          <polygon points="160,38 208,108 112,108" fill="rgba(190,242,100,0.16)" stroke="rgba(190,242,100,0.7)" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }
  if (artwork === "meadow") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #132a13 0%, #31572c 48%, #90a955 86%, #ecf39e 100%)",
          position: "relative",
        }}
      >
        <svg viewBox="0 0 320 140" style={{ width: "100%", height: "100%", display: "block" }}>
          <circle cx="242" cy="44" r="24" fill="rgba(254,249,195,0.45)" />
          <path d="M0 112 Q90 74 178 104 T320 88 L320 140 L0 140 Z" fill="rgba(10,15,11,0.38)" />
          <path d="M0 124 Q120 92 220 118 T320 108 L320 140 L0 140 Z" fill="rgba(10,15,11,0.55)" />
        </svg>
      </div>
    );
  }
  // Default: "topo"
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background:
          "radial-gradient(circle at 72% 28%, rgba(190, 242, 100, 0.34), transparent 56%), linear-gradient(155deg, #0d1910 0%, #1a3320 55%, #274e2b 100%)",
        position: "relative",
      }}
    >
      <svg viewBox="0 0 320 140" style={{ width: "100%", height: "100%", display: "block" }}>
        {[24, 44, 64, 84, 104].map((r, i) => (
          <ellipse
            key={r}
            cx="215"
            cy="52"
            rx={r * 1.45}
            ry={r * 0.78}
            fill="none"
            stroke="rgba(190, 242, 100, 0.36)"
            strokeWidth={i % 2 === 0 ? 1.3 : 0.9}
            strokeDasharray={i % 2 === 1 ? "4 5" : undefined}
          />
        ))}
        <circle cx="215" cy="52" r="4" fill="#bef264" />
      </svg>
    </div>
  );
}

/**
 * ImageZoomCard — media card with a masked cover frame that zooms
 * smoothly on hover or keyboard focus, using procedural CSS + SVG
 * cover art (zero external image requests). Stays still under
 * prefers-reduced-motion.
 */
export function ImageZoomCard({
  title = "Botanical Topography",
  caption = "Procedural cover art scales inside a masked frame with zero layout shift.",
  zoom = 1.08,
  artwork = "topo",
  media,
  className,
  style,
}: ImageZoomCardProps) {
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const safeZoom = Math.max(1, Math.min(1.35, Number.isFinite(zoom) ? zoom : 1.08));
  const scale = active && !reduced ? safeZoom : 1;

  return (
    <div
      tabIndex={0}
      className={className}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setActive(true);
      }}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      style={{
        width: "100%",
        maxWidth: 400,
        margin: "0 auto",
        borderRadius: 18,
        overflow: "hidden",
        border: active
          ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
          : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        transition: reduced ? "none" : "border-color 240ms ease",
        textAlign: "left",
        outlineOffset: 4,
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          height: 126,
          overflow: "hidden",
          borderBottom: "1px solid color-mix(in srgb, currentColor 14%, transparent)",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${scale})`,
            transition: reduced ? "none" : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            willChange: active && !reduced ? "transform" : "auto",
          }}
        >
          {media ?? <ProceduralCover artwork={artwork} />}
        </div>
        <span
          style={{
            position: "absolute",
            top: 10,
            left: 12,
            padding: "2px 9px",
            borderRadius: 999,
            background: "rgba(10, 15, 11, 0.72)",
            color: "#bef264",
            border: "1px solid rgba(190, 242, 100, 0.32)",
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 10.5,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          {artwork}
        </span>
      </div>

      <div style={{ padding: "16px 18px 18px" }}>
        <h3 style={{ margin: "0 0 5px", fontSize: 18, lineHeight: 1.25, letterSpacing: "-0.015em" }}>
          {title}
        </h3>
        {caption ? (
          <p style={{ margin: 0, opacity: 0.74, fontSize: 13.5, lineHeight: 1.5 }}>{caption}</p>
        ) : null}
      </div>
    </div>
  );
}

export default ImageZoomCard;
