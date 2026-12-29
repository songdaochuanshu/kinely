#!/usr/bin/env node
/**
 * Registry generator — the registry/ folder is the single source of truth.
 * Adding a component = adding registry/<slug>/{component.tsx,meta.json}.
 * This script regenerates:
 *   public/catalog.json      (site search / external consumers)
 *   public/r/<slug>.json     (shadcn registry items)
 *   public/llms.txt          (AI-readable index)
 * Never hand-edit those outputs.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const registryDir = join(root, "registry");
const publicDir = join(root, "public");
const rDir = join(publicDir, "r");
mkdirSync(rDir, { recursive: true });

const CATEGORIES = ["hero", "text", "cards", "buttons", "data", "scroll"];
const REQUIRED = ["slug", "name", "category", "tags", "description", "props", "license", "quality"];

const slugs = readdirSync(registryDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const items = [];
for (const slug of slugs) {
  const metaPath = join(registryDir, slug, "meta.json");
  const compPath = join(registryDir, slug, "component.tsx");
  if (!existsSync(metaPath) || !existsSync(compPath)) {
    throw new Error(`registry/${slug}: needs both component.tsx and meta.json`);
  }
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  for (const key of REQUIRED) {
    if (!(key in meta)) throw new Error(`registry/${slug}/meta.json: missing "${key}"`);
  }
  if (meta.slug !== slug) throw new Error(`registry/${slug}: meta.slug "${meta.slug}" != folder name`);
  if (!CATEGORIES.includes(meta.category)) {
    throw new Error(`registry/${slug}: unknown category "${meta.category}" (want one of ${CATEGORIES.join(", ")})`);
  }
  const source = readFileSync(compPath, "utf8");

  // shadcn registry item
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: slug,
    type: "registry:ui",
    title: meta.name,
    description: meta.description.en,
    dependencies: meta.dependencies ?? [],
    files: [
      {
        path: `components/kinely/${slug}.tsx`,
        type: "registry:ui",
        content: source,
      },
    ],
    meta: { category: meta.category, tags: meta.tags, license: meta.license },
  };
  writeFileSync(join(rDir, `${slug}.json`), JSON.stringify(item, null, 2) + "\n");
  items.push({ ...meta, sourceBytes: Buffer.byteLength(source) });
}

const catalog = {
  name: "kinely",
  version: "0.1.0",
  generatedAt: new Date().toISOString(),
  categories: CATEGORIES,
  count: items.length,
  components: items,
};
writeFileSync(join(publicDir, "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");

const llms = [
  "# Kinely",
  "",
  "> Hand-tuned animated React components for humans and AI coding tools.",
  "> Every component: copy the TSX source, copy an AI prompt, or install via the shadcn CLI.",
  "> License: MIT + Commons Clause (free commercial use; do not resell the components themselves).",
  "",
  "## Components",
  "",
  ...items.flatMap((m) => [
    `- [${m.name}](/r/${m.slug}.json) — ${m.description.en} Category: ${m.category}. Tags: ${m.tags.join(", ")}.`,
    `  Props: ${m.props.map((p) => `${p.name}: ${p.type} = ${JSON.stringify(p.default)}`).join("; ") || "none"}`,
  ]),
  "",
  "## Notes for AI agents",
  "",
  "- Component source is self-contained React + TypeScript; no Kinely runtime package is required.",
  "- Respect prefers-reduced-motion; every component ships a reduced-motion fallback.",
  "- Install one with: npx shadcn@latest add <site-base-url>/r/<slug>.json",
  "",
].join("\n");
writeFileSync(join(publicDir, "llms.txt"), llms);

console.log(`kinely registry: ${items.length} components -> catalog.json, r/*.json, llms.txt`);
