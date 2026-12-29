import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type TabsPillSize = "sm" | "md";

export interface TabPillItem {
  id: string;
  label: string;
}

export interface TabsPillProps {
  /** Pipe-separated tab labels (used when `items` is not provided). */
  tabs?: string;
  /** Optional explicit tab definitions. */
  items?: TabPillItem[];
  /** Initially selected tab index (uncontrolled mode). */
  defaultIndex?: number;
  /** Controlled selected tab index. */
  value?: number;
  /** Pill sizing preset. */
  size?: TabsPillSize;
  /** Stretch tabs evenly across container width. */
  fullWidth?: boolean;
  onChange?: (index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * TabsPill — WAI-ARIA tablist with a sliding acid-lime capsule indicator
 * measured via ResizeObserver so it stays pixel-accurate across viewport
 * changes. Supports ArrowLeft/ArrowRight/Home/End and snaps immediately
 * under prefers-reduced-motion.
 */
export function TabsPill({
  tabs = "Overview|Motion|Tokens|Code",
  items,
  defaultIndex = 0,
  value,
  size = "md",
  fullWidth = false,
  onChange,
  className,
  style,
}: TabsPillProps) {
  const list = useMemo<TabPillItem[]>(() => {
    if (items && items.length > 0) return items;
    const parts = String(tabs ?? "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    const safe = parts.length > 0 ? parts : ["Overview", "Motion", "Code"];
    return safe.map((label, idx) => ({ id: `tab-${idx}`, label }));
  }, [tabs, items]);

  const clamp = useCallback(
    (idx: number) => Math.max(0, Math.min(list.length - 1, Math.round(Number.isFinite(idx) ? idx : 0))),
    [list.length],
  );

  const [internal, setInternal] = useState(() => clamp(defaultIndex));
  const active = value !== undefined ? clamp(value) : clamp(internal);

  const trackRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setInternal(clamp(defaultIndex));
  }, [defaultIndex, clamp]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const measure = useCallback(() => {
    const btn = btnRefs.current[active];
    if (!btn) return;
    setPill({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
  }, [active]);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [measure, list, size, fullWidth]);

  const select = (idx: number) => {
    const next = clamp(idx);
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let target: number | null = null;
    if (e.key === "ArrowRight") target = (idx + 1) % list.length;
    else if (e.key === "ArrowLeft") target = (idx - 1 + list.length) % list.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = list.length - 1;
    if (target !== null) {
      e.preventDefault();
      select(target);
      btnRefs.current[target]?.focus();
    }
  };

  const pad = size === "sm" ? "6px clamp(8px, 2.4vw, 12px)" : "8px clamp(10px, 2.8vw, 16px)";
  const fontSize = size === "sm" ? 12.5 : "clamp(12.5px, 3.2vw, 14.5px)";

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label="Tabs"
      className={className}
      style={{
        position: "relative",
        display: fullWidth ? "flex" : "inline-flex",
        width: fullWidth ? "100%" : "auto",
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        overflowX: "auto",
        scrollbarWidth: "none",
        alignItems: "center",
        padding: 4,
        borderRadius: 999,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 5%, transparent)",
        ...style,
      }}
    >
      {/* Gliding capsule indicator */}
      {pill.ready ? (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: 0,
            width: pill.width,
            borderRadius: 999,
            background: "var(--kinely-accent, #bef264)",
            transform: `translateX(${pill.left}px)`,
            transition: reduced
              ? "none"
              : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 340ms cubic-bezier(0.22, 1, 0.36, 1)",
            pointerEvents: "none",
          }}
        />
      ) : null}

      {list.map((tab, i) => {
        const isSelected = i === active;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            style={{
              position: "relative",
              zIndex: 1,
              flex: fullWidth ? "1 1 0" : "0 0 auto",
              padding: pad,
              border: 0,
              borderRadius: 999,
              background: "transparent",
              color: isSelected ? "var(--kinely-on-accent, #16200a)" : "inherit",
              opacity: isSelected ? 1 : 0.72,
              font: "inherit",
              fontWeight: 650,
              fontSize,
              whiteSpace: "nowrap",
              cursor: "pointer",
              outlineOffset: 2,
              transition: reduced ? "none" : "color 220ms ease, opacity 220ms ease",
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default TabsPill;
