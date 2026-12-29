import { useEffect, useMemo, useRef, useState } from "react";

export interface TypewriterProps {
  /** Pipe-separated phrases to cycle, or a single sentence. */
  text?: string;
  /** Optional explicit phrase array (overrides `text` when non-empty). */
  phrases?: string[];
  /** Typing cadence in ms per character. */
  speed?: number;
  /** Hold duration after completing a phrase, ms. */
  pause?: number;
  /** Cycle phrases continuously when true. */
  loop?: boolean;
  /** Show the blinking Kinely block cursor. */
  cursor?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const KEYFRAMES = `
@keyframes kn-tw-blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kn-tw-caret { animation: none !important; opacity: 1 !important; }
}
`;

/**
 * Typewriter — tactile phrase typer with a crisp blinking caret and
 * zero layout shift (reserves height via an invisible sizer). Pauses
 * automatically when offscreen or hidden, and renders the first phrase
 * statically under prefers-reduced-motion.
 */
export function Typewriter({
  text = "Hand-tuned motion|Zero runtime bloat|Code you actually own",
  phrases,
  speed = 65,
  pause = 1800,
  loop = true,
  cursor = true,
  className,
  style,
}: TypewriterProps) {
  const list = useMemo(() => {
    if (phrases && phrases.length > 0) {
      return phrases.map((s) => String(s)).filter((s) => s.length > 0);
    }
    return String(text ?? "")
      .split("|")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }, [text, phrases]);

  const safeList = list.length > 0 ? list : [""];
  const longest = useMemo(
    () => safeList.reduce((a, b) => (b.length > a.length ? b : a), ""),
    [safeList],
  );

  const rootRef = useRef<HTMLSpanElement>(null);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = rootRef.current;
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

  // Reset indices cleanly when phrases change
  useEffect(() => {
    setPhraseIdx(0);
    setCharCount(0);
    setDeleting(false);
  }, [text, phrases]);

  const active = visible && tabVisible && !reduced;
  const currentPhrase = safeList[phraseIdx % safeList.length] ?? "";

  useEffect(() => {
    if (!active || currentPhrase.length === 0) return;

    const safeSpeed = Math.max(15, Number.isFinite(speed) ? speed : 65);
    const safePause = Math.max(200, Number.isFinite(pause) ? pause : 1800);

    let delay = safeSpeed;
    let nextAction: () => void;

    if (!deleting) {
      if (charCount < currentPhrase.length) {
        // Subtle human micro-cadence deterministic from char index
        delay = safeSpeed * (charCount % 4 === 0 ? 1.25 : 0.9);
        nextAction = () => setCharCount((c) => c + 1);
      } else {
        const isLast = phraseIdx >= safeList.length - 1;
        if (!loop && isLast) return;
        if (safeList.length === 1 && !loop) return;
        delay = safePause;
        nextAction = () => setDeleting(true);
      }
    } else {
      if (charCount > 0) {
        delay = Math.max(16, safeSpeed * 0.45);
        nextAction = () => setCharCount((c) => Math.max(0, c - 1));
      } else {
        delay = 220;
        nextAction = () => {
          setDeleting(false);
          setPhraseIdx((i) => (i + 1) % safeList.length);
        };
      }
    }

    const timer = window.setTimeout(nextAction, delay);
    return () => window.clearTimeout(timer);
  }, [active, charCount, deleting, phraseIdx, currentPhrase, safeList.length, speed, pause, loop]);

  const shownText = reduced ? safeList[0] : currentPhrase.slice(0, charCount);
  const fullAccessible = safeList[0] || "";

  return (
    <span
      ref={rootRef}
      className={className}
      aria-label={fullAccessible}
      style={{
        display: "inline-grid",
        alignItems: "center",
        fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)",
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      {/* Hidden longest phrase reserves exact vertical & horizontal footprint */}
      <span
        aria-hidden="true"
        style={{
          gridArea: "1 / 1",
          visibility: "hidden",
          pointerEvents: "none",
          whiteSpace: "pre-wrap",
          paddingRight: "0.75ch",
        }}
      >
        {longest || "\u00A0"}
      </span>
      <span
        aria-hidden="true"
        style={{
          gridArea: "1 / 1",
          whiteSpace: "pre-wrap",
        }}
      >
        {shownText}
        {cursor && !reduced ? (
          <span
            className="kn-tw-caret"
            style={{
              display: "inline-block",
              width: "0.52ch",
              height: "0.95em",
              marginLeft: "0.14ch",
              verticalAlign: "-0.12em",
              borderRadius: 2,
              background: "var(--accent-ink, var(--kinely-accent, #bef264))",
              animation: active ? "kn-tw-blink 950ms steps(1) infinite" : "none",
            }}
          />
        ) : null}
      </span>
    </span>
  );
}

export default Typewriter;
