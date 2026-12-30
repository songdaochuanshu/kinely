"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export interface CurtainRevealScrollProps {
  title?: string;
  scenes?: { title: string; description: string }[];
  className?: string;
  style?: CSSProperties;
}

const sample = [
  { title: "Tide pool", description: "A circle of still water behind the breakwater." },
  { title: "Wind gap", description: "A steep path runs between two banks of grass." },
  { title: "Salt meadow", description: "The tide leaves a thin white line in the reeds." },
];

export default function CurtainRevealScroll({
  title = "Coastal walking notes", scenes = sample, className, style,
}: CurtainRevealScrollProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const heading = useId();
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    const root = viewport.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(entries => {
      setOpened(previous => {
        const next = new Set(previous);
        for (const entry of entries) {
          const index = entry.target.getAttribute("data-kinely-curtain-art");
          if (index === null) continue;
          if (entry.isIntersecting && entry.intersectionRatio >= .68) next.add(index);
          else next.delete(index);
        }
        return next;
      });
    }, { threshold: [.68] });
    root.querySelectorAll("[data-kinely-curtain-art]").forEach(panel => observer.observe(panel));
    return () => observer.disconnect();
  }, [scenes]);

  return (
    <section className={className} style={{ width: "100%", minWidth: 0, overflowWrap: "anywhere", ...style }}>
      <style>{`
        .kinely-curtain-wing { position: absolute; inset-block: 0; width: 50%; }
        [data-kinely-curtain-open="yes"] .kinely-curtain-wing { transition: transform 400ms ease-out; }
        [data-kinely-curtain-open="yes"] .kinely-curtain-wing:first-child { transform: translateX(-101%); }
        [data-kinely-curtain-open="yes"] .kinely-curtain-wing:last-child { transform: translateX(101%); }
        @media (prefers-reduced-motion: reduce) { .kinely-curtain-wing { display: none; } }
      `}</style>
      <div id={heading} style={{ fontWeight: 720, marginBottom: 6 }}>{title}</div>
      {scenes.length === 0 ? <p>No scenes to show.</p> : (
        <div ref={viewport} tabIndex={0} role="region" aria-labelledby={heading} style={{
          maxHeight: 200, overflowY: "auto", display: "grid", gap: 8, borderRadius: 8,
          scrollbarGutter: "stable", paddingInlineEnd: 4,
        }}>
          {scenes.map((scene, index) => {
            const hue = 159 + index * 41;
            return (
              <article key={index} style={{ padding: 8, border: "1px solid currentColor", borderRadius: 8 }}>
                <div aria-hidden="true" data-kinely-curtain-art={index}
                  data-kinely-curtain-open={opened.has(String(index)) ? "yes" : "no"}
                  style={{
                    height: 76, overflow: "hidden", borderRadius: 4, position: "relative",
                    background: `radial-gradient(ellipse at 60% 5%, hsl(${hue + 42} 70% 75%), transparent 42%), repeating-linear-gradient(161deg, hsl(${hue} 43% 43%) 0 9%, hsl(${hue + 18} 45% 57%) 10% 18%)`,
                  }}>
                  <div className="kinely-curtain-wing" style={{ left: 0, background: "#233746", borderRight: "1px solid #8b9ba5" }} />
                  <div className="kinely-curtain-wing" style={{ right: 0, background: "#2c4656" }} />
                </div>
                <strong>{scene.title}</strong>
                <p style={{ margin: "2px 0 0", fontSize: ".86em" }}>{scene.description}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
