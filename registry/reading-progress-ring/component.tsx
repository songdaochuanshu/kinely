"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export interface ReadingProgressRingProps {
  label?: string;
  size?: number;
  containerRef?: RefObject<HTMLElement | null>;
  className?: string;
  style?: CSSProperties;
}

export default function ReadingProgressRing({
  label = "Reading progress", size = 58, containerRef, className, style,
}: ReadingProgressRingProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(0);
  const diameter = Number.isFinite(size) ? Math.max(32, Math.min(192, size)) : 58;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const container = containerRef?.current;
    const scrollTarget = container ?? window;
    let visible = typeof IntersectionObserver === "undefined";
    let frame: number | null = null;

    const update = () => {
      frame = null;
      const scrolling = container ?? document.scrollingElement;
      if (!scrolling) return;
      const range = scrolling.scrollHeight - scrolling.clientHeight;
      setProgress(range > 0 ? Math.round(100 * Math.max(0, Math.min(1, scrolling.scrollTop / range))) : 0);
    };
    const cancel = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const schedule = () => {
      if (visible && !document.hidden && frame === null) frame = requestAnimationFrame(update);
    };

    const intersection = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else cancel();
    });
    intersection?.observe(element);
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    resize?.observe(container ?? document.documentElement);
    for (const child of container?.children ?? []) resize?.observe(child);
    const onVisibility = () => document.hidden ? cancel() : schedule();
    scrollTarget.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", onVisibility);
    schedule();
    return () => {
      cancel();
      intersection?.disconnect();
      resize?.disconnect();
      scrollTarget.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [containerRef]);

  return (
    <span ref={root} className={className} role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}
      style={{
        position: "relative", display: "inline-grid", placeItems: "center", width: diameter,
        maxWidth: "100%", aspectRatio: "1", fontSize: diameter * 0.22, fontWeight: 700,
        fontVariantNumeric: "tabular-nums", ...style,
      }}>
      <svg viewBox="0 0 52 52" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%" }}>
        <circle cx={26} cy={26} r={22} fill="none" stroke="currentColor" strokeWidth={3.5} opacity={0.18} />
        {progress > 0 && <circle cx={26} cy={26} r={22} fill="none" stroke="currentColor" strokeWidth={3.5}
          strokeLinecap="round" transform="rotate(-90 26 26)" pathLength={100} strokeDasharray={`${progress} 100`} />}
      </svg>
      <span aria-hidden="true">{progress}%</span>
    </span>
  );
}
