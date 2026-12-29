import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";

export interface HoldToConfirmButtonProps {
  /** Text shown before and during the hold. */
  label?: string;
  /** Text shown after the hold has completed. */
  confirmLabel?: string;
  /** Required continuous hold time in milliseconds. */
  holdDuration?: number;
  /** Disable pointer and keyboard activation. */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

const HOLD_BUTTON_CSS = `
.kinely-hold-confirm-button {
  box-sizing: border-box;
  width: 100%;
  max-width: 440px;
  margin-inline: auto;
  color: inherit;
  font: inherit;
}
.kinely-hold-confirm-button *,
.kinely-hold-confirm-button *::before,
.kinely-hold-confirm-button *::after { box-sizing: border-box; }
.kinely-hold-confirm-button__control {
  appearance: none;
  width: 100%;
  min-height: 68px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 11px 17px;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 16px;
  background: color-mix(in srgb, currentColor 5%, transparent);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
.kinely-hold-confirm-button__control:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.kinely-hold-confirm-button__control:focus-visible {
  outline: 3px solid var(--kinely-accent, #b8ef62);
  outline-offset: 3px;
}
.kinely-hold-confirm-button__control:disabled {
  cursor: not-allowed;
  opacity: 0.54;
}
.kinely-hold-confirm-button__ring {
  display: block;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  color: var(--kinely-accent, #b8ef62);
  overflow: visible;
}
.kinely-hold-confirm-button__track,
.kinely-hold-confirm-button__progress {
  fill: none;
  stroke-width: 3.5;
}
.kinely-hold-confirm-button__track { stroke: color-mix(in srgb, currentColor 19%, transparent); }
.kinely-hold-confirm-button__progress {
  stroke: currentColor;
  stroke-linecap: round;
}
.kinely-hold-confirm-button__copy {
  min-width: 0;
  flex: 1 1 auto;
  display: grid;
  gap: 3px;
}
.kinely-hold-confirm-button__label {
  font-size: clamp(14px, 4vw, 16px);
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.kinely-hold-confirm-button__hint {
  min-height: 1.2em;
  color: color-mix(in srgb, currentColor 68%, transparent);
  font-size: 12px;
  line-height: 1.2;
}
.kinely-hold-confirm-button__status {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@media (prefers-reduced-motion: reduce) {
  .kinely-hold-confirm-button__control,
  .kinely-hold-confirm-button__progress { transition: none !important; }
}
`;

/** A deliberate press-and-hold confirmation control; plain clicks do nothing. */
export function HoldToConfirmButton({
  label = "Hold to confirm",
  confirmLabel = "Confirmed",
  holdDuration = 900,
  disabled = false,
  className = "",
  style = {},
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const visibleRef = useRef(true);
  const documentVisibleRef = useRef(true);
  const reducedMotionRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const cancelHold = useCallback(() => {
    clearTimers();
    pointerIdRef.current = null;
    setHolding(false);
    setProgress(0);
  }, [clearTimers]);

  const beginHold = useCallback(() => {
    if (disabled || confirmed || holding || !visibleRef.current || !documentVisibleRef.current) return;
    clearTimers();
    setConfirmed(false);
    setProgress(0);
    setHolding(true);
    startedAtRef.current = Date.now();
    const duration = Math.max(1, Number.isFinite(holdDuration) ? holdDuration : 900);
    timeoutRef.current = setTimeout(() => {
      clearTimers();
      setHolding(false);
      setProgress(1);
      setConfirmed(true);
      pointerIdRef.current = null;
    }, duration);
    intervalRef.current = setInterval(() => {
      if (!reducedMotionRef.current) {
        setProgress(Math.min(1, (Date.now() - startedAtRef.current) / duration));
      }
    }, 32);
  }, [clearTimers, confirmed, disabled, holdDuration, holding]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = (event: MediaQueryListEvent | MediaQueryList) => {
      reducedMotionRef.current = event.matches;
      setReducedMotion(event.matches);
      if (event.matches) setProgress(0);
    };
    updateMotion(media);
    media.addEventListener("change", updateMotion);
    return () => media.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    const updateVisibility = () => {
      documentVisibleRef.current = document.visibilityState !== "hidden";
      if (!documentVisibleRef.current) cancelHold();
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        const entry = entries[0];
        visibleRef.current = Boolean(entry?.isIntersecting);
        if (!visibleRef.current) cancelHold();
      });
      observer.observe(button);
    }
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      observer?.disconnect();
      cancelHold();
    };
  }, [cancelHold]);

  useEffect(() => {
    if (disabled) cancelHold();
    return cancelHold;
  }, [disabled, holdDuration, cancelHold]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    pointerIdRef.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture may be unavailable after the pointer has already ended.
    }
    beginHold();
  };

  const handlePointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    if (pointerIdRef.current !== null && event.pointerId !== pointerIdRef.current) return;
    if (holding) cancelHold();
    else pointerIdRef.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (event.repeat) return;
    beginHold();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (holding) cancelHold();
  };

  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const renderedProgress = reducedMotion ? 0 : progress;
  const status = confirmed ? confirmLabel : holding ? "Keep holding to confirm" : "Hold to confirm";
  const rootClassName = ["kinely-hold-confirm-button", className].filter(Boolean).join(" ");

  return (
    <div className={rootClassName} style={style}>
      <style>{HOLD_BUTTON_CSS}</style>
      <button
        ref={buttonRef}
        type="button"
        className="kinely-hold-confirm-button__control"
        disabled={disabled}
        aria-busy={holding}
        onClick={(event) => event.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={cancelHold}
      >
        <svg className="kinely-hold-confirm-button__ring" viewBox="0 0 40 40" aria-hidden="true">
          <circle className="kinely-hold-confirm-button__track" cx="20" cy="20" r={radius} />
          <circle
            className="kinely-hold-confirm-button__progress"
            cx="20"
            cy="20"
            r={radius}
            transform="rotate(-90 20 20)"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - renderedProgress)}
          />
        </svg>
        <span className="kinely-hold-confirm-button__copy">
          <span className="kinely-hold-confirm-button__label">{confirmed ? confirmLabel : label}</span>
          <span className="kinely-hold-confirm-button__hint" aria-hidden="true">{status}</span>
        </span>
      </button>
      <span className="kinely-hold-confirm-button__status" role="status" aria-live="polite" aria-atomic="true">
        {status}
      </span>
    </div>
  );
}

export default HoldToConfirmButton;
