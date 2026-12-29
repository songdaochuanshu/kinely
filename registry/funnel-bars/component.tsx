import { useEffect, useMemo, useRef, useState } from "react";

export interface FunnelStageItem {
  label: string;
  value: number;
}

export interface FunnelBarsProps {
  /** Comma-separated descending stage counts. */
  values?: string;
  /** Comma-separated stage names. */
  labels?: string;
  /** Optional explicit funnel stage list. */
  stages?: FunnelStageItem[];
  /** Center bars symmetrically like a classic funnel. */
  centered?: boolean;
  /** Stagger delay between stages in ms. */
  stagger?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * FunnelBars — conversion funnel chart where horizontal bars expand
 * with staggered scaleX transforms on viewport entry, showing tabular
 * counts and conversion percentages. Instant under reduced motion.
 */
export function FunnelBars({
  values = "1200,840,520,310",
  labels = "Visited,Previewed,Copied,Shipped",
  stages,
  centered = true,
  stagger = 95,
  className,
  style,
}: FunnelBarsProps) {
  const list = useMemo<FunnelStageItem[]>(() => {
    if (stages && stages.length > 0) {
      return stages.map((s) => ({
        label: String(s.label ?? ""),
        value: Number.isFinite(s.value) ? Math.max(0, s.value) : 0,
      }));
    }
    const nums = String(values ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n >= 0);
    const lbls = String(labels ?? "")
      .split(",")
      .map((s) => s.trim());
    const safe = nums.length > 0 ? nums : [1200, 840, 520, 310];
    return safe.map((v, i) => ({ label: lbls[i] || `Stage ${i + 1}`, value: v }));
  }, [values, labels, stages]);

  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setShown(true);
      return;
    }
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setShown(true);
    };
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setShown(true);
            io?.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, []);

  const topVal = Math.max(1, list[0]?.value ?? 1, ...list.map((s) => s.value));
  const safeStagger = Math.max(0, Math.min(300, Number.isFinite(stagger) ? stagger : 95));
  const active = shown || reduced;

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Conversion funnel"
      className={className}
      style={{
        width: "100%",
        maxWidth: 440,
        margin: "0 auto",
        display: "grid",
        gap: 9,
        ...style,
      }}
    >
      {list.map((stage, i) => {
        const ratio = Math.max(0.08, stage.value / topVal);
        const pct = Math.round((stage.value / topVal) * 100);
        const isSel = hoverIdx === i;
        const delay = i * safeStagger;

        return (
          <div
            key={`${stage.label}-${i}`}
            tabIndex={0}
            aria-label={`${stage.label}: ${stage.value} (${pct}%)`}
            onPointerEnter={() => setHoverIdx(i)}
            onPointerLeave={() => setHoverIdx(null)}
            onFocus={() => setHoverIdx(i)}
            onBlur={() => setHoverIdx((c) => (c === i ? null : c))}
            style={{
              display: "grid",
              gap: 4,
              outlineOffset: 3,
              borderRadius: 8,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                fontSize: 12.5,
                paddingInline: 2,
              }}
            >
              <span style={{ fontWeight: 650 }}>{stage.label}</span>
              <span
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 11.5,
                  fontVariantNumeric: "tabular-nums",
                  opacity: isSel ? 1 : 0.76,
                  color: isSel ? "var(--accent-ink, var(--kinely-accent, #bef264))" : "inherit",
                }}
              >
                {stage.value.toLocaleString("en-US")} · {pct}%
              </span>
            </div>

            <div
              aria-hidden="true"
              style={{
                height: 24,
                borderRadius: 7,
                background: "color-mix(in srgb, currentColor 7%, transparent)",
                display: "flex",
                justifyContent: centered ? "center" : "flex-start",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(ratio * 100).toFixed(1)}%`,
                  height: "100%",
                  borderRadius: 7,
                  background:
                    isSel || i === list.length - 1
                      ? "var(--kinely-accent, #bef264)"
                      : `color-mix(in srgb, var(--accent-ink, #bef264) ${Math.max(30, 82 - i * 16)}%, transparent)`,
                  transformOrigin: centered ? "50% 50%" : "0% 50%",
                  transform: active ? "scaleX(1)" : "scaleX(0)",
                  transition: reduced
                    ? "none"
                    : `transform 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, background 180ms ease`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default FunnelBars;
