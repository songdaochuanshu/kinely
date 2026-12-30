import { Component as ErrorBoundaryBase, Suspense, useEffect, useRef, type ComponentType, type ReactNode } from "react";
import { useShell } from "../i18n";
import type { CatalogEntry } from "../data/catalog";

function ScrollProgressStage({
  Component,
  values,
  stage,
}: {
  Component: ComponentType<Record<string, unknown>>;
  values: Record<string, string | number | boolean>;
  stage: "card" | "detail" | "hero";
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const useFixed = values.position === "fixed" && stage === "detail";

  useEffect(() => {
    const el = boxRef.current;
    if (!el || useFixed) return;
    // Start partly scrolled so live previews and static snapshots show real progress
    const max = el.scrollHeight - el.clientHeight;
    if (max > 0) el.scrollTop = Math.round(max * 0.44);
  }, [useFixed]);

  return (
    <div className="demo-stage demo-stage--pad">
      <div
        ref={boxRef}
        tabIndex={0}
        aria-label="Scrollable progress preview"
        style={{
          position: "relative",
          height: stage === "detail" ? 240 : 176,
          overflowY: "auto",
          borderRadius: 14,
          border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
          background: "color-mix(in srgb, currentColor 3%, transparent)",
          textAlign: "left",
        }}
      >
        <Component
          {...values}
          position={useFixed ? "fixed" : "sticky"}
          containerRef={useFixed ? undefined : boxRef}
        />
        <div style={{ padding: "10px 18px 28px", display: "grid", gap: 18 }}>
          <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--accent-ink)" }}>
            01 // SCROLL THIS BOX TO TEST 0% → 100%
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.8 }}>
            ScrollProgressBar uses GPU-composited scaleX transforms driven by passive scroll listeners and rAF throttling.
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.74 }}>
            Drop it at the top of any page to track document scroll, or pass a containerRef for an article pane or modal.
          </p>
          <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--accent-ink)", paddingTop: 6 }}>
            02 // ZERO LAYOUT THRASH
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.72 }}>
            Reading progress updates scaleX along the left edge so the browser never recalculates width or triggers reflow.
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.68 }}>
            In the detail view, toggle position to fixed to pin the bar across the live window viewport.
          </p>
          <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--accent-ink)", paddingTop: 6 }}>
            03 // ACCESSIBLE &amp; CLEAN
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.64 }}>
            Exposes role=&quot;progressbar&quot; with live aria-valuenow, respects prefers-reduced-motion, and removes listeners on unmount.
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.58 }}>
            End of sample document — scroll back to the top to watch the bar glide cleanly to 00%.
          </p>
        </div>
      </div>
    </div>
  );
}

function BackToTopStage({
  Component,
  values,
  stage,
}: {
  Component: ComponentType<Record<string, unknown>>;
  values: Record<string, string | number | boolean>;
  stage: "card" | "detail" | "hero";
}) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max > 0) el.scrollTop = Math.round(max * 0.68);
  }, []);

  return (
    <div className="demo-stage demo-stage--pad" style={{ minWidth: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "relative",
          borderRadius: 14,
          border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
          background: "color-mix(in srgb, currentColor 3%, transparent)",
          overflow: "hidden",
        }}
      >
        <div
          ref={boxRef}
          tabIndex={0}
          aria-label="Scrollable progress preview"
          style={{
            height: stage === "detail" ? 230 : 172,
            overflowY: "auto",
            padding: "16px 18px 86px",
            display: "grid",
            gap: 16,
            textAlign: "left",
          }}
        >
          <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--accent-ink)" }}>
            01 // TOP OF DOCUMENT
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.78 }}>
            BackToTop watches scroll progress via passive listeners and rAF, drawing a radial gauge around the trigger.
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.72 }}>
            Scroll this pane up or down, then click the circular arrow button in the corner to glide back to 00%.
          </p>
          <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--accent-ink)" }}>
            02 // MID SECTION
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.68 }}>
            Pass a containerRef for nested panes, or omit it to track the full window document automatically.
          </p>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.62 }}>
            Under prefers-reduced-motion, clicking jumps back to top immediately without smooth-scroll motion.
          </p>
        </div>
        <div style={{ position: "absolute", right: 14, bottom: 12 }}>
          <Component {...values} containerRef={boxRef} />
        </div>
      </div>
    </div>
  );
}

function ReadingStage({
  Component,
  values,
  sticky,
}: {
  Component: ComponentType<Record<string, unknown>>;
  values: Record<string, string | number | boolean>;
  sticky: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="demo-stage demo-stage--pad">
      <div
        ref={containerRef}
        tabIndex={0}
        aria-label="Scrollable progress preview"
        style={{ height: 196, overflowY: "auto", borderRadius: 12, border: "1px solid var(--line-strong)" }}
      >
        {sticky ? <Component {...values} containerRef={containerRef} /> : (
          <div style={{ position: "sticky", top: 0, zIndex: 1, padding: "8px 12px", background: "var(--surface)" }}>
            <Component {...values} containerRef={containerRef} />
          </div>
        )}
        <div style={{ padding: "0 14px 24px", display: "grid", gap: 12 }}>
          <p>Scroll this pane to see the preview respond.</p>
          <p>At the trailhead, take the gravel path toward the inlet. A short footbridge crosses the marsh.</p>
          <p>Beyond the bridge, follow the blue markers to a clearing overlooking the water.</p>
          <p>From the clearing, the loop heads back uphill through a patch of cedar.</p>
        </div>
      </div>
    </div>
  );
}

function previewDownload(report: (percent: number) => void, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    let progress = 0;
    const timer = window.setInterval(() => {
      progress += 10;
      report(progress);
      if (progress < 100) return;
      window.clearInterval(timer);
      signal.removeEventListener("abort", abort);
      resolve();
    }, 95);
    const abort = () => {
      window.clearInterval(timer);
      reject(signal.reason);
    };
    signal.addEventListener("abort", abort, { once: true });
  });
}

/**
 * Renders a registry component with sensible demo content.
 * Prop values come from meta defaults, overridden by detail-page controls.
 * Adding a component needs no change here unless it takes children or
 * needs a stage (backgrounds, wrappers) — then add one case.
 */
function DemoContent({
  entry,
  values,
  stage = "card",
}: {
  entry: CatalogEntry;
  values: Record<string, string | number | boolean>;
  stage?: "card" | "detail" | "hero";
}) {
  const { meta, Component } = entry;
  switch (meta.slug) {
    case "aurora-field":
      return (
        <div className="demo-stage demo-stage--fill" aria-hidden="true">
          <Component {...values} />
          {stage !== "card" && <span className="demo-stage__caption">Aurora Field, live</span>}
        </div>
      );
    case "blur-reveal-text":
      if (stage === "hero") return <Component {...values} />;
      return (
        <div className="demo-stage demo-stage--center">
          <Component
            {...values}
            style={{ fontSize: stage === "detail" ? 40 : 26, fontWeight: 750, lineHeight: 1.15, letterSpacing: "-0.02em" }}
          />
        </div>
      );
    case "spotlight-card":
      return (
        <div className="demo-stage demo-stage--pad">
          <Component
            {...values}
            description="Hover or tab into me. The light tracks, the card leans, nothing jumps."
          />
        </div>
      );
    case "magnetic-button":
      if (stage === "hero") return <Component {...values} href="#/library" />;
      return (
        <div className="demo-stage demo-stage--center demo-stage--dots">
          <Component {...values} />
        </div>
      );
    case "count-up":
      return (
        <div className="demo-stage demo-stage--center demo-stage--stack">
          <Component
            {...values}
            style={{ fontSize: stage === "detail" ? 72 : 52, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}
          />
          <span className="demo-stage__caption">components shipped &amp; checked</span>
        </div>
      );
    case "scroll-reveal":
      return (
        <div className="demo-stage demo-stage--pad">
          <Component {...values}>
            <div className="reveal-sample">
              <strong>Scroll Reveal</strong>
              <p>I eased up into place when I entered the viewport. Scroll me away and back with repeat on.</p>
            </div>
          </Component>
        </div>
      );
    case "kaleidoscope-mirror":
    case "sonar-ripple-field":
    case "plasma-blob-field":
    case "hexagonal-grid-pulse":
    case "meteor-shower":
    case "vortex-spiral":
    case "aurora-ribbon":
    case "dot-matrix-wave":
    case "prism-split":
    case "contour-pulse":
    case "checkerboard-fade":
    case "ribbon-flow":
    case "conic-glow":
    case "topographic-lines":
    case "floating-orbs":
    case "light-rays":
      return (
        <div className="demo-stage demo-stage--fill" aria-hidden="true">
          <Component {...values} style={{ position: "absolute", inset: 0 }} />
        </div>
      );
    case "dot-grid-wave":
    case "beam-lines":
    case "gradient-mesh-blob":
    case "diagonal-stripes":
    case "noise-gradient":
    case "orbit-rings":
    case "starfield-drift":
    case "mesh-gradient":
    case "grid-fade":
    case "wave-lines":
    case "particle-network":
    case "aurora-ribbons":
    case "spotlight-hero":
      return (
        <div className="demo-stage demo-stage--fill" aria-hidden="true">
          <Component {...values} />
          {stage !== "card" && <span className="demo-stage__caption">{meta.name}, live</span>}
        </div>
      );
    case "typewriter":
    case "scramble-text":
    case "counter-text":
    case "glitch-text":
    case "vertical-text-marquee":
      return (
        <div className="demo-stage demo-stage--center">
          <Component
            {...values}
            style={{
              fontSize: stage === "detail" ? "clamp(20px, 3.6vw, 34px)" : "clamp(16px, 2.6vw, 24px)",
              fontWeight: 700,
              lineHeight: 1.25,
              letterSpacing: "-0.01em",
              maxWidth: "100%",
            }}
          />
        </div>
      );
    case "ink-bleed-text":
    case "domino-fall-text":
    case "magnify-letters-text":
    case "barcode-scan-text":
    case "reveal-lines-text":
    case "shimmer-sweep-text":
    case "glitch-slice-text":
    case "variable-weight-text":
    case "elastic-letters-text":
    case "ticker-flip-text":
    case "gradient-text-flow":
    case "word-rotate":
    case "underline-draw":
    case "split-flip-text":
    case "highlight-sweep":
    case "wave-text":
    case "fade-words":
    case "staggered-lines-text":
    case "chromatic-shift-text":
    case "char-cascade":
    case "outline-fill-text":
    case "rotating-badge-text":
    case "highlight-marker-text":
    case "neon-sign-text":
      return (
        <div className="demo-stage demo-stage--center">
          <Component
            {...values}
            style={{
              fontSize: stage === "detail" ? "clamp(24px, 4.4vw, 44px)" : "clamp(20px, 3.2vw, 30px)",
              fontWeight: 780,
              lineHeight: 1.2,
              letterSpacing: "-0.025em",
              maxWidth: "100%",
            }}
          />
        </div>
      );
    case "swipe-deck-card":
      return (
        <div className="demo-stage demo-stage--pad">
          <Component key={String(values.initialIndex)} {...values} />
        </div>
      );
    case "price-toggle-card":
      return (
        <div className="demo-stage demo-stage--pad" style={{ minWidth: 0 }}>
          <Component key={String(values.initialInterval)} {...values} />
        </div>
      );
    case "tilt-card-3d":
    case "border-beam-card":
    case "expand-gallery":
    case "flip-card":
    case "stacked-cards":
    case "hover-lift-card":
    case "image-zoom-card":
    case "pricing-card":
    case "testimonial-card":
    case "feature-card":
    case "accordion-card":
    case "scratch-reveal-card":
    case "calendar-flip-card":
    case "chat-bubble-card":
    case "countdown-card":
    case "kanban-card":
    case "weather-card":
    case "tilt-glare-card":
    case "expandable-list-card":
    case "metric-spark-card":
    case "avatar-stack-card":
    case "bento-grid-card":
    case "profile-card":
    case "notification-card":
    case "comparison-card":
    case "glass-card":
    case "expandable-card":
      return (
        <div className="demo-stage demo-stage--pad" style={{ minWidth: 0, overflow: "hidden" }}>
          <Component {...values} />
        </div>
      );
    case "checkbox-pop-button":
      return (
        <div className="demo-stage demo-stage--center demo-stage--dots" style={{ minWidth: 0 }}>
          <Component key={String(values.defaultChecked)} {...values} />
        </div>
      );
    case "badge-counter-button":
      return (
        <div className="demo-stage demo-stage--center demo-stage--dots">
          <Component key={String(values.initialCount)} {...values} />
        </div>
      );
    case "ripple-button":
    case "glow-button":
    case "dock-nav":
    case "tabs-pill":
    case "menu-morph":
    case "shine-button":
    case "border-draw-button":
    case "toggle-switch":
    case "segmented-control":
    case "breadcrumb-trail":
    case "pagination-dots":
    case "liquid-fill-button":
    case "orbiting-icon-button":
    case "keyboard-shortcut-button":
    case "split-action-button":
    case "toast-trigger-button":
    case "ripple-ink-button":
    case "hold-to-delete-button":
    case "confetti-burst-button":
    case "swipe-confirm-button":
    case "arrow-slide-button":
    case "copy-button":
    case "icon-morph-button":
    case "speed-dial":
    case "hold-to-confirm-button":
    case "theme-toggle-button":
      return (
        <div className="demo-stage demo-stage--center demo-stage--dots" style={{ minWidth: 0, overflow: "hidden" }}>
          <Component {...values} />
        </div>
      );
    case "download-progress-button":
      return (
        <div className="demo-stage demo-stage--center demo-stage--stack demo-stage--dots">
          <Component {...values} onDownload={previewDownload} />
          <span className="demo-stage__caption">Simulated download</span>
        </div>
      );
    case "reading-progress-ring":
    case "sticky-header-shrink":
      return <ReadingStage Component={Component} values={values} sticky={meta.slug === "sticky-header-shrink"} />;
    case "bullet-chart-rows":
    case "stream-graph-mini":
    case "curtain-reveal-scroll":
    case "velocity-skew-scroll":
    case "sankey-flow-mini":
    case "violin-plot-strip":
    case "tilt-scroll-gallery":
    case "auto-hide-toolbar-scroll":
    case "stacked-area-chart":
    case "lollipop-chart":
    case "drag-scroll-strip":
    case "scrollspy-nav":
    case "calendar-heatmap":
    case "slope-chart":
    case "horizontal-scroll-panels":
    case "fade-mask-scroll":
    case "box-plot-strip":
    case "treemap-tiles":
    case "zoom-out-hero-scroll":
    case "chapter-nav-scroll":
    case "bubble-scatter":
    case "candlestick-mini":
    case "pinned-step-scroll":
    case "edge-fade-carousel":
    case "area-chart-fill":
    case "radial-bars":
    case "timeline-steps":
    case "waterfall-chart":
    case "scroll-snap-gallery":
    case "parallax-hero-split":
    case "bar-chart-grow":
    case "sparkline-draw":
    case "parallax-layers":
    case "sticky-stack":
    case "reveal-mask":
    case "line-chart-draw":
    case "fade-in-up":
    case "scale-on-scroll":
    case "heatmap-grid":
    case "progress-steps":
    case "mini-calendar-heat":
    case "stat-delta":
    case "horizontal-scroll":
    case "funnel-bars":
    case "radar-chart":
    case "skeleton-loader":
    case "image-parallax-card":
    case "fade-edge-list":
      return (
        <div className="demo-stage demo-stage--pad" style={{ minWidth: 0, overflow: "hidden" }}>
          <Component {...values} />
        </div>
      );
    case "marquee-row":
    case "section-divider":
      return (
        <div className="demo-stage demo-stage--center" style={{ paddingInline: 0, minWidth: 0, overflow: "hidden" }}>
          <Component {...values} />
        </div>
      );
    case "scroll-progress-bar":
      return <ScrollProgressStage Component={Component} values={values} stage={stage} />;
    case "back-to-top":
      return <BackToTopStage Component={Component} values={values} stage={stage} />;
    default:
      return (
        <div className="demo-stage demo-stage--center">
          <Component {...values} />
        </div>
      );
  }
}

class PreviewBoundary extends ErrorBoundaryBase<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Demo(props: Parameters<typeof DemoContent>[0]) {
  const { t } = useShell();
  if (props.stage === "hero") return <DemoContent {...props} />;

  return (
    <PreviewBoundary fallback={<p className="preview-status" role="status">{t("previewFailed")}</p>}>
      <Suspense fallback={<p className="preview-status" role="status">{t("previewLoading")}</p>}>
        <DemoContent {...props} />
      </Suspense>
    </PreviewBoundary>
  );
}

export const defaultValues = (entry: CatalogEntry): Record<string, string | number | boolean> =>
  Object.fromEntries(entry.meta.props.map((p) => [p.name, p.default]));
