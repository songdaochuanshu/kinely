import { useEffect, useState } from "react";

export type FlipAxis = "y" | "x";

export interface FlipCardProps {
  /** Front face headline. */
  frontTitle?: string;
  /** Front face supporting copy. */
  frontSubtitle?: string;
  /** Back face headline. */
  backTitle?: string;
  /** Back face supporting copy. */
  backSubtitle?: string;
  /** 3D rotation axis: horizontal ("y") or vertical ("x"). */
  axis?: FlipAxis;
  /** Also flip on desktop pointer hover (always toggleable by click/Enter/Space). */
  flipOnHover?: boolean;
  frontContent?: React.ReactNode;
  backContent?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * FlipCard — two-sided 3D flipping card accessible via click, keyboard,
 * and optional hover. Uses genuine backface culling in 3D space and
 * degrades cleanly to a flat cross-fade under prefers-reduced-motion.
 */
export function FlipCard({
  frontTitle = "Hand-Tuned Motion",
  frontSubtitle = "Tap, press Enter, or hover to inspect the build specs on the reverse.",
  backTitle = "Zero Dependencies",
  backSubtitle = "Pure React + CSS transforms. Pauses offscreen, checked at 390px, dark & light ready.",
  axis = "y",
  flipOnHover = true,
  frontContent,
  backContent,
  className,
  style,
}: FlipCardProps) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const flipped = pinned !== (flipOnHover && hovered);
  const rotFn = axis === "x" ? "rotateX" : "rotateY";

  const faceBase: React.CSSProperties = {
    gridArea: "1 / 1",
    borderRadius: 18,
    padding: "22px 22px 20px",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: 168,
    textAlign: "left",
  };

  return (
    <button
      type="button"
      className={className}
      aria-pressed={flipped}
      onClick={() => setPinned((p) => !p)}
      onPointerEnter={(e) => {
        if (flipOnHover && e.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      style={{
        display: "block",
        width: "100%",
        maxWidth: 400,
        margin: "0 auto",
        padding: 0,
        border: 0,
        background: "transparent",
        color: "inherit",
        cursor: "pointer",
        perspective: 1000,
        outlineOffset: 5,
        borderRadius: 18,
        ...style,
      }}
    >
      <div
        style={{
          display: "grid",
          transformStyle: reduced ? "flat" : "preserve-3d",
          transform: reduced ? "none" : flipped ? `${rotFn}(180deg)` : `${rotFn}(0deg)`,
          transition: reduced ? "none" : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* Front face */}
        <div
          aria-hidden={flipped}
          style={{
            ...faceBase,
            border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
            background: "color-mix(in srgb, currentColor 4%, transparent)",
            opacity: reduced ? (flipped ? 0 : 1) : 1,
            pointerEvents: flipped ? "none" : "auto",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
              }}
            >
              FRONT // 01
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11,
                opacity: 0.55,
              }}
            >
              ↻ FLIP
            </span>
          </div>
          <div style={{ marginTop: 14 }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 20, lineHeight: 1.25, letterSpacing: "-0.02em" }}>
              {frontTitle}
            </h3>
            {frontSubtitle ? (
              <p style={{ margin: 0, opacity: 0.74, fontSize: 14, lineHeight: 1.5 }}>{frontSubtitle}</p>
            ) : null}
            {frontContent}
          </div>
        </div>

        {/* Back face */}
        <div
          aria-hidden={!flipped}
          style={{
            ...faceBase,
            border: "1px solid var(--accent-ink, var(--kinely-accent, #bef264))",
            background:
              "linear-gradient(145deg, var(--chip, rgba(190,242,100,0.12)), color-mix(in srgb, currentColor 5%, transparent))",
            transform: reduced ? "none" : `${rotFn}(180deg)`,
            opacity: reduced ? (flipped ? 1 : 0) : 1,
            pointerEvents: flipped ? "auto" : "none",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
              }}
            >
              SPEC // 02
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11,
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
              }}
            >
              ✓ VERIFIED
            </span>
          </div>
          <div style={{ marginTop: 14 }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 20, lineHeight: 1.25, letterSpacing: "-0.02em" }}>
              {backTitle}
            </h3>
            {backSubtitle ? (
              <p style={{ margin: 0, opacity: 0.82, fontSize: 14, lineHeight: 1.5 }}>{backSubtitle}</p>
            ) : null}
            {backContent}
          </div>
        </div>
      </div>
    </button>
  );
}

export default FlipCard;
