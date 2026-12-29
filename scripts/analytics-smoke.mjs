#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/analyticsState.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { createPageViewDeduper, firstVisitFlag } = await import(moduleUrl);

const values = new Map();
const storage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, value),
};
assert.equal(firstVisitFlag(() => storage, 1_767_000_000_000), true, "first event in a browser profile is new");
assert.equal(values.has("kinely-seen"), true, "successful first visit is persisted");
assert.equal(firstVisitFlag(() => storage, 1_767_000_000_001), false, "later events are returning visits");
assert.equal(firstVisitFlag(() => { throw new Error("storage blocked"); }), false, "unavailable storage is not counted as new");
assert.equal(
  firstVisitFlag(() => ({ getItem: () => null, setItem: () => { throw new Error("quota"); } })),
  false,
  "failed persistence is not counted as new",
);

const shouldTrackPageView = createPageViewDeduper(2_000);
assert.equal(shouldTrackPageView("/pricing", 10_000), true, "first route view is sent");
assert.equal(shouldTrackPageView("/pricing", 10_001), false, "same path is deduped inside the window");
assert.equal(shouldTrackPageView("/mcp", 10_002), true, "a different path is sent immediately");
assert.equal(shouldTrackPageView("/pricing", 10_003), false, "same path remains deduped across another route");
assert.equal(shouldTrackPageView("/pricing", 12_001), true, "same path is sent again after the window");

console.log("Analytics smoke: first-visit flag persists once; storage failures are safe; same-path page_view dedupes for 2 seconds.");
