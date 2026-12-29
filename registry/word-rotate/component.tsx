import { useEffect, useMemo, useRef, useState } from "react";

export type WordRotateMode = "slide" | "flip" | "fade";

export interface WordRotateProps {
  /** Static leading text before the rotating word slot. */
  prefix?: string;
  /** Pipe-separated words to rotate through. */
  words?: string;
  /** Optional explicit word array (overrides `words` when non-empty). */
  wordList?: string[];
  /** Optional static trailing text after the slot. */
  suffix?: string;
  /** Time each word stays active, ms. */
  interval?: number;
  /** Transition motion style between words. */
  mode?: WordRotateMode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * WordRotate — swaps a highlighted word inside an editorial phrase
 * with zero layout shift (all candidate words share a hidden grid cell
 * so surrounding copy never jumps). Pauses offscreen and displays the
 * first word statically under prefers-reduced-motion.
 */
export function WordRotate({
  prefix = "Built to feel",
  words = "tactile|weightless|crisp|yours",
  wordList,
  suffix = "",
  interval = 2200,
  mode = "slide",
  className,
  style,
}: WordRotateProps) {
  const items = useMemo(() => {
    if (wordList && wordList.length > 0) {
      return wordList.map((w) => String(w)).filter(Boolean);
    }
    return String(words ?? "")
      .split("|")
      .map((w) => w.trim())
      .filter(Boolean);
  }, [words, wordList]);

  const safeItems = items.length > 0 ? items : ["tactile"];
  const ref = useRef<HTMLSpanElement>(null);
  const [idx, setIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => setVisible(entry.isIntersecting),
        { threshold: 0.1 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    setIdx(0);
    setPrevIdx(null);
  }, [words, wordList]);

  useEffect(() => {
    if (reduced || !visible || !tabVisible || safeItems.length <= 1) return;
    const ms = Math.max(600, Number.isFinite(interval) ? interval : 2200);
    const timer = window.setInterval(() => {
      setIdx((current) => {
        setPrevIdx(current);
        return (current + 1) % safeItems.length;
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [reduced, visible, tabVisible, interval, safeItems.length]);

  const activeWord = safeItems[idx % safeItems.length];
  const fullLabel = [prefix, activeWord, suffix].filter(Boolean).join(" ");

  const wordStyle = (state: "enter" | "exit" | "idle"): React.CSSProperties => {
    const base: React.CSSProperties = {
      gridArea: "1 / 1",
      display: "inline-block",
      whiteSpace: "nowrap",
      color: "var(--accent-ink, var(--kinely-accent, #bef264))",
      transition: reduced
        ? "none"
        : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, filter 420ms ease",
    };

    if (state === "enter") {
      return {
        ...base,
        opacity: 1,
        transform: "translateY(0) rotateX(0deg)",
        filter: "blur(0px)",
      };
    }
    if (state === "exit") {
      if (mode === "fade") {
        return { ...base, opacity: 0, transform: "scale(0.96)", filter: "blur(4px)", pointerEvents: "none" };
      }
      if (mode === "flip") {
        return {
          ...base,
          opacity: 0,
          transform: "translateY(-45%) rotateX(75deg)",
          transformOrigin: "50% 100%",
          pointerEvents: "none",
        };
      }
      return { ...base, opacity: 0, transform: "translateY(-105%)", pointerEvents: "none" };
    }
    // idle waiting below
    if (mode === "fade") {
      return { ...base, opacity: 0, transform: "scale(1.04)", filter: "blur(4px)", pointerEvents: "none", transition: "none" };
    }
    if (mode === "flip") {
      return {
        ...base,
        opacity: 0,
        transform: "translateY(45%) rotateX(-75deg)",
        transformOrigin: "50% 0%",
        pointerEvents: "none",
        transition: "none",
      };
    }
    return { ...base, opacity: 0, transform: "translateY(105%)", pointerEvents: "none", transition: "none" };
  };

  return (
    <span
      ref={ref}
      className={className}
      aria-label={fullLabel}
      style={{
        display: "inline-flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        justifyContent: "center",
        gap: "0.28em",
        ...style,
      }}
    >
      {prefix ? <span aria-hidden="true">{prefix}</span> : null}
      <span
        aria-hidden="true"
        style={{
          display: "inline-grid",
          overflow: "hidden",
          verticalAlign: "bottom",
          padding: "0 0.24em 0.08em",
          borderRadius: "0.24em",
          background: "var(--chip, color-mix(in srgb, currentColor 8%, transparent))",
          borderBottom: "2px solid var(--accent-ink, var(--kinely-accent, #bef264))",
          perspective: mode === "flip" ? 500 : undefined,
        }}
      >
        {/* Invisible sizer stack keeps width fixed to the widest word */}
        {safeItems.map((w, i) => (
          <span
            key={`sz-${i}`}
            style={{
              gridArea: "1 / 1",
              visibility: "hidden",
              pointerEvents: "none",
              whiteSpace: "nowrap",
              userSelect: "none",
            }}
          >
            {w}
          </span>
        ))}
        {/* Live animated word stack */}
        {safeItems.map((w, i) => {
          const isCurrent = i === idx % safeItems.length;
          const isPrev = !reduced && prevIdx !== null && i === prevIdx % safeItems.length && !isCurrent;
          const state = isCurrent ? "enter" : isPrev ? "exit" : "idle";
          return (
            <span key={`wd-${i}`} style={wordStyle(state)}>
              {w}
            </span>
          );
        })}
      </span>
      {suffix ? <span aria-hidden="true">{suffix}</span> : null}
    </span>
  );
}

export default WordRotate;
