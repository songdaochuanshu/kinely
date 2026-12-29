import { useEffect, useRef, useState } from "react";

export interface DockNavItem {
  id: string;
  label: string;
  icon: "home" | "grid" | "spark" | "pulse" | "code";
}

export interface DockNavProps {
  /** Peak scale multiplier directly under the cursor. */
  magnification?: number;
  /** Horizontal proximity radius in px where magnification takes effect. */
  distance?: number;
  /** Show mono tooltips above hovered or focused items. */
  showLabels?: boolean;
  /** Custom navigation items (uses 5 geometric Kinely icons by default). */
  items?: DockNavItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_ITEMS: DockNavItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "grid", label: "Library", icon: "grid" },
  { id: "spark", label: "Motion", icon: "spark" },
  { id: "pulse", label: "Metrics", icon: "pulse" },
  { id: "code", label: "Source", icon: "code" },
];

function DockIcon({ icon }: { icon: DockNavItem["icon"] }) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (icon) {
    case "home":
      return (
        <svg {...common}>
          <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "grid":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />
        </svg>
      );
    case "pulse":
      return (
        <svg {...common}>
          <path d="M3 13h4l2.5-6 4.5 11 2.5-5H21" />
        </svg>
      );
    case "code":
      return (
        <svg {...common}>
          <path d="M8.5 7L3.5 12l5 5" />
          <path d="M15.5 7l5 5-5 5" />
          <path d="M13.5 5.5l-3 13" />
        </svg>
      );
  }
}

/**
 * DockNav — tactile magnification toolbar where tiles rise smoothly
 * along a cosine proximity curve as the pointer sweeps across. Supports
 * keyboard Left/Right navigation, active indicator dots, and stays still
 * on touch and under prefers-reduced-motion.
 */
export function DockNav({
  magnification = 1.45,
  distance = 110,
  showLabels = true,
  items = DEFAULT_ITEMS,
  activeId,
  onSelect,
  className,
  style,
}: DockNavProps) {
  const safeItems = items && items.length > 0 ? items : DEFAULT_ITEMS;
  const barRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pointerX, setPointerX] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [internalActive, setInternalActive] = useState(safeItems[0].id);
  const [reduced, setReduced] = useState(false);

  const selected = activeId ?? internalActive;
  const safeMag = Math.max(1, Math.min(2, Number.isFinite(magnification) ? magnification : 1.45));
  const safeDist = Math.max(40, Math.min(260, Number.isFinite(distance) ? distance : 110));

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const scaleFor = (idx: number): number => {
    if (reduced || pointerX === null) return 1;
    const btn = itemRefs.current[idx];
    const bar = barRef.current;
    if (!btn || !bar) return 1;
    const bRect = btn.getBoundingClientRect();
    const barRect = bar.getBoundingClientRect();
    const center = bRect.left - barRect.left + bRect.width / 2;
    const d = Math.abs(pointerX - center);
    if (d >= safeDist) return 1;
    // Smooth cosine bell curve from 1..safeMag
    const influence = (Math.cos((d / safeDist) * Math.PI) + 1) * 0.5;
    return 1 + (safeMag - 1) * influence;
  };

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % safeItems.length;
      itemRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + safeItems.length) % safeItems.length;
      itemRefs.current[prev]?.focus();
    }
  };

  return (
    <div
      ref={barRef}
      role="toolbar"
      aria-label="Dock navigation"
      className={className}
      onPointerMove={(e) => {
        if (e.pointerType === "touch" || reduced) return;
        const rect = barRef.current?.getBoundingClientRect();
        if (rect) setPointerX(e.clientX - rect.left);
      }}
      onPointerLeave={() => {
        setPointerX(null);
        setHoveredIdx(null);
      }}
      style={{
        display: "inline-flex",
        alignItems: "flex-end",
        gap: "clamp(6px, 2vw, 12px)",
        padding: "10px 14px 12px",
        borderRadius: 22,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 5%, transparent)",
        maxWidth: "100%",
        ...style,
      }}
    >
      {safeItems.map((item, i) => {
        const sc = scaleFor(i);
        const lift = (sc - 1) * 26;
        const isActive = item.id === selected;
        const showTip = showLabels && (hoveredIdx === i || focusedIdx === i);

        return (
          <div
            key={item.id}
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {showTip ? (
              <span
                role="tooltip"
                style={{
                  position: "absolute",
                  bottom: "calc(100% + 14px)",
                  left: "50%",
                  transform: `translate(-50%, ${-lift}px)`,
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 11,
                  letterSpacing: "0.06em",
                  whiteSpace: "nowrap",
                  padding: "3px 8px",
                  borderRadius: 6,
                  background: "var(--kinely-accent, #bef264)",
                  color: "var(--kinely-on-accent, #16200a)",
                  fontWeight: 700,
                  pointerEvents: "none",
                }}
              >
                {item.label}
              </span>
            ) : null}

            <button
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              aria-label={item.label}
              aria-pressed={isActive}
              onClick={() => {
                setInternalActive(item.id);
                onSelect?.(item.id);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") setHoveredIdx(i);
              }}
              onFocus={() => setFocusedIdx(i)}
              onBlur={() => setFocusedIdx((cur) => (cur === i ? null : cur))}
              onKeyDown={(e) => onKeyDown(e, i)}
              style={{
                width: "clamp(38px, 10vw, 46px)",
                height: "clamp(38px, 10vw, 46px)",
                borderRadius: 13,
                border: isActive
                  ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
                  : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
                background: isActive
                  ? "var(--chip, color-mix(in srgb, currentColor 12%, transparent))"
                  : "var(--surface, color-mix(in srgb, currentColor 4%, transparent))",
                color: isActive ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                padding: 0,
                transformOrigin: "50% 100%",
                transform: `translateY(${-lift.toFixed(1)}px) scale(${sc.toFixed(3)})`,
                transition:
                  pointerX !== null
                    ? "transform 85ms ease-out, border-color 180ms ease"
                    : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease",
                outlineOffset: 3,
              }}
            >
              <DockIcon icon={item.icon} />
            </button>

            <span
              aria-hidden="true"
              style={{
                width: 4,
                height: 4,
                borderRadius: "50%",
                marginTop: 5,
                background: "var(--accent-ink, var(--kinely-accent, #bef264))",
                opacity: isActive ? 1 : 0,
                transition: "opacity 200ms ease",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

export default DockNav;
