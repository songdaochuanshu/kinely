import { useEffect, useMemo, useState } from "react";

export type BreadcrumbSeparator = "slash" | "chevron" | "dot";

export interface BreadcrumbTrailProps {
  /** Pipe-separated hierarchy trail labels. */
  items?: string;
  /** Optional explicit crumb array. */
  crumbs?: string[];
  /** Divider glyph between segments. */
  separator?: BreadcrumbSeparator;
  /** Collapse middle crumbs into an interactive ellipsis pill. */
  collapse?: boolean;
  onSelect?: (index: number, label: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

const SEP: Record<BreadcrumbSeparator, string> = {
  slash: "/",
  chevron: "›",
  dot: "·",
};

/**
 * BreadcrumbTrail — semantic breadcrumb navigation with an animated
 * active/hover capsule, interactive step selection, and optional middle
 * ellipsis collapse that fits cleanly on 390px screens.
 */
export function BreadcrumbTrail({
  items = "Registry|Buttons|Navigation|Breadcrumb",
  crumbs,
  separator = "slash",
  collapse = false,
  onSelect,
  className,
  style,
}: BreadcrumbTrailProps) {
  const list = useMemo(() => {
    if (crumbs && crumbs.length > 0) return crumbs.map((s) => String(s)).filter(Boolean);
    const parsed = String(items ?? "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    return parsed.length > 0 ? parsed : ["Home", "Library", "Current"];
  }, [items, crumbs]);

  const [activeIdx, setActiveIdx] = useState(list.length - 1);
  const [expanded, setExpanded] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setActiveIdx(list.length - 1);
    setExpanded(false);
  }, [list]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMotion);
    return () => mq.removeEventListener("change", onMotion);
  }, []);

  const shouldCollapse = collapse && !expanded && list.length > 3;
  const glyph = SEP[separator] ?? "/";

  type DisplayNode =
    | { kind: "crumb"; index: number; label: string }
    | { kind: "ellipsis" };

  const visibleNodes: DisplayNode[] = shouldCollapse
    ? [
        { kind: "crumb", index: 0, label: list[0] },
        { kind: "ellipsis" },
        { kind: "crumb", index: list.length - 2, label: list[list.length - 2] },
        { kind: "crumb", index: list.length - 1, label: list[list.length - 1] },
      ]
    : list.map((label, index) => ({ kind: "crumb", index, label }));

  return (
    <nav
      aria-label="Breadcrumb"
      className={className}
      style={{
        maxWidth: "100%",
        minWidth: 0,
        ...style,
      }}
    >
      <ol
        style={{
          listStyle: "none",
          margin: 0,
          padding: "5px 8px",
          display: "inline-flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: "4px 6px",
          borderRadius: 999,
          border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
          background: "color-mix(in srgb, currentColor 4%, transparent)",
          maxWidth: "100%",
        }}
      >
        {visibleNodes.map((node, pos) => (
          <li
            key={node.kind === "ellipsis" ? "ellipsis" : `c-${node.index}`}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            {pos > 0 ? (
              <span
                aria-hidden="true"
                style={{
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 12,
                  opacity: 0.42,
                }}
              >
                {glyph}
              </span>
            ) : null}

            {node.kind === "ellipsis" ? (
              <button
                type="button"
                aria-label="Expand collapsed breadcrumb levels"
                onClick={() => setExpanded(true)}
                style={{
                  padding: "3px 9px",
                  borderRadius: 999,
                  border: "1px dashed color-mix(in srgb, currentColor 24%, transparent)",
                  background: "transparent",
                  color: "inherit",
                  fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
                  fontSize: 12,
                  cursor: "pointer",
                  outlineOffset: 2,
                }}
              >
                …
              </button>
            ) : (
              <button
                type="button"
                aria-current={node.index === activeIdx ? "page" : undefined}
                onClick={() => {
                  setActiveIdx(node.index);
                  onSelect?.(node.index, node.label);
                }}
                style={{
                  padding: "4px 11px",
                  borderRadius: 999,
                  border: 0,
                  background:
                    node.index === activeIdx
                      ? "var(--kinely-accent, #bef264)"
                      : "transparent",
                  color:
                    node.index === activeIdx
                      ? "var(--kinely-on-accent, #16200a)"
                      : "inherit",
                  opacity: node.index === activeIdx ? 1 : 0.72,
                  font: "inherit",
                  fontSize: 13,
                  fontWeight: node.index === activeIdx ? 720 : 560,
                  cursor: "pointer",
                  outlineOffset: 2,
                  transition: reduced
                    ? "none"
                    : "background 220ms ease, color 220ms ease, transform 180ms ease",
                }}
              >
                {node.label}
              </button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default BreadcrumbTrail;
