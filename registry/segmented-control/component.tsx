import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface SegmentedControlProps {
  /** Pipe-separated option labels. */
  options?: string;
  /** Optional explicit list of options. */
  items?: string[];
  /** Initially active option index. */
  defaultIndex?: number;
  /** Controlled active index. */
  value?: number;
  /** Stretch evenly across parent width. */
  fullWidth?: boolean;
  /** Compact height preset. */
  dense?: boolean;
  onChange?: (index: number, label: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * SegmentedControl — architectural recessed radio switcher with a
 * spring-gliding elevated plate measured via ResizeObserver and full
 * ArrowLeft/ArrowRight roving keyboard focus.
 */
export function SegmentedControl({
  options = "Canvas|SVG|CSS",
  items,
  defaultIndex = 0,
  value,
  fullWidth = false,
  dense = false,
  onChange,
  className,
  style,
}: SegmentedControlProps) {
  const list = useMemo(() => {
    if (items && items.length > 0) return items.map((s) => String(s)).filter(Boolean);
    const parsed = String(options ?? "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    return parsed.length > 0 ? parsed : ["Canvas", "SVG", "CSS"];
  }, [options, items]);

  const clamp = useCallback(
    (i: number) => Math.max(0, Math.min(list.length - 1, Math.round(Number.isFinite(i) ? i : 0))),
    [list.length],
  );

  const [internal, setInternal] = useState(() => clamp(defaultIndex));
  const active = value !== undefined ? clamp(value) : clamp(internal);

  const hostRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [plate, setPlate] = useState({ left: 0, width: 0, ready: false });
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
    setPlate({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
  }, [active]);

  useEffect(() => {
    measure();
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, list, fullWidth, dense]);

  const select = (i: number) => {
    const next = clamp(i);
    if (value === undefined) setInternal(next);
    onChange?.(next, list[next]);
  };

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let target: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") target = (idx + 1) % list.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") target = (idx - 1 + list.length) % list.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = list.length - 1;
    if (target !== null) {
      e.preventDefault();
      select(target);
      btnRefs.current[target]?.focus();
    }
  };

  return (
    <div
      ref={hostRef}
      role="radiogroup"
      aria-label="Segmented options"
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
        padding: 4,
        borderRadius: 12,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 6%, transparent)",
        ...style,
      }}
    >
      {plate.ready ? (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: 0,
            width: plate.width,
            borderRadius: 8,
            background: "var(--surface, #141b13)",
            border: "1px solid var(--accent-ink, var(--kinely-accent, #bef264))",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.16)",
            transform: `translateX(${plate.left}px)`,
            transition: reduced
              ? "none"
              : "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), width 300ms cubic-bezier(0.22, 1, 0.36, 1)",
            pointerEvents: "none",
          }}
        />
      ) : null}

      {list.map((label, i) => {
        const isSel = i === active;
        return (
          <button
            key={`${label}-${i}`}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSel}
            tabIndex={isSel ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            style={{
              position: "relative",
              zIndex: 1,
              flex: fullWidth ? "1 1 0" : "0 0 auto",
              padding: dense ? "6px clamp(10px, 3vw, 15px)" : "9px clamp(12px, 3.4vw, 20px)",
              border: 0,
              borderRadius: 8,
              background: "transparent",
              color: isSel ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
              opacity: isSel ? 1 : 0.7,
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontWeight: 700,
              fontSize: dense ? 12.5 : 13.5,
              letterSpacing: "0.04em",
              whiteSpace: "nowrap",
              cursor: "pointer",
              outlineOffset: 2,
              transition: reduced ? "none" : "color 180ms ease, opacity 180ms ease",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
