import { useEffect, useId, useRef, useState } from "react";

export interface ImageParallaxCardProps {
  /** Optional image URL; an original CSS/SVG illustration appears when omitted or unavailable. */
  imageUrl?: string;
  /** Short heading shown below the artwork. */
  title?: string;
  /** Supporting caption shown below the heading. */
  caption?: string;
  /** Maximum pointer-driven image travel in pixels. */
  intensity?: number;
  /** Fixed artwork height, as pixels when numeric or any valid CSS length. */
  height?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * ImageParallaxCard — an editorial image card with a quiet, event-driven
 * image-only parallax. Its geometric CSS/SVG artwork is the no-image fallback.
 */
export function ImageParallaxCard({
  imageUrl = "",
  title = "A quieter horizon",
  caption = "A little room to look, linger, and let the details come forward.",
  intensity = 12,
  height = 280,
  className = "",
  style = {},
}: ImageParallaxCardProps) {
  const artworkRef = useRef<HTMLDivElement>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const headingId = useId();
  const safeIntensity = clamp(Number.isFinite(intensity) ? intensity : 12, 0, 32);
  const artworkHeight = typeof height === "number" ? `${Math.max(120, height)}px` : height;

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  useEffect(() => {
    const artwork = artworkRef.current;
    if (!artwork) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let visible = false;
    let raf = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollY = 0;

    const reset = () => {
      artwork.style.transform = "translate3d(0, 0, 0) scale(1.06)";
    };
    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      reset();
    };
    const schedule = () => {
      if (raf || reduced || !visible || document.hidden || safeIntensity === 0) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        if (reduced || !visible || document.hidden) {
          reset();
          return;
        }
        const x = clamp(pointerX * safeIntensity, -safeIntensity, safeIntensity);
        const y = clamp(pointerY * safeIntensity + scrollY, -safeIntensity, safeIntensity);
        artwork.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(1.06)`;
      });
    };
    const onPointerMove = (event: PointerEvent) => {
      const bounds = artwork.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      pointerX = clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2, -1, 1);
      pointerY = clamp(((event.clientY - bounds.top) / bounds.height - 0.5) * 2, -1, 1);
      schedule();
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
      schedule();
    };
    const onScroll = () => {
      const bounds = artwork.getBoundingClientRect();
      const viewport = Math.max(1, window.innerHeight);
      scrollY = clamp((bounds.top + bounds.height / 2 - viewport / 2) / viewport, -1, 1) * safeIntensity * 0.22;
      schedule();
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else schedule();
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      if (reduced) stop();
      else schedule();
    };
    const observer = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) {
            onScroll();
            schedule();
          } else {
            stop();
          }
        }, { threshold: 0.01 })
      : null;

    artwork.addEventListener("pointermove", onPointerMove, { passive: true });
    artwork.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);
    if (observer) observer.observe(artwork);
    else visible = true;
    reset();
    if (visible) onScroll();

    return () => {
      stop();
      observer?.disconnect();
      artwork.removeEventListener("pointermove", onPointerMove);
      artwork.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [safeIntensity]);

  const showImage = Boolean(imageUrl) && !imageFailed;

  return (
    <article
      className={`kinely-ipc-card${className ? ` ${className}` : ""}`}
      aria-labelledby={headingId}
      style={style}
    >
      <style>{`
        .kinely-ipc-card{--kinely-ipc-ink:inherit;--kinely-ipc-muted:color-mix(in srgb,currentColor 68%,transparent);--kinely-ipc-line:color-mix(in srgb,currentColor 16%,transparent);--kinely-ipc-paper:color-mix(in srgb,currentColor 4%,transparent);--kinely-ipc-a:#d8edc4;--kinely-ipc-b:#9ab6a2;--kinely-ipc-c:#69847d;display:block;width:100%;max-width:560px;margin:0 auto;color:var(--kinely-ipc-ink);font-family:inherit}
        html[data-theme="dark"] .kinely-ipc-card{--kinely-ipc-a:#486b63;--kinely-ipc-b:#293f43;--kinely-ipc-c:#182a32}
        html[data-theme="light"] .kinely-ipc-card{--kinely-ipc-a:#d8edc4;--kinely-ipc-b:#9ab6a2;--kinely-ipc-c:#69847d}
        @media(prefers-color-scheme:dark){:root:not([data-theme="light"]):not([data-theme="dark"]) .kinely-ipc-card{--kinely-ipc-a:#486b63;--kinely-ipc-b:#293f43;--kinely-ipc-c:#182a32}}
        .kinely-ipc-card *{box-sizing:border-box}
        .kinely-ipc-art{position:relative;width:100%;height:var(--kinely-ipc-height,280px);overflow:hidden;border:1px solid var(--kinely-ipc-line);border-radius:22px;background:linear-gradient(137deg,var(--kinely-ipc-a),var(--kinely-ipc-b) 53%,var(--kinely-ipc-c));isolation:isolate}
        .kinely-ipc-artwork{position:absolute;inset:-3%;transform:translate3d(0,0,0) scale(1.06);transition:transform 240ms cubic-bezier(.2,.75,.25,1);will-change:transform}
        .kinely-ipc-photo{display:block;width:100%;height:100%;object-fit:cover}
        .kinely-ipc-art::after{position:absolute;inset:0;z-index:1;content:"";pointer-events:none;background:linear-gradient(180deg,transparent 53%,color-mix(in srgb,#081b1b 18%,transparent))}
        .kinely-ipc-orbit{position:absolute;width:min(76%,390px);aspect-ratio:1;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:1px solid color-mix(in srgb,white 43%,transparent);box-shadow:inset 0 0 0 20px color-mix(in srgb,white 7%,transparent),inset 0 0 0 52px color-mix(in srgb,white 6%,transparent),0 0 70px color-mix(in srgb,#f8f0cb 40%,transparent)}
        .kinely-ipc-orbit::before,.kinely-ipc-orbit::after{position:absolute;content:"";border-radius:50%;border:1px solid color-mix(in srgb,white 42%,transparent)}
        .kinely-ipc-orbit::before{inset:14% 26%;transform:rotate(36deg)}
        .kinely-ipc-orbit::after{inset:26% 14%;transform:rotate(-36deg)}
        .kinely-ipc-sun{position:absolute;width:19%;aspect-ratio:1;top:20%;right:21%;border-radius:50%;background:radial-gradient(circle at 35% 32%,#fff8dd 0 5%,#f1d99a 37%,#c18d68 100%);box-shadow:0 0 55px color-mix(in srgb,#fff0bd 56%,transparent)}
        .kinely-ipc-horizon{position:absolute;left:-5%;right:-5%;bottom:-15%;height:48%;border-radius:50% 50% 0 0 / 24% 24% 0 0;background:linear-gradient(160deg,color-mix(in srgb,#f3e4bd 82%,var(--kinely-ipc-a)),color-mix(in srgb,#688479 84%,var(--kinely-ipc-c)));transform:rotate(-5deg)}
        .kinely-ipc-horizon::after{position:absolute;content:"";inset:18% -5% 0;border-radius:50% 50% 0 0 / 24% 24% 0 0;background:linear-gradient(165deg,color-mix(in srgb,#4e7770 83%,var(--kinely-ipc-b)),color-mix(in srgb,#203b42 87%,var(--kinely-ipc-c)));transform:rotate(8deg)}
        .kinely-ipc-copy{padding:16px 2px 2px}
        .kinely-ipc-title{margin:0;color:inherit;font-size:clamp(18px,4vw,22px);font-weight:680;line-height:1.25;letter-spacing:-.025em}
        .kinely-ipc-caption{margin:7px 0 0;color:var(--kinely-ipc-muted);font-size:14px;line-height:1.55;overflow-wrap:anywhere}
        .kinely-ipc-card:focus-visible{outline:3px solid var(--kinely-accent,#84a96a);outline-offset:5px;border-radius:24px}
        @media(max-width:480px){.kinely-ipc-art{border-radius:18px}.kinely-ipc-copy{padding-top:13px}}
        @media(prefers-reduced-motion:reduce){.kinely-ipc-artwork{transition:none!important;will-change:auto}}
      `}</style>
      <div
        ref={artworkRef}
        className="kinely-ipc-art"
        style={{ "--kinely-ipc-height": artworkHeight } as React.CSSProperties}
        aria-hidden="true"
      >
        <div className="kinely-ipc-artwork">
          {showImage ? (
            <img className="kinely-ipc-photo" src={imageUrl} alt="" onError={() => setImageFailed(true)} />
          ) : (
            <div className="kinely-ipc-photo" role="presentation">
              <span className="kinely-ipc-orbit" />
              <span className="kinely-ipc-sun" />
              <span className="kinely-ipc-horizon" />
            </div>
          )}
        </div>
      </div>
      <div className="kinely-ipc-copy">
        <h2 className="kinely-ipc-title" id={headingId}>{title}</h2>
        <p className="kinely-ipc-caption">{caption}</p>
      </div>
    </article>
  );
}

export default ImageParallaxCard;
