import type { ComponentMeta } from "../types";
import type { ComponentType } from "react";

/**
 * The registry folder is the single source of truth. Everything the
 * site knows about components is globbed from registry/<slug>/ —
 * adding a component means adding a folder, nothing else.
 */
const metaModules = import.meta.glob<ComponentMeta>("../../registry/*/meta.json", {
  eager: true,
  import: "default",
});
const componentModules = import.meta.glob<{ default: ComponentType<Record<string, unknown>> }>(
  "../../registry/*/component.tsx",
  { eager: true },
);
const sourceModules = import.meta.glob<string>("../../registry/*/component.tsx", {
  query: "?raw",
  import: "default",
});

const slugOf = (path: string) => path.split("/").slice(-2)[0];

export interface CatalogEntry {
  meta: ComponentMeta;
  Component: ComponentType<Record<string, unknown>>;
  loadSource: () => Promise<string>;
}

const rawEntries: CatalogEntry[] = Object.entries(metaModules)
  .map(([path, meta]) => {
    const slug = slugOf(path);
    const compKey = Object.keys(componentModules).find((k) => slugOf(k) === slug);
    const srcKey = Object.keys(sourceModules).find((k) => slugOf(k) === slug);
    if (!compKey || !srcKey) throw new Error(`registry/${slug}: missing component.tsx`);
    let cached: Promise<string> | null = null;
    const loadSource = () => {
      if (!cached) cached = sourceModules[srcKey]();
      return cached;
    };
    return {
      meta,
      Component: componentModules[compKey].default,
      loadSource,
    };
  })
  .sort((a, b) => a.meta.name.localeCompare(b.meta.name));

// Interleave full-width (hero/text, span 6) and paired half-width (span 3)
// entries so desktop rows pack completely while keeping DOM, index, and Tab order identical.
const wide = rawEntries.filter((e) => e.meta.category === "hero" || e.meta.category === "text");
const half = rawEntries.filter((e) => e.meta.category !== "hero" && e.meta.category !== "text");
export const catalog: CatalogEntry[] = [];
let wi = 0;
let hi = 0;
while (wi < wide.length || hi < half.length) {
  if (wi < wide.length) catalog.push(wide[wi++]);
  if (hi < half.length) catalog.push(half[hi++]);
  if (hi < half.length) catalog.push(half[hi++]);
}

export const bySlug = (slug: string) => catalog.find((c) => c.meta.slug === slug);
