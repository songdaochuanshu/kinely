import { useEffect, useMemo, useRef, useState } from "react";

export interface HorizontalScrollItem {
  id: string;
  tag: string;
  title: string;
  detail: string;
}

export interface HorizontalScrollProps {
  /** Number of built-in demo tiles when `items` is not provided. */
  cardCount?: number;
  /** Translate vertical mouse-wheel movement into horizontal scrolling. */
  wheelTranslate?: boolean;
  /** Enable CSS scroll-snap alignment on cards. */
  snap?: boolean;
  /** Gap between tiles in px. */
  gap?: number;
  /** Optional custom horizontal items. */
  items?: HorizontalScrollItem[];
  className?: string;
  style?: React.CSSProperties;
}

const CATALOG_TILES: HorizontalScrollItem[] = [
  { id: "1", tag: "01 // CANVAS", title: "Offscreen Pause", detail: "Zero idle rAF ticks outside viewport." },
  { id: "2", tag: "02 // MOTION", title: "Reduced Fallback", detail: "Respects OS motion preferences." },
  { id: "3", tag: "03 // MOBILE", title: "390px Checked", detail: "Verified on narrow phone screens." },
  { id: "4", tag: "04 // THEME", title: "Dark & Warm Paper", detail: "Contrast-tuned for both palettes." },
  { id: "5", tag: "05 // FOCUS", title: "Keyboard Ready", detail: "Visible focus rings and arrow keys." },
  { id: "6", tag: "06 // SOURCE", title: "Self-Contained", detail: "Pure React + TS, zero runtime deps." },
  { id: "7", tag: "07 // CLI", title: "shadcn Registry", detail: "One-line install into your project." },
  { id: "8", tag: "08 // AI", title: "Prompt & llms.txt", detail: "Structured specs for coding agents." },
];

/**
 * HorizontalScroll — horizontal card strip supporting pointer drag,
 * optional wheel-to-horizontal translation, prev/next buttons, and a
 * live progress rail. Uses absolute track sizing so it never stretches
 * a parent CSS Grid column.
 */
export function HorizontalScroll({
  cardCount = 6,
  wheelTranslate = true,
  snap = false,
  gap = 12,
  items,
  className,
  style,
}: HorizontalScrollProps) {
  const safeCount = Math.max(2, Math.min(10, Math.round(Number.isFinite(cardCount) ? cardCount : 6)));
  const safeGap = Math.max(6, Math.min(28, Number.isFinite(gap) ? gap : 12));

  const list = useMemo(() => {
    if (items && items.length > 0) return items;
    return Array.from({ length: safeCount }, (_, i) => {
      const base = CATALOG_TILES[i % CATALOG_TILES.length];
      return { ...base, id: `${i}` };
    });
  }, [items, safeCount]);

  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ down: false, startX: 0, startLeft: 0, moved: false });
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;

    let raf = 0;
    const sync = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? Math.max(0, Math.min(1, el.scrollLeft / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    const onWheel = (e: WheelEvent) => {
      if (!wheelTranslate) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = el.scrollLeft >= max - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    sync();

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
    };
  }, [wheelTranslate, list.length, safeGap]);

  const stepBy = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 210, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div
      className={className}
      role="toolbar"
      aria-label="Horizontal scroll strip"
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 10,
        ...style,
      }}
    >
      <div
        ref={railRef}
        tabIndex={0}
        onPointerDown={(e) => {
          const el = railRef.current;
          if (!el || e.pointerType === "touch") return;
          dragRef.current = { down: true, startX: e.clientX, startLeft: el.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const el = railRef.current;
          const d = dragRef.current;
          if (!el || !d.down) return;
          const dx = e.clientX - d.startX;
          if (Math.abs(dx) > 4) d.moved = true;
          el.scrollLeft = d.startLeft - dx;
        }}
        onPointerUp={() => {
          dragRef.current.down = false;
        }}
        onPointerLeave={() => {
          dragRef.current.down = false;
        }}
        onClickCapture={(e) => {
          if (dragRef.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            dragRef.current.moved = false;
          }
        }}
        style={{
          display: "flex",
          gap: safeGap,
          overflowX: "auto",
          scrollbarWidth: "none",
          scrollSnapType: snap ? "x mandatory" : undefined,
          padding: "2px 2px 6px",
          cursor: "grab",
          outlineOffset: 3,
          borderRadius: 14,
          userSelect: "none",
        }}
      >
        {list.map((item) => (
          <div
            key={item.id}
            style={{
              flex: "0 0 186px",
              scrollSnapAlign: snap ? "start" : undefined,
              padding: "14px 16px",
              borderRadius: 14,
              border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
              background: "color-mix(in srgb, currentColor 4%, transparent)",
              textAlign: "left",
            }}
          >
            <span
              style={{
                display: "block",
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 10.5,
                letterSpacing: "0.1em",
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                marginBottom: 6,
              }}
            >
              {item.tag}
            </span>
            <strong style={{ display: "block", fontSize: 15, marginBottom: 4 }}>{item.title}</strong>
            <span style={{ display: "block", fontSize: 12.5, opacity: 0.72, lineHeight: 1.45 }}>
              {item.detail}
            </span>
          </div>
        ))}
      </div>

      {/* Progress rail + Prev/Next controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          aria-hidden="true"
          style={{
            flex: 1,
            height: 3,
            borderRadius: 999,
            background: "color-mix(in srgb, currentColor 14%, transparent)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "35%",
              height: "100%",
              borderRadius: 999,
              background: "var(--accent-ink, var(--kinely-accent, #bef264))",
              transform: `translateX(${(progress * 185).toFixed(1)}%)`,
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <button
            type="button"
            aria-label="Scroll left"
            onClick={() => stepBy(-1)}
            style={{
              border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
              background: "transparent",
              color: "inherit",
              borderRadius: 999,
              padding: "2px 9px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Scroll right"
            onClick={() => stepBy(1)}
            style={{
              border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
              background: "transparent",
              color: "inherit",
              borderRadius: 999,
              padding: "2px 9px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}

export default HorizontalScroll;
