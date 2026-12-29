"use client";

import { useEffect, useRef, type CSSProperties } from "react";

export interface ZoomOutHeroScrollProps {
  title?: string;
  minScale?: number;
  hue?: number;
  className?: string;
  style?: CSSProperties;
}

export default function ZoomOutHeroScroll({
  title = "An island in view", minScale = .74, hue = 175, className, style,
}: ZoomOutHeroScrollProps) {
  const root = useRef<HTMLElement>(null);
  const minimum = Number.isFinite(minScale) ? Math.max(.55, Math.min(1, minScale)) : .74;
  const color = Number.isFinite(hue) ? hue : 175;

  useEffect(() => {
    const panel = root.current;
    if (!panel || minimum === 1 || typeof IntersectionObserver === "undefined") return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame: number | null = null;
    const cancel = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const update = () => {
      frame = null;
      const { top, height } = panel.getBoundingClientRect();
      const view = Math.max(1, window.innerHeight);
      const progress = Math.min(1, Math.max(0, (.72 * view - top - height / 2) / (.7 * view)));
      panel.style.setProperty("--kinely-zoom-out-scale", String(1 - (1 - minimum) * progress));
    };
    const schedule = () => {
      if (visible && !media.matches && !document.hidden && frame === null) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else cancel();
    });
    const onMotion = () => {
      if (media.matches) {
        cancel();
        panel.style.removeProperty("--kinely-zoom-out-scale");
      } else schedule();
    };
    const onVisibility = () => document.hidden ? cancel() : schedule();
    observer.observe(panel);
    media.addEventListener("change", onMotion);
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancel();
      observer.disconnect();
      media.removeEventListener("change", onMotion);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      panel.style.removeProperty("--kinely-zoom-out-scale");
    };
  }, [minimum]);

  return (
    <section ref={root} className={className} style={{
      position: "relative", isolation: "isolate", overflow: "hidden", overflowWrap: "anywhere",
      minHeight: 159, minWidth: 0, maxWidth: "100%", padding: 12, borderRadius: 12,
      display: "grid", placeItems: "end start",
      background: "color-mix(in srgb, currentColor 6%, transparent)", ...style,
    }}>
      <div aria-hidden="true" style={{
        position: "absolute", zIndex: -1, inset: "7px 7px 24px", borderRadius: 9, pointerEvents: "none",
        transform: "scale(var(--kinely-zoom-out-scale, 1))",
        background: `radial-gradient(ellipse at 37% 54%, hsl(${color + 61} 62% 67%) 0 15%, transparent 16%), radial-gradient(ellipse at 42% 60%, hsl(${color + 26} 52% 49%) 0 29%, transparent 30%), linear-gradient(153deg, hsl(${color} 42% 42%), hsl(${color + 20} 53% 59%))`,
      }} />
      <h3 style={{ margin: 0, fontSize: "1em", padding: "3px 6px", borderRadius: 6, color: "CanvasText", background: "Canvas" }}>{title}</h3>
    </section>
  );
}
