import { useCallback, useEffect, useRef, useState } from "react";

export type ScrambleTrigger = "view" | "hover" | "both";
export type ScrambleCharset = "mono" | "binary" | "alpha";

export interface ScrambleTextProps {
  /** Target string that resolves out of scrambled glyphs. */
  text?: string;
  /** Total decode duration in ms. */
  duration?: number;
  /** When decoding fires: viewport entry, hover/focus, or both. */
  trigger?: ScrambleTrigger;
  /** Character pool used during the cipher scramble phase. */
  charset?: ScrambleCharset;
  className?: string;
  style?: React.CSSProperties;
}

const CHARSETS: Record<ScrambleCharset, string> = {
  mono: "01/\\<>[]#+=*_-:;",
  binary: "01",
  alpha: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
};

/**
 * ScrambleText — decodes characters left-to-right out of crisp mono
 * cipher glyphs on viewport entry and/or hover/focus. Screen readers
 * always receive the plain decoded text; reduced motion shows it
 * immediately with zero flicker.
 */
export function ScrambleText({
  text = "KINELY // MOTION SYSTEM",
  duration = 900,
  trigger = "both",
  charset = "mono",
  className,
  style,
}: ScrambleTextProps) {
  const safeText = String(text ?? "");
  const ref = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const [rendered, setRendered] = useState(safeText);
  const [lockedCount, setLockedCount] = useState(safeText.length);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);

  const runDecode = useCallback(() => {
    stop();
    if (!safeText || reducedRef.current || !visibleRef.current) {
      setRendered(safeText);
      setLockedCount(safeText.length);
      return;
    }

    const pool = CHARSETS[charset] ?? CHARSETS.mono;
    const safeDur = Math.max(120, Number.isFinite(duration) ? duration : 900);
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      if (!visibleRef.current || document.hidden) {
        stop();
        setRendered(safeText);
        setLockedCount(safeText.length);
        return;
      }
      const p = Math.min(1, (now - start) / safeDur);
      // Smooth deceleration so the last characters settle with weight
      const eased = 1 - Math.pow(1 - p, 2.2);
      const locked = Math.floor(eased * safeText.length);
      frame++;

      let out = "";
      for (let i = 0; i < safeText.length; i++) {
        const ch = safeText[i];
        if (i < locked || ch === " " || ch === "\n") {
          out += ch;
        } else {
          // Deterministic fast cycling per slot so it reads crisp, not noisy
          const idx = (i * 7 + Math.floor(frame * 0.6)) % pool.length;
          out += pool[idx];
        }
      }
      setRendered(out);
      setLockedCount(locked);

      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setRendered(safeText);
        setLockedCount(safeText.length);
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [safeText, duration, charset, stop]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onMotion = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
      if (e.matches) {
        stop();
        setRendered(safeText);
        setLockedCount(safeText.length);
      }
    };
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    let triggeredOnce = false;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          visibleRef.current = entry.isIntersecting;
          if (!entry.isIntersecting) {
            stop();
          } else if (!triggeredOnce && (trigger === "view" || trigger === "both")) {
            triggeredOnce = true;
            runDecode();
          }
        },
        { threshold: 0.2 },
      );
      io.observe(el);
    }

    return () => {
      stop();
      io?.disconnect();
      mq.removeEventListener("change", onMotion);
    };
  }, [safeText, trigger, runDecode, stop]);

  // Keep text synced when prop changes in hover-only mode
  useEffect(() => {
    setRendered(safeText);
    setLockedCount(safeText.length);
  }, [safeText]);

  const interactive = trigger === "hover" || trigger === "both";
  const resolvedPart = rendered.slice(0, lockedCount);
  const activePart = rendered.slice(lockedCount);

  return (
    <span
      ref={ref}
      className={className}
      aria-label={safeText}
      tabIndex={interactive ? 0 : undefined}
      onPointerEnter={interactive ? runDecode : undefined}
      onFocus={interactive ? runDecode : undefined}
      style={{
        display: "inline-block",
        fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)",
        fontVariantNumeric: "tabular-nums",
        cursor: interactive ? "pointer" : "default",
        outlineOffset: 4,
        borderRadius: 6,
        ...style,
      }}
    >
      <span aria-hidden="true">
        <span>{resolvedPart}</span>
        {activePart ? (
          <span style={{ color: "var(--accent-ink, var(--kinely-accent, #bef264))", opacity: 0.9 }}>
            {activePart}
          </span>
        ) : null}
      </span>
    </span>
  );
}

export default ScrambleText;
