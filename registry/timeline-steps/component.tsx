"use client";

import type { CSSProperties } from "react";

export interface TimelineStep {
  label: string;
  detail?: string;
}

export interface TimelineStepsProps {
  title?: string;
  steps?: readonly TimelineStep[];
  currentStep?: number;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly TimelineStep[] = [
  { label: "Prepare", detail: "Collect the release notes" },
  { label: "Review", detail: "Check scope and approvals" },
  { label: "Publish", detail: "Share the changelog" },
  { label: "Monitor", detail: "Check the first deploy" },
];

export default function TimelineSteps({
  title = "Release checklist", steps = sample, currentStep = 2, className, style,
}: TimelineStepsProps) {
  const current = Number.isFinite(currentStep) ? Math.max(0, Math.round(currentStep)) : 0;
  return (
    <section aria-label={title} className={className} style={{
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", textAlign: "start", ...style,
    }}>
      <h3 style={{ margin: "0 0 10px", fontSize: "1em" }}>{title}</h3>
      {steps.length ? <ol style={{ margin: 0, paddingInlineStart: "1.65em" }}>
        {steps.map(({ label, detail }, index) => {
          const n = index + 1;
          const status = n < current ? "Complete" : n === current ? "Current" : "Upcoming";
          return <li key={index} aria-current={n === current ? "step" : undefined} style={{
            padding: "4px 8px", marginBottom: 4, borderRadius: 7,
            background: n === current ? "color-mix(in srgb, currentColor 11%, transparent)" : undefined,
          }}>
            <strong>{label}</strong>{" "}
            <span style={{ fontSize: ".76em" }}>· {status}</span>
            {detail && <p style={{ margin: 0, fontSize: ".81em" }}>{detail}</p>}
          </li>;
        })}
      </ol> : <p>No steps yet.</p>}
    </section>
  );
}
