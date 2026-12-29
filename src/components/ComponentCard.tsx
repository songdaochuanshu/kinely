import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { CatalogEntry } from "../data/catalog";
import { CATEGORIES } from "../types";
import { useShell } from "../i18n";
import { Demo, defaultValues } from "./Demo";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "summary",
  '[role="button"]',
  '[role="tab"]',
  '[role="switch"]',
  '[role="toolbar"]',
  '[aria-label="Stacked card deck"]',
  '[aria-label="Sticky stacked sections"]',
  '[aria-label="Scrollable progress preview"]',
].join(",");

export function ComponentCard({ entry, index }: { entry: CatalogEntry; index: number }) {
  const { lang } = useShell();
  const previewRef = useRef<HTMLDivElement>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview || showPreview) return;
    if (!("IntersectionObserver" in window)) {
      setShowPreview(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setShowPreview(true);
    }, { rootMargin: "500px 0px" });
    observer.observe(preview);
    return () => observer.disconnect();
  }, [showPreview]);
  const { meta } = entry;
  const cat = CATEGORIES.find((c) => c.id === meta.category);
  const href = `#/c/${meta.slug}`;

  const onCardClick = (e: MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (window.getSelection()?.toString()) return;
    const target = e.target as HTMLElement | null;
    const interactive = target?.closest(INTERACTIVE_SELECTOR);
    if (interactive && interactive !== e.currentTarget) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) {
      window.open(href, "_blank", "noopener");
      return;
    }
    window.location.hash = `/c/${meta.slug}`;
  };

  return (
    <article className={`wall-card wall-card--${meta.category}`} onClick={onCardClick}>
      <div className="wall-card__preview" ref={previewRef}>
        {showPreview && <Demo entry={entry} values={defaultValues(entry)} />}
      </div>
      <div className="wall-card__meta">
        <span className="wall-card__index">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <h3>
            <a className="wall-card__link" href={href}>{meta.name}</a>
          </h3>
          <p>{lang === "zh" ? meta.description.zh : meta.description.en}</p>
          <p className="wall-card__tags">
            <span className="tag tag--cat">{lang === "zh" ? cat?.zh : cat?.en}</span>
            {meta.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </p>
        </div>
      </div>
    </article>
  );
}
