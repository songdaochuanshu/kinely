import type { ComponentMeta } from "../types";
import { lazy, type ComponentType } from "react";
import AuroraField from "../../registry/aurora-field/component";
import BlurRevealText from "../../registry/blur-reveal-text/component";
import MagneticButton from "../../registry/magnetic-button/component";

/**
 * The registry folder is the single source of truth. Everything the
 * site knows about components is globbed from registry/<slug>/ —
 * adding a component means adding a folder, nothing else.
 */
const metaModules = import.meta.glob<ComponentMeta>("../../registry/*/meta.json", {
  eager: true,
  import: "default",
});
type Preview = ComponentType<Record<string, unknown>>;

// Keep the home hero available on the first render.
const heroComponents: Record<string, Preview> = {
  "aurora-field": AuroraField,
  "blur-reveal-text": BlurRevealText as unknown as Preview,
  "magnetic-button": MagneticButton as unknown as Preview,
};
const componentModules = import.meta.glob<{ default: Preview }>([
  "../../registry/*/component.tsx",
  "!../../registry/{aurora-field,blur-reveal-text,magnetic-button}/component.tsx",
]);

const slugOf = (path: string) => path.split("/").slice(-2)[0];

export interface CatalogEntry {
  meta: ComponentMeta;
  Component: Preview;
  loadSource: () => Promise<string>;
}

const rawEntries: CatalogEntry[] = Object.entries(metaModules)
  .map(([path, meta]) => {
    const slug = slugOf(path);
    const loadComponent = componentModules[`../../registry/${slug}/component.tsx`];
    const hero = heroComponents[slug];
    if (!hero && !loadComponent) throw new Error(`registry/${slug}: missing component.tsx`);

    let cached: Promise<string> | undefined;
    const loadSource = () => {
      cached ??= fetch(`${import.meta.env.BASE_URL}r/${slug}.json`)
        .then(async (response) => {
          if (!response.ok) throw new Error(`Could not load ${slug} source`);
          const item = await response.json();
          const source = item?.files?.[0]?.content;
          if (typeof source !== "string" || !source) throw new Error(`Missing ${slug} source`);
          return source;
        })
        .catch((error: unknown) => {
          cached = undefined;
          throw error;
        });
      return cached;
    };

    return { meta, Component: hero ?? lazy(loadComponent), loadSource };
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
