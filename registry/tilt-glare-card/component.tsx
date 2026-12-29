"use client";

import type { CSSProperties, PointerEvent } from "react";

export interface TiltGlareCardProps {
  title?: string;
  detail?: string;
  tilt?: number;
  href?: string;
  className?: string;
  style?: CSSProperties;
}

export default function TiltGlareCard({
  title = "Window light", detail = "A brushed surface gathers light as you move across it.",
  tilt = 11, href, className, style,
}: TiltGlareCardProps) {
  const amount = Number.isFinite(tilt) ? Math.max(0, Math.min(18, tilt)) : 11;
  const setPosition = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
    element.style.setProperty("--kinely-glare-x", `${100 * x}%`);
    element.style.setProperty("--kinely-glare-y", `${100 * y}%`);
    element.style.setProperty("--kinely-glare-rx", `${amount * (1 - 2 * y)}deg`);
    element.style.setProperty("--kinely-glare-ry", `${amount * (2 * x - 1)}deg`);
  };
  const reset = ({ currentTarget }: PointerEvent<HTMLElement>) => {
    for (const property of ["x", "y", "rx", "ry"]) currentTarget.style.removeProperty(`--kinely-glare-${property}`);
  };

  return (
    <article className={className} data-kinely-glare="" onPointerMove={setPosition} onPointerLeave={reset} onPointerCancel={reset}
      style={{ minWidth: 0, maxWidth: "100%", padding: 5, perspective: 760, overflowWrap: "anywhere", ...style }}>
      <style>{`
        .kinely-glare-face {
          transform: rotateX(var(--kinely-glare-rx, 0deg)) rotateY(var(--kinely-glare-ry, 0deg));
          transition: transform 180ms ease-out;
        }
        .kinely-glare-reflection {
          background: radial-gradient(ellipse at var(--kinely-glare-x, 19%) var(--kinely-glare-y, 22%),
            color-mix(in srgb, CanvasText 18%, transparent), transparent 65%);
        }
        @media (prefers-reduced-motion: reduce) {
          .kinely-glare-face { transform: none; transition: none; }
          .kinely-glare-reflection {
            background: radial-gradient(ellipse at 19% 22%, color-mix(in srgb, CanvasText 18%, transparent), transparent 65%);
          }
        }
      `}</style>
      <div className="kinely-glare-face" style={{
        position: "relative", isolation: "isolate", minWidth: 0, padding: 14, borderRadius: 13,
        border: "1px solid color-mix(in srgb, currentColor 27%, transparent)",
        background: "color-mix(in srgb, Canvas 91%, #597680)", color: "CanvasText",
      }}>
        <span className="kinely-glare-reflection" aria-hidden="true" style={{
          position: "absolute", zIndex: -1, inset: 0, pointerEvents: "none", borderRadius: "inherit",
        }} />
        <h3 style={{ margin: 0, fontSize: "1.02em" }}>
          {href ? <a href={href} style={{ color: "inherit" }}>{title}</a> : title}
        </h3>
        {detail && <p style={{ margin: "6px 0 0", fontSize: ".86em" }}>{detail}</p>}
      </div>
    </article>
  );
}
