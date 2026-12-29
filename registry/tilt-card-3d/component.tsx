import { useEffect, useRef, useState } from "react";

export interface TiltCard3DProps {
  /** Card title. */
  title?: string;
  /** Supporting card copy. */
  subtitle?: string;
  /** Optional mono kicker label. */
  badge?: string;
  /** Maximum tilt rotation in degrees. 0 disables 3D tilt. */
  maxTilt?: number;
  /** Render directional specular highlight sheen. */
  glare?: boolean;
  /** CSS perspective distance in px. */
  perspective?: number;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * TiltCard3D — multi-layer 3D perspective card with spring-damped rAF
 * tilt and directional specular glare. Automatically stops rAF once
 * settled or offscreen; stays flat under prefers-reduced-motion and on
 * touch screens.
 */
export function TiltCard3D({
  title = "Spatial Depth",
  subtitle = "Layered 3D perspective with spring settle and directional specular sheen.",
  badge = "3D // LAYERED",
  maxTilt = 14,
  glare = true,
  perspective = 950,
  children,
  className,
  style,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: 0 });
  const currentRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: 0 });
  const [pose, setPose] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: 0 });

  const safeMaxTilt = Math.max(0, Math.min(30, Number.isFinite(maxTilt) ? maxTilt : 14));
  const safePersp = Math.max(400, Number.isFinite(perspective) ? perspective : 950);

  const schedule = () => {
    if (rafRef.current || !visibleRef.current) return;
    const step = () => {
      if (!visibleRef.current) {
        rafRef.current = 0;
        return;
      }
      const c = currentRef.current;
      const t = targetRef.current;
      const ease = 0.16;
      c.rx += (t.rx - c.rx) * ease;
      c.ry += (t.ry - c.ry) * ease;
      c.gx += (t.gx - c.gx) * ease;
      c.gy += (t.gy - c.gy) * ease;
      c.active += (t.active - c.active) * 0.18;

      const settled =
        Math.abs(t.rx - c.rx) < 0.04 &&
        Math.abs(t.ry - c.ry) < 0.04 &&
        Math.abs(t.gx - c.gx) < 0.15 &&
        Math.abs(t.gy - c.gy) < 0.15 &&
        Math.abs(t.active - c.active) < 0.01;

      if (settled) {
        c.rx = t.rx;
        c.ry = t.ry;
        c.gx = t.gx;
        c.gy = t.gy;
        c.active = t.active;
        setPose({ ...c });
        rafRef.current = 0;
        return;
      }

      setPose({ ...c });
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onMotion = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
      if (e.matches) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
        const flat = { rx: 0, ry: 0, gx: 50, gy: 50, active: 0 };
        targetRef.current = { ...flat };
        currentRef.current = { ...flat };
        setPose(flat);
      }
    };
    mq.addEventListener("change", onMotion);

    const el = cardRef.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => {
          visibleRef.current = entry.isIntersecting;
          if (!entry.isIntersecting) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = 0;
          }
        },
        { threshold: 0.05 },
      );
      io.observe(el);
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      io?.disconnect();
      mq.removeEventListener("change", onMotion);
    };
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const el = cardRef.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    const py = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
    targetRef.current = {
      rx: reducedRef.current ? 0 : (0.5 - py) * safeMaxTilt * 2,
      ry: reducedRef.current ? 0 : (px - 0.5) * safeMaxTilt * 2,
      gx: (1 - px) * 100,
      gy: (1 - py) * 100,
      active: 1,
    };
    if (reducedRef.current) {
      setPose({ ...targetRef.current });
    } else {
      schedule();
    }
  };

  const onReset = () => {
    targetRef.current = { rx: 0, ry: 0, gx: 50, gy: 50, active: 0 };
    if (reducedRef.current) {
      setPose({ ...targetRef.current });
    } else {
      schedule();
    }
  };

  const onFocus = () => {
    targetRef.current = {
      rx: reducedRef.current ? 0 : safeMaxTilt * 0.25,
      ry: reducedRef.current ? 0 : -safeMaxTilt * 0.25,
      gx: 35,
      gy: 28,
      active: 0.85,
    };
    if (reducedRef.current) {
      setPose({ ...targetRef.current });
    } else {
      schedule();
    }
  };

  return (
    <div
      style={{
        perspective: safePersp,
        width: "100%",
        maxWidth: 420,
        margin: "0 auto",
        ...style,
      }}
    >
      <div
        ref={cardRef}
        className={className}
        tabIndex={0}
        onPointerMove={onMove}
        onPointerLeave={onReset}
        onFocus={onFocus}
        onBlur={onReset}
        style={{
          position: "relative",
          borderRadius: 18,
          padding: "24px 24px 22px",
          border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
          background:
            "linear-gradient(145deg, color-mix(in srgb, currentColor 6%, transparent), color-mix(in srgb, currentColor 2%, transparent))",
          transformStyle: "preserve-3d",
          transform: `rotateX(${pose.rx.toFixed(2)}deg) rotateY(${pose.ry.toFixed(2)}deg)`,
          boxShadow:
            pose.active > 0.02
              ? `${(-pose.ry * 0.9).toFixed(1)}px ${(pose.rx * 0.9 + 14).toFixed(1)}px 34px rgba(0, 0, 0, ${(0.22 * pose.active).toFixed(3)})`
              : "0 6px 20px rgba(0, 0, 0, 0.08)",
          outlineOffset: 4,
          willChange: pose.active > 0 ? "transform" : "auto",
          textAlign: "left",
        }}
      >
        {/* Specular glare sheet */}
        {glare ? (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              overflow: "hidden",
              pointerEvents: "none",
              opacity: pose.active * 0.85,
              background: `radial-gradient(280px circle at ${pose.gx}% ${pose.gy}%, rgba(190, 242, 100, 0.22), transparent 64%)`,
            }}
          />
        ) : null}

        {/* Subtle structural corner reticle */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 14,
            right: 16,
            width: 24,
            height: 24,
            borderTop: "1.5px solid var(--accent-ink, var(--kinely-accent, #bef264))",
            borderRight: "1.5px solid var(--accent-ink, var(--kinely-accent, #bef264))",
            borderTopRightRadius: 6,
            opacity: 0.45 + pose.active * 0.5,
            transform: "translateZ(18px)",
            pointerEvents: "none",
          }}
        />

        {badge ? (
          <span
            style={{
              display: "inline-block",
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontSize: 11,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--accent-ink, var(--kinely-accent, #bef264))",
              background: "var(--chip, color-mix(in srgb, currentColor 8%, transparent))",
              border: "1px solid color-mix(in srgb, var(--accent-ink, #bef264) 30%, transparent)",
              borderRadius: 999,
              padding: "3px 10px",
              marginBottom: 14,
              transform: "translateZ(26px)",
            }}
          >
            {badge}
          </span>
        ) : null}

        <h3
          style={{
            margin: "0 0 8px",
            fontSize: 20,
            lineHeight: 1.25,
            letterSpacing: "-0.02em",
            transform: "translateZ(34px)",
          }}
        >
          {title}
        </h3>

        {subtitle ? (
          <p
            style={{
              margin: 0,
              opacity: 0.76,
              fontSize: 14.5,
              lineHeight: 1.55,
              transform: "translateZ(20px)",
            }}
          >
            {subtitle}
          </p>
        ) : null}

        {children ? <div style={{ marginTop: 14, transform: "translateZ(24px)" }}>{children}</div> : null}
      </div>
    </div>
  );
}

export default TiltCard3D;
