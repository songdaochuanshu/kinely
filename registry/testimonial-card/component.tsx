import { useEffect, useMemo, useRef, useState } from "react";

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
}

export interface TestimonialCardProps {
  /** Primary quote copy. */
  quote?: string;
  /** Quoted person's full name (initials are derived automatically). */
  author?: string;
  /** Role or team caption. */
  role?: string;
  /** Auto-rotate through companion quotes while visible. */
  autoRotate?: boolean;
  /** Optional custom list of testimonials. */
  items?: TestimonialItem[];
  className?: string;
  style?: React.CSSProperties;
}

function initialsOf(name: string): string {
  const parts = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "KN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * TestimonialCard — editorial quote card with a monogram initials
 * avatar circle (zero external avatar requests), selector dots, and
 * optional offscreen-safe auto-rotation.
 */
export function TestimonialCard({
  quote = "Dropped straight into our repo with zero motion-library baggage and clean keyboard focus.",
  author = "Miku Sato",
  role = "Staff Design Engineer",
  autoRotate = false,
  items,
  className,
  style,
}: TestimonialCardProps) {
  const list = useMemo<TestimonialItem[]>(() => {
    if (items && items.length > 0) return items;
    return [
      { quote: String(quote ?? ""), author: String(author ?? "Miku Sato"), role: String(role ?? "") },
      {
        quote: "Reduced-motion and 390px layout worked out of the box—no cleanup sprint needed.",
        author: "Jonas Lind",
        role: "Frontend Architect",
      },
      {
        quote: "Having raw TSX and AI prompts side-by-side cut our landing build time in half.",
        author: "Elena Vance",
        role: "Founding Designer",
      },
    ];
  }, [quote, author, role, items]);

  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setIdx(0);
  }, [quote, author, role]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);

    const el = ref.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
      io.observe(el);
    }
    return () => {
      mq.removeEventListener("change", onMotion);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!autoRotate || reduced || paused || !visible || list.length <= 1) return;
    const t = window.setInterval(() => {
      setIdx((c) => (c + 1) % list.length);
    }, 3800);
    return () => window.clearInterval(t);
  }, [autoRotate, reduced, paused, visible, list.length]);

  const current = list[idx % list.length];
  const mono = initialsOf(current.author);

  return (
    <figure
      ref={ref}
      className={className}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={{
        width: "100%",
        maxWidth: 420,
        margin: "0 auto",
        padding: "22px 22px 18px",
        borderRadius: 18,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
        textAlign: "left",
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          fontFamily: "Georgia, serif",
          fontSize: 32,
          lineHeight: 0.8,
          color: "var(--accent-ink, var(--kinely-accent, #bef264))",
          marginBottom: 8,
        }}
      >
        “
      </div>

      <blockquote
        key={idx}
        style={{
          margin: "0 0 18px",
          fontSize: 14.5,
          lineHeight: 1.55,
          opacity: 0.9,
          minHeight: "3.1em",
          transition: reduced ? "none" : "opacity 280ms ease",
        }}
      >
        {current.quote}
      </blockquote>

      <figcaption style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
          {/* Initials circle avatar — zero external images */}
          <span
            aria-hidden="true"
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              background: "var(--kinely-accent, #bef264)",
              color: "var(--kinely-on-accent, #16200a)",
              fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
              fontWeight: 800,
              fontSize: 13,
              letterSpacing: "0.04em",
              flex: "none",
              boxShadow: "0 0 0 3px var(--chip, rgba(190,242,100,0.16))",
            }}
          >
            {mono}
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 720, fontSize: 14, lineHeight: 1.25 }}>{current.author}</div>
            {current.role ? (
              <div
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 11,
                  opacity: 0.65,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {current.role}
              </div>
            ) : null}
          </div>
        </div>

        {list.length > 1 ? (
          <div role="group" aria-label="Choose quote" style={{ display: "flex", gap: 5, flex: "none" }}>
            {list.map((item, i) => {
              const active = i === idx % list.length;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Quote from ${item.author}`}
                  aria-pressed={active}
                  onClick={() => setIdx(i)}
                  style={{
                    width: active ? 18 : 7,
                    height: 7,
                    padding: 0,
                    borderRadius: 999,
                    border: 0,
                    background: active
                      ? "var(--accent-ink, var(--kinely-accent, #bef264))"
                      : "color-mix(in srgb, currentColor 26%, transparent)",
                    cursor: "pointer",
                    transition: reduced ? "none" : "width 240ms cubic-bezier(0.22, 1, 0.36, 1), background 200ms ease",
                    outlineOffset: 2,
                  }}
                />
              );
            })}
          </div>
        ) : null}
      </figcaption>
    </figure>
  );
}

export default TestimonialCard;
