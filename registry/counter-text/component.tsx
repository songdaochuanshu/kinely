import { useEffect, useMemo, useRef, useState } from "react";

export interface CounterTextProps {
  /** Prose sentence containing one or more inline numbers to roll up. */
  text?: string;
  /** Roll-up duration in ms. */
  duration?: number;
  /** Style inline numbers inside subtle mono pills. */
  pill?: boolean;
  /** Re-run count whenever the phrase scrolls back into view. */
  repeat?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

type Token =
  | { kind: "str"; raw: string }
  | { kind: "num"; raw: string; target: number; decimals: number };

function tokenize(input: string): Token[] {
  const out: Token[] = [];
  const re = /-?\d+(?:\.\d+)?/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) !== null) {
    if (m.index > last) out.push({ kind: "str", raw: input.slice(last, m.index) });
    const raw = m[0];
    const dot = raw.indexOf(".");
    out.push({
      kind: "num",
      raw,
      target: Number(raw),
      decimals: dot >= 0 ? raw.length - dot - 1 : 0,
    });
    last = m.index + raw.length;
  }
  if (last < input.length) out.push({ kind: "str", raw: input.slice(last) });
  return out;
}

/**
 * CounterText — inline prose sentence whose embedded numeric figures
 * ease from 0 to their targets in place without shifting surrounding
 * text (each number reserves its exact final width in a grid cell).
 * Instant final copy under prefers-reduced-motion.
 */
export function CounterText({
  text = "72 components tuned at 60 fps with 0 runtime deps",
  duration = 1300,
  pill = true,
  repeat = false,
  className,
  style,
}: CounterTextProps) {
  const safeText = String(text ?? "");
  const tokens = useMemo(() => tokenize(safeText), [safeText]);
  const ref = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setProgress(1);
      return;
    }

    let raf = 0;
    let ran = false;
    const safeDur = Math.max(150, Math.min(4000, Number.isFinite(duration) ? duration : 1300));

    const startRun = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / safeDur);
        const eased = p === 1 ? 1 : 1 - Math.pow(2, -9 * p);
        setProgress(eased);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!ran || repeat) {
            ran = true;
            startRun();
          }
          if (!repeat) io.disconnect();
        } else if (repeat) {
          cancelAnimationFrame(raf);
          setProgress(0);
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [duration, repeat, safeText]);

  return (
    <span ref={ref} className={className} aria-label={safeText} style={{ lineHeight: 1.45, ...style }}>
      <span aria-hidden="true">
        {tokens.map((tok, i) => {
          if (tok.kind === "str") return <span key={i}>{tok.raw}</span>;
          const val = (tok.target * progress).toFixed(tok.decimals);
          return (
            <span
              key={i}
              style={{
                display: "inline-grid",
                verticalAlign: "baseline",
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontVariantNumeric: "tabular-nums",
                fontWeight: 800,
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
                background: pill ? "var(--chip, color-mix(in srgb, currentColor 9%, transparent))" : "transparent",
                border: pill ? "1px solid color-mix(in srgb, var(--accent-ink, #bef264) 32%, transparent)" : undefined,
                borderRadius: pill ? "0.3em" : undefined,
                padding: pill ? "0.02em 0.3em" : "0 0.04em",
                margin: pill ? "0 0.06em" : undefined,
              }}
            >
              <span style={{ gridArea: "1 / 1", visibility: "hidden", pointerEvents: "none" }}>{tok.raw}</span>
              <span style={{ gridArea: "1 / 1", textAlign: "right" }}>{val}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

export default CounterText;
