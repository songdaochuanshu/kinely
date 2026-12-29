import { useEffect, useRef, useState } from "react";

export interface FadeEdgeListProps {
  /** Comma-separated labels to render as list rows. */
  items?: string;
  /** Fixed scroll viewport height in pixels or any valid CSS height. */
  height?: number | string;
  /** Accessible name for the scrollable list region. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_ITEMS =
  "Understand the essentials,Keep important details close,Make room for the next idea,Return to what matters,Share a clear direction,Build a thoughtful finish";

/** A contained, keyboard-scrollable list with directional overflow fades. */
export function FadeEdgeList({
  items = DEFAULT_ITEMS,
  height = 240,
  label = "Scrollable list",
  className = "",
  style = {},
}: FadeEdgeListProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLUListElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasTopOverflow, setHasTopOverflow] = useState(false);
  const [hasBottomOverflow, setHasBottomOverflow] = useState(false);

  const rows = items
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const visibleRows = rows.length > 0 ? rows : DEFAULT_ITEMS.split(",");

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0 },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const measure = () => {
      const maxScroll = viewport.scrollHeight - viewport.clientHeight;
      setHasTopOverflow(viewport.scrollTop > 1);
      setHasBottomOverflow(maxScroll - viewport.scrollTop > 1);
    };

    measure();
    viewport.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure, { passive: true });

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(viewport);
      resizeObserver.observe(content);
    }

    return () => {
      viewport.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      resizeObserver?.disconnect();
    };
  }, [isVisible, visibleRows.length, height]);

  return (
    <div
      ref={frameRef}
      className={`kinely-fade-edge-list${className ? ` ${className}` : ""}`}
      style={{ height, ...style }}
    >
      <style>{`
        .kinely-fade-edge-list {
          --kinely-fel-surface: var(--card, var(--background, Canvas));
          position: relative;
          box-sizing: border-box;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          overflow: hidden;
          border: 1px solid color-mix(in srgb, currentColor 17%, transparent);
          border-radius: 14px;
          background: var(--kinely-fel-surface);
          color: inherit;
          text-align: left;
          isolation: isolate;
        }
        .kinely-fade-edge-list__viewport {
          box-sizing: border-box;
          width: 100%;
          height: 100%;
          min-width: 0;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-gutter: stable;
          scrollbar-color: color-mix(in srgb, currentColor 28%, transparent) transparent;
          scrollbar-width: thin;
          outline: none;
        }
        .kinely-fade-edge-list__viewport:focus-visible {
          outline: 2px solid var(--kinely-accent, Highlight);
          outline-offset: -3px;
        }
        .kinely-fade-edge-list__rows {
          box-sizing: border-box;
          min-width: 0;
          margin: 0;
          padding: 6px 10px;
          list-style: none;
        }
        .kinely-fade-edge-list__row {
          box-sizing: border-box;
          min-width: 0;
          padding: 12px 10px;
          overflow-wrap: anywhere;
          border-bottom: 1px solid color-mix(in srgb, currentColor 11%, transparent);
          font: inherit;
          font-size: 0.94em;
          line-height: 1.45;
        }
        .kinely-fade-edge-list__row:last-child { border-bottom: 0; }
        .kinely-fade-edge-list__edge {
          position: absolute;
          z-index: 1;
          right: 1px;
          left: 1px;
          height: 25px;
          pointer-events: none;
        }
        .kinely-fade-edge-list__edge--top {
          top: 1px;
          background: linear-gradient(to bottom, var(--kinely-fel-surface), color-mix(in srgb, var(--kinely-fel-surface) 0%, transparent));
        }
        .kinely-fade-edge-list__edge--bottom {
          bottom: 1px;
          background: linear-gradient(to top, var(--kinely-fel-surface), color-mix(in srgb, var(--kinely-fel-surface) 0%, transparent));
        }
        @media (max-width: 430px) {
          .kinely-fade-edge-list__rows { padding-right: 8px; padding-left: 8px; }
          .kinely-fade-edge-list__row { padding-right: 8px; padding-left: 8px; }
        }
      `}</style>
      <div
        ref={viewportRef}
        className="kinely-fade-edge-list__viewport"
        role="region"
        aria-label={label}
        aria-roledescription="scrollable list"
        tabIndex={0}
      >
        <ul ref={contentRef} className="kinely-fade-edge-list__rows" role="list">
          {visibleRows.map((item, index) => (
            <li className="kinely-fade-edge-list__row" key={`${index}-${item}`}>
              {item}
            </li>
          ))}
        </ul>
      </div>
      {hasTopOverflow && (
        <div
          className="kinely-fade-edge-list__edge kinely-fade-edge-list__edge--top"
          aria-hidden="true"
        />
      )}
      {hasBottomOverflow && (
        <div
          className="kinely-fade-edge-list__edge kinely-fade-edge-list__edge--bottom"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default FadeEdgeList;
