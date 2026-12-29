"use client";

import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export interface PinnedScrollStep {
  id: string;
  title: string;
  content: ReactNode;
}

export interface PinnedStepScrollProps {
  title?: string;
  height?: number;
  steps?: readonly PinnedScrollStep[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly PinnedScrollStep[] = [
  { id: "collect", title: "Collect", content: "Gather the workshop notes, sample files, and accessibility findings." },
  { id: "compare", title: "Compare", content: "Review the alternatives alongside the current layout at the same width." },
  { id: "publish", title: "Publish", content: "Share the decision and attach the checked preview for reference." },
];

export default function PinnedStepScroll({
  title = "Workshop walkthrough", height = 148, steps = sample, className, style,
}: PinnedStepScrollProps) {
  const id = useId();
  const pane = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const current = Math.min(active, Math.max(0, steps.length - 1));
  const paneHeight = Number.isFinite(height) ? Math.max(100, Math.min(440, height)) : 148;

  const updateStep = () => {
    const viewport = pane.current;
    if (!viewport || !list.current) return;
    const top = viewport.getBoundingClientRect().top + viewport.clientTop + 5;
    let index = 0;
    for (const [position, step] of Array.from(list.current.children).entries()) {
      if (step.getBoundingClientRect().top > top) break;
      index = position;
    }
    setActive(index);
  };

  const jump = (index: number) => {
    const viewport = pane.current;
    const step = list.current?.children[index];
    if (!viewport || !step) return;
    const top = step.getBoundingClientRect().top - viewport.getBoundingClientRect().top - viewport.clientTop;
    viewport.scrollBy({
      top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className={className} style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", ...style }}>
      <h3 id={id} style={{ fontSize: "1em", margin: "0 0 7px" }}>{title}</h3>
      {steps.length ? <>
        <nav aria-label={`${title} steps`} style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
          {steps.map(({ id: stepId, title: label }, index) => <button key={stepId} type="button"
            aria-controls={`${id}-${index}`} aria-current={current === index ? "step" : undefined}
            onClick={() => jump(index)} style={{
              color: "inherit", font: "inherit", fontSize: ".82em", cursor: "pointer", maxWidth: "100%",
              overflowWrap: "anywhere", border: "1px solid color-mix(in srgb, currentColor 34%, transparent)",
              borderRadius: 7, padding: "3px 6px",
              background: current === index ? "color-mix(in srgb, currentColor 13%, transparent)" : "transparent",
            }}>{label}</button>)}
        </nav>
        <div ref={pane} tabIndex={0} role="region" aria-labelledby={id} onScroll={updateStep} style={{
          height: paneHeight, overflowY: "auto", overscrollBehaviorY: "contain", borderRadius: 10,
          display: "grid", gridTemplateColumns: "minmax(2.4rem, 19%) minmax(0, 1fr)",
          border: "1px solid color-mix(in srgb, currentColor 24%, transparent)",
        }}>
          <span aria-hidden="true" style={{
            position: "sticky", top: 0, alignSelf: "start", display: "grid", placeItems: "center",
            height: paneHeight - 2, padding: 3, textAlign: "center", color: "CanvasText",
            background: "color-mix(in srgb, Canvas 92%, CanvasText)", fontVariantNumeric: "tabular-nums", fontSize: ".8em",
          }}>{current + 1} / {steps.length}</span>
          <ol ref={list} style={{ padding: 0, margin: 0, listStyle: "none", minWidth: 0 }}>
            {steps.map(({ id: stepId, title: label, content }, index) => <li key={stepId} id={`${id}-${index}`} style={{
              padding: "9px 10px", minHeight: paneHeight - 2,
              borderBottom: "1px solid color-mix(in srgb, currentColor 14%, transparent)",
            }}>
              <strong>{label}</strong>
              <div style={{ fontSize: ".84em", marginTop: 3 }}>{content}</div>
            </li>)}
          </ol>
        </div>
      </> : <p style={{ margin: 0 }}>No steps yet.</p>}
    </section>
  );
}
