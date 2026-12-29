import { useEffect, useRef, useState } from "react";

export interface ScaleOnScrollProps {
  /** Minimum scale factor at viewport edges (0.7–0.98). */
  minScale?: number;
  /** Default showcase heading when `children` is omitted. */
  title?: string;
  /** Default showcase copy when `children` is omitted. */
  subtitle?: string;
  /** Deepen shadow & border contrast near full scale. */
  elevate?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ScaleOnScroll — continuously interpolates scale and subtle elevation
 * as the element travels toward the center of the viewport. Attaches
 * passive scroll listeners only while visible on screen and stays at
 * scale(1) under prefers-reduced-motion.
 */
export function ScaleOnScroll({
  minScale = 0.86,
  title = "Viewport Scale Frame",
  subtitle = "Expands smoothly toward full scale as it approaches the center of the viewport.",
  elevate = true,
  children,
  className,
  style,
}: ScaleOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1); // 0 at edge -> 1 near center
  const [reduced, setReduced] = useState(false);

  const safeMin = Math.max(0.65, Math.min(1, Number.isFinite(minScale) ? minScale : 0.86));

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setProgress(1);
    };
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    if (!el || mq.matches) {
      return () => mq.removeEventListener("change", onMotion);
    }

    let raf = 0;
    let listening = false;

    const compute = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(center - vh * 0.5) / (vh * 0.62);
      const p = 1 - Math.max(0, Math.min(1, dist));
      // Smooth cosine curve
      setProgress(0.5 - 0.5 * Math.cos(p * Math.PI));
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };

    const attach = () => {
      if (listening) return;
      listening = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      compute();
    };
    const detach = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) attach();
        else detach();
      },
      { threshold: 0.01 },
    );
    io.observe(el);

    return () => {
      detach();
      io.disconnect();
      mq.removeEventListener("change", onMotion);
    };
  }, []);

  const scale = reduced ? 1 : safeMin + (1 - safeMin) * progress;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        width: "100%",
        maxWidth: 420,
        margin: "0 auto",
        transform: `scale(${scale.toFixed(4)})`,
        transition: reduced ? "none" : "transform 90ms linear",
        willChange: reduced ? "auto" : "transform",
        ...style,
      }}
    >
      {children ?? (
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 18,
            padding: "22px 22px 20px",
            border:
              elevate && progress > 0.72
                ? "1px solid var(--accent-ink, var(--kinely-accent, #bef264))"
                : "1px solid color-mix(in srgb, currentColor 18%, transparent)",
            background:
              "radial-gradient(240px circle at 88% 18%, color-mix(in srgb, var(--accent-ink, #bef264) 18%, transparent), transparent 65%), color-mix(in srgb, currentColor 4%, transparent)",
            boxShadow: elevate ? `0 ${Math.round(18 * progress)}px ${Math.round(36 * progress)}px rgba(0, 0, 0, ${(0.2 * progress).toFixed(2)})` : undefined,
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span
              style={{
                fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                fontSize: 11,
                letterSpacing: "0.12em",
                color: "var(--accent-ink, var(--kinely-accent, #bef264))",
              }}
            >
              SCALE // {(scale * 100).toFixed(0)}%
            </span>
            <span
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "var(--accent-ink, var(--kinely-accent, #bef264))",
                opacity: 0.35 + 0.65 * progress,
              }}
            />
          </div>
          <h3 style={{ margin: "0 0 6px", fontSize: 19, lineHeight: 1.25 }}>{title}</h3>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.74, lineHeight: 1.5 }}>{subtitle}</p>
        </div>
      )}
    </div>
  );
}

export default ScaleOnScroll;
