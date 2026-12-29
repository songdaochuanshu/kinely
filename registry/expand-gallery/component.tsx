import { useEffect, useState } from "react";

export interface ExpandGalleryItem {
  id: string;
  tag: string;
  title: string;
  caption: string;
  hue: number;
  motif: "rings" | "grid" | "waves" | "bars";
}

export interface ExpandGalleryProps {
  /** Initially expanded panel index. */
  defaultActive?: number;
  /** Relative flex ratio for the expanded panel. */
  expandRatio?: number;
  /** Gallery container height in px. */
  height?: number;
  /** Expand panels on pointer hover in addition to click/keyboard. */
  hoverExpand?: boolean;
  /** Optional custom gallery panels. */
  items?: ExpandGalleryItem[];
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_ITEMS: ExpandGalleryItem[] = [
  {
    id: "field",
    tag: "01 // FIELD",
    title: "Harmonic Lattice",
    caption: "Interfering sine crests tuned for quiet motion.",
    hue: 88,
    motif: "waves",
  },
  {
    id: "orbit",
    tag: "02 // ORBIT",
    title: "Astrolabe Rings",
    caption: "Tilted dashed trajectories with nodal arcs.",
    hue: 142,
    motif: "rings",
  },
  {
    id: "draft",
    tag: "03 // DRAFT",
    title: "Blueprint Grid",
    caption: "Precision tracks with sweeping energy pulses.",
    hue: 108,
    motif: "grid",
  },
  {
    id: "signal",
    tag: "04 // SIGNAL",
    title: "Meter Spectrum",
    caption: "Weighted spring bars with tabular cadence.",
    hue: 74,
    motif: "bars",
  },
];

function MotifArt({ motif, hue }: { motif: ExpandGalleryItem["motif"]; hue: number }) {
  const stroke = `hsla(${hue}, 78%, 54%, 0.45)`;
  const fill = `hsla(${hue}, 82%, 52%, 0.14)`;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    >
      {motif === "waves" && (
        <>
          <path d="M-10 70 Q60 20 120 70 T250 70" fill="none" stroke={stroke} strokeWidth="1.5" />
          <path d="M-10 105 Q60 55 120 105 T250 105" fill="none" stroke={stroke} strokeWidth="2" />
          <path d="M-10 140 Q60 90 120 140 T250 140" fill="none" stroke={stroke} strokeWidth="1.2" />
          <circle cx="170" cy="64" r="32" fill={fill} />
        </>
      )}
      {motif === "rings" && (
        <>
          <ellipse cx="145" cy="92" rx="88" ry="44" fill="none" stroke={stroke} strokeWidth="1.2" strokeDasharray="5 6" />
          <ellipse cx="145" cy="92" rx="56" ry="28" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <circle cx="195" cy="76" r="5" fill={`hsla(${hue}, 85%, 60%, 0.9)`} />
        </>
      )}
      {motif === "grid" && (
        <>
          {[36, 76, 116, 156, 196].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="200" stroke={stroke} strokeOpacity="0.45" strokeWidth="1" />
          ))}
          {[40, 80, 120, 160].map((y) => (
            <line key={y} x1="0" y1={y} x2="240" y2={y} stroke={stroke} strokeOpacity="0.45" strokeWidth="1" />
          ))}
          <rect x="76" y="40" width="80" height="80" fill={fill} stroke={stroke} strokeWidth="1.5" />
        </>
      )}
      {motif === "bars" && (
        <>
          {[28, 62, 96, 130, 164, 198].map((x, idx) => {
            const h = 42 + ((idx * 37) % 92);
            return (
              <rect
                key={x}
                x={x}
                y={170 - h}
                width="18"
                height={h}
                rx="4"
                fill={fill}
                stroke={stroke}
                strokeWidth="1.3"
              />
            );
          })}
        </>
      )}
    </svg>
  );
}

/**
 * ExpandGallery — interactive horizontal accordion gallery with bespoke
 * procedural SVG art panels (zero external images). Supports hover,
 * click, and Left/Right arrow key navigation; instant snap under
 * prefers-reduced-motion.
 */
export function ExpandGallery({
  defaultActive = 0,
  expandRatio = 3.2,
  height = 220,
  hoverExpand = true,
  items = DEFAULT_ITEMS,
  className,
  style,
}: ExpandGalleryProps) {
  const safeItems = items && items.length > 0 ? items : DEFAULT_ITEMS;
  const clampIdx = (i: number) => Math.max(0, Math.min(safeItems.length - 1, Math.round(i)));
  const [active, setActive] = useState(() => clampIdx(defaultActive));
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setActive(clampIdx(defaultActive));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultActive, safeItems.length]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const safeRatio = Math.max(1.2, Math.min(6, Number.isFinite(expandRatio) ? expandRatio : 3.2));
  const safeHeight = Math.max(140, Math.min(420, Number.isFinite(height) ? height : 220));

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActive((idx + 1) % safeItems.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActive((idx - 1 + safeItems.length) % safeItems.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(safeItems.length - 1);
    }
  };

  return (
    <div
      className={className}
      role="group"
      aria-label="Expandable gallery"
      style={{
        display: "flex",
        gap: 8,
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        height: safeHeight,
        overflow: "hidden",
        ...style,
      }}
    >
      {safeItems.map((item, i) => {
        const isOpen = i === active;
        return (
          <button
            key={item.id}
            type="button"
            aria-expanded={isOpen}
            onClick={() => setActive(i)}
            onPointerEnter={hoverExpand ? (e) => { if (e.pointerType !== "touch") setActive(i); } : undefined}
            onFocus={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            style={{
              position: "relative",
              flexGrow: isOpen ? safeRatio : 1,
              flexShrink: 1,
              flexBasis: 0,
              minWidth: 32,
              height: "100%",
              padding: isOpen ? "14px 14px 14px" : "14px 6px",
              borderRadius: 14,
              border: isOpen
                ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
                : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
              background: isOpen
                ? `linear-gradient(160deg, hsla(${item.hue}, 55%, 44%, 0.18), color-mix(in srgb, currentColor 4%, transparent))`
                : "color-mix(in srgb, currentColor 4%, transparent)",
              color: "inherit",
              overflow: "hidden",
              cursor: "pointer",
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              transition: reduced
                ? "none"
                : "flex-grow 460ms cubic-bezier(0.22, 1, 0.36, 1), border-color 260ms ease, background 260ms ease",
              outlineOffset: 2,
            }}
          >
            <MotifArt motif={item.motif} hue={item.hue} />
            <span
              style={{
                position: "relative",
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: isOpen ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
                opacity: isOpen ? 1 : 0.72,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "100%",
              }}
            >
              {isOpen ? item.tag : String(i + 1).padStart(2, "0")}
            </span>

            <div
              style={{
                position: "absolute",
                left: 14,
                right: 14,
                bottom: 14,
                opacity: isOpen ? 1 : 0,
                transform: isOpen || reduced ? "translateY(0)" : "translateY(10px)",
                transition: reduced
                  ? "none"
                  : isOpen
                    ? "opacity 320ms ease 110ms, transform 360ms cubic-bezier(0.22, 1, 0.36, 1) 110ms"
                    : "opacity 120ms ease",
                pointerEvents: isOpen ? "auto" : "none",
              }}
            >
              <div style={{ fontWeight: 750, fontSize: 15.5, lineHeight: 1.2, marginBottom: 4 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 12.5, opacity: 0.78, lineHeight: 1.4 }}>{item.caption}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default ExpandGallery;
