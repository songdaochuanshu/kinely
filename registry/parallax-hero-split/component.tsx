"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export interface ParallaxHeroSplitProps {
  title?: string;
  description?: string;
  distance?: number;
  artwork?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export default function ParallaxHeroSplit({
  title = "After the rain", description = "A closer look at the colors that follow a storm.",
  distance = 22, artwork, className, style,
}: ParallaxHeroSplitProps) {
  const root = useRef<HTMLElement>(null);
  const range = Number.isFinite(distance) ? Math.max(0, Math.min(80, distance)) : 22;
  useEffect(() => {
    const element = root.current;
    if (!element || range === 0 || typeof IntersectionObserver === "undefined") return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame: number | null = null;

    const update = () => {
      frame = null;
      const bounds = element.getBoundingClientRect();
      const viewport = Math.max(1, window.innerHeight);
      const progress = 1 - 2 * (bounds.top + bounds.height / 2) / viewport;
      element.style.setProperty("--kinely-split-offset", `${range * Math.max(-1, Math.min(1, progress))}px`);
    };
    const cancel = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const schedule = () => {
      if (visible && !motion.matches && !document.hidden && frame === null) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else cancel();
    });
    const onMotion = () => {
      if (motion.matches) {
        cancel();
        element.style.removeProperty("--kinely-split-offset");
      } else schedule();
    };
    const onVisibility = () => document.hidden ? cancel() : schedule();
    observer.observe(element);
    motion.addEventListener("change", onMotion);
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancel();
      observer.disconnect();
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      element.style.removeProperty("--kinely-split-offset");
    };
  }, [range]);

  return (
    <section ref={root} className={className} style={{
      display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 185px), 1fr))",
      alignItems: "center", gap: 14, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style,
    }}>
      <div style={{ minWidth: 0 }}>
        <h2 style={{ margin: "0 0 6px", fontSize: "clamp(1.2rem, 4vw, 2rem)", lineHeight: 1.15 }}>{title}</h2>
        <p style={{ margin: 0, maxWidth: "45ch" }}>{description}</p>
      </div>
      <div style={{ position: "relative", minHeight: 146, borderRadius: 12, overflow: "hidden" }}>
        <div style={{
          position: "absolute", inset: `-${range}px 0`, transform: "translateY(var(--kinely-split-offset, 0px))",
          display: "grid", placeItems: "center",
          background: artwork ? undefined : "radial-gradient(ellipse at 28% 24%, #559d92, transparent 54%), linear-gradient(145deg, #243c61, #8191ac 67%, #d7b089)",
        }}>{artwork}</div>
      </div>
    </section>
  );
}
