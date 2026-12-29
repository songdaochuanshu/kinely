import { useEffect, useRef, useState } from "react";

export interface OdometerProps {
  /** Target integer value to roll to. */
  value?: number;
  /** Roll transition duration in ms. */
  duration?: number;
  /** Leading unit or currency symbol. */
  prefix?: string;
  /** Trailing unit or symbol. */
  suffix?: string;
  /** Minimum number of digit drums to display. */
  minDigits?: number;
  /** Optional mono caption beneath the drums. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Odometer — mechanical vertical-reel number display where each digit
 * rolls independently inside a recessed tabular drum cell. Zero width
 * jitter, viewport-triggered initial roll, and instant digits under
 * prefers-reduced-motion.
 */
export function Odometer({
  value = 4829,
  duration = 900,
  prefix = "$",
  suffix = "",
  minDigits = 4,
  label = "ACTIVE INSTALLS",
  className,
  style,
}: OdometerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [engaged, setEngaged] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setEngaged(true);
      return;
    }
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setEngaged(true);
    };
    mq.addEventListener("change", onMotion);

    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    let timer = 0;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            // Defer one frame so the 0 -> value roll visibly animates
            timer = window.requestAnimationFrame(() => setEngaged(true));
            io?.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      io.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotion);
      window.cancelAnimationFrame(timer);
      io?.disconnect();
    };
  }, []);

  const safeVal = Number.isFinite(value) ? Math.round(value) : 0;
  const negative = safeVal < 0;
  const absStr = String(Math.abs(safeVal)).padStart(Math.max(1, minDigits), "0");
  // Insert thousand separators cleanly
  const formattedChars: string[] = [];
  for (let i = 0; i < absStr.length; i++) {
    const fromRight = absStr.length - i;
    if (i > 0 && fromRight % 3 === 0) formattedChars.push(",");
    formattedChars.push(absStr[i]);
  }

  const safeDur = Math.max(100, Math.min(3000, Number.isFinite(duration) ? duration : 900));
  const accessible = `${negative ? "-" : ""}${prefix}${Math.abs(safeVal).toLocaleString("en-US")}${suffix}`;

  return (
    <div
      ref={rootRef}
      className={className}
      aria-label={label ? `${label}: ${accessible}` : accessible}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        maxWidth: "100%",
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
          fontSize: "clamp(26px, 5vw, 42px)",
          fontWeight: 800,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {negative ? <span style={{ opacity: 0.7 }}>−</span> : null}
        {prefix ? (
          <span style={{ color: "var(--accent-ink, var(--kinely-accent, #bef264))", fontSize: "0.74em" }}>
            {prefix}
          </span>
        ) : null}

        {formattedChars.map((ch, idx) => {
          if (ch === ",") {
            return (
              <span key={`sep-${idx}`} style={{ opacity: 0.45, margin: "0 -1px" }}>
                ,
              </span>
            );
          }
          const digit = engaged || reduced ? Number(ch) : 0;
          const staggerMs = idx * 45;
          return (
            <span
              key={`drum-${idx}`}
              style={{
                position: "relative",
                display: "inline-block",
                width: "1.18ch",
                height: "1.35em",
                overflow: "hidden",
                borderRadius: 10,
                border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
                background: "color-mix(in srgb, currentColor 5%, transparent)",
              }}
            >
              {/* Soft mechanical drum depth highlight */}
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  zIndex: 1,
                  background:
                    "linear-gradient(to bottom, color-mix(in srgb, currentColor 10%, transparent) 0%, transparent 24%, transparent 76%, color-mix(in srgb, currentColor 12%, transparent) 100%)",
                }}
              />
              <span
                style={{
                  display: "flex",
                  flexDirection: "column",
                  transform: `translateY(-${digit * 10}%)`,
                  transition: reduced
                    ? "none"
                    : `transform ${safeDur}ms cubic-bezier(0.22, 1, 0.36, 1) ${staggerMs}ms`,
                  willChange: "transform",
                }}
              >
                {DIGITS.map((d) => (
                  <span
                    key={d}
                    style={{
                      display: "grid",
                      placeItems: "center",
                      height: "1.35em",
                    }}
                  >
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}

        {suffix ? (
          <span style={{ color: "var(--accent-ink, var(--kinely-accent, #bef264))", fontSize: "0.74em" }}>
            {suffix}
          </span>
        ) : null}
      </div>

      {label ? (
        <span
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
            fontSize: 11.5,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            opacity: 0.65,
          }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}

export default Odometer;
