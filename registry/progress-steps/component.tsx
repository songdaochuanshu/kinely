import { useEffect, useState, type CSSProperties } from "react";

export interface ProgressStepsProps {
  /** Ordered step names, separated by commas. */
  labels?: string;
  /** One-based active step; clicking a step changes the active state locally. */
  currentStep?: number;
  /** Arrange the navigator in a row or a column. */
  orientation?: "horizontal" | "vertical";
  className?: string;
  /** Optional inline style overrides. */
  style?: CSSProperties;
}

const DEFAULT_LABELS = "Choose a plan,Add your details,Review,Done";

function clampStep(step: number, count: number): number {
  const finiteStep = Number.isFinite(step) ? Math.round(step) : 1;
  return Math.min(count, Math.max(1, finiteStep));
}

/**
 * ProgressSteps — a compact, theme-aware step navigator with clickable,
 * keyboard-native controls and clearly differentiated progress states.
 */
export function ProgressSteps({
  labels = DEFAULT_LABELS,
  currentStep = 1,
  orientation = "horizontal",
  className = "",
  style,
}: ProgressStepsProps) {
  const steps = labels
    .split(",")
    .map((label) => label.trim())
    .filter((label) => label.length > 0);
  const stepLabels = steps.length > 0 ? steps : ["Step 1"];
  const [activeStep, setActiveStep] = useState(() => clampStep(currentStep, stepLabels.length));

  useEffect(() => {
    setActiveStep(clampStep(currentStep, stepLabels.length));
  }, [currentStep, stepLabels.length]);

  const activeProgress =
    stepLabels.length > 1 ? ((activeStep - 1) / (stepLabels.length - 1)) * 100 : 0;
  const rootClass = `kinely-progress-steps ${className}`.trim();

  return (
    <div
      className={rootClass}
      role="group"
      aria-label="Progress steps"
      style={{
        boxSizing: "border-box",
        width: "100%",
        minWidth: 0,
        color: "inherit",
        fontFamily: "inherit",
        ...style,
      }}
    >
      <style>{`
        .kinely-progress-steps__button {
          outline: none;
        }
        .kinely-progress-steps__button:focus-visible {
          outline: 3px solid var(--kinely-accent, #84cc16);
          outline-offset: 3px;
          position: relative;
          z-index: 2;
        }
        .kinely-progress-steps__marker,
        .kinely-progress-steps__track-fill,
        .kinely-progress-steps__connector {
          transition: background-color 180ms ease, border-color 180ms ease, width 240ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (prefers-reduced-motion: reduce) {
          .kinely-progress-steps__marker,
          .kinely-progress-steps__track-fill,
          .kinely-progress-steps__connector {
            transition: none !important;
          }
        }
      `}</style>
      <ol
        aria-label="Steps"
        style={{
          boxSizing: "border-box",
          position: "relative",
          isolation: "isolate",
          display: "flex",
          flexDirection: orientation === "vertical" ? "column" : "row",
          alignItems: orientation === "vertical" ? "stretch" : "flex-start",
          listStyle: "none",
          margin: 0,
          padding: 0,
          minWidth: 0,
        }}
      >
        {orientation !== "vertical" && stepLabels.length > 1 && (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              zIndex: 0,
              left: `${50 / stepLabels.length}%`,
              right: `${50 / stepLabels.length}%`,
              top: 14,
              height: 2,
              borderRadius: 999,
              background: "color-mix(in srgb, currentColor 16%, transparent)",
              pointerEvents: "none",
            }}
          >
            <span
              className="kinely-progress-steps__track-fill"
              style={{
                display: "block",
                width: `${activeProgress}%`,
                height: "100%",
                borderRadius: "inherit",
                background: "var(--kinely-accent, #84cc16)",
              }}
            />
          </span>
        )}
        {stepLabels.map((label, index) => {
          const stepNumber = index + 1;
          const isCurrent = stepNumber === activeStep;
          const isComplete = stepNumber < activeStep;
          const stateLabel = isCurrent ? "current" : isComplete ? "completed" : "upcoming";
          const markerStyle: CSSProperties = {
            boxSizing: "border-box",
            display: "inline-flex",
            flex: "0 0 30px",
            alignItems: "center",
            justifyContent: "center",
            width: 30,
            height: 30,
            borderRadius: "50%",
            border: isCurrent
              ? "2px solid var(--kinely-accent, #84cc16)"
              : isComplete
                ? "1px solid var(--kinely-accent, #84cc16)"
                : "1px solid color-mix(in srgb, currentColor 28%, transparent)",
            background: isCurrent || isComplete
              ? "var(--kinely-accent, #84cc16)"
              : "color-mix(in srgb, currentColor 5%, transparent)",
            color: isCurrent || isComplete ? "var(--kinely-accent-ink, #1b2e08)" : "inherit",
            boxShadow: isCurrent ? "0 0 0 3px color-mix(in srgb, var(--kinely-accent, #84cc16) 24%, transparent)" : "none",
            fontSize: 12,
            fontWeight: 750,
            lineHeight: 1,
          };

          return (
            <li
              key={`${index}-${label}`}
              style={{
                boxSizing: "border-box",
                position: "relative",
                zIndex: 1,
                flex: orientation === "vertical" ? "none" : "1 1 0",
                minWidth: 0,
                paddingBottom: orientation === "vertical" && index < stepLabels.length - 1 ? 16 : 0,
              }}
            >
              {orientation === "vertical" && index < stepLabels.length - 1 && (
                <span
                  aria-hidden="true"
                  className="kinely-progress-steps__connector"
                  style={{
                    position: "absolute",
                    zIndex: 0,
                    left: 14,
                    top: 15,
                    bottom: -15,
                    width: 2,
                    borderRadius: 999,
                    background: index < activeStep - 1
                      ? "var(--kinely-accent, #84cc16)"
                      : "color-mix(in srgb, currentColor 16%, transparent)",
                    pointerEvents: "none",
                  }}
                />
              )}
              <button
                type="button"
                className="kinely-progress-steps__button"
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`${label}, ${stateLabel}; step ${stepNumber} of ${stepLabels.length}`}
                onClick={() => setActiveStep(stepNumber)}
                style={{
                  boxSizing: "border-box",
                  position: "relative",
                  zIndex: 1,
                  display: "flex",
                  flexDirection: orientation === "vertical" ? "row" : "column",
                  alignItems: orientation === "vertical" ? "flex-start" : "center",
                  justifyContent: "flex-start",
                  gap: orientation === "vertical" ? 12 : 7,
                  width: "100%",
                  minWidth: 0,
                  margin: 0,
                  padding: orientation === "vertical" ? "0 2px 0 0" : "0 4px",
                  border: 0,
                  borderRadius: 6,
                  background: "transparent",
                  color: "inherit",
                  font: "inherit",
                  textAlign: orientation === "vertical" ? "left" : "center",
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                <span aria-hidden="true" className="kinely-progress-steps__marker" style={markerStyle}>
                  {stepNumber}
                </span>
                <span
                  style={{
                    display: "block",
                    boxSizing: "border-box",
                    width: orientation === "vertical" ? "auto" : "100%",
                    maxWidth: "100%",
                    minWidth: 0,
                    paddingTop: orientation === "vertical" ? 6 : 0,
                    color: isCurrent
                      ? "var(--kinely-accent, #84cc16)"
                      : isComplete
                        ? "color-mix(in srgb, currentColor 76%, transparent)"
                        : "color-mix(in srgb, currentColor 58%, transparent)",
                    fontSize: 12,
                    fontWeight: isCurrent ? 700 : 560,
                    lineHeight: 1.35,
                    whiteSpace: "normal",
                    overflowWrap: "anywhere",
                    hyphens: "auto",
                    textAlign: orientation === "vertical" ? "left" : "center",
                  }}
                >
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default ProgressSteps;
