#!/usr/bin/env node
/**
 * CI patrol: serve dist/ locally and visit home, library and every
 * component detail page (from dist/catalog.json) at desktop + mobile
 * widths. Fails (exit 1) on horizontal overflow, JS runtime errors,
 * or missing key content. Screenshots of failing pages go to
 * test-results/ for the CI artifact upload.
 *
 * /api/* failures are ignored: the analytics Worker is not part of CI.
 */
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const DIST = new URL("../dist/", import.meta.url).pathname;
const OUT = new URL("../test-results/", import.meta.url).pathname;
const PORT = Number(process.env.PATROL_PORT || 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

if (!existsSync(join(DIST, "index.html"))) {
  console.error("dist/index.html not found — run `npm run build` first.");
  process.exit(1);
}

const catalog = JSON.parse(await readFile(join(DIST, "catalog.json"), "utf8"));
const components = catalog.components ?? [];
if (!components.length) {
  console.error("dist/catalog.json has no components.");
  process.exit(1);
}

const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path === "/") path = "/index.html";
    const file = normalize(join(DIST, path));
    if (!file.startsWith(normalize(DIST))) throw new Error("bad path");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${PORT}`;

const pages = [
  { id: "home", hash: "#/", expectText: "Browse the library" },
  { id: "admin-demo-en", hash: "#/admin?demo", expectText: "Recent visits" },
  { id: "admin-demo-zh", hash: "?lang=zh#/admin?demo", expectText: "最近访问" },
  { id: "pricing-en", hash: "?lang=en#/pricing", expectText: `All ${components.length} components, free to use.`, forbidText: ["validation", "Pro doesn't exist yet", "TBD"] },
  { id: "pricing-zh", hash: "?lang=zh#/pricing", expectText: `${components.length} 个组件免费开放`, forbidText: ["验证期", "验证版组件", "Pro 还不存在", "待定"] },
  { id: "mcp-en", hash: "?lang=en#/mcp", expectText: "Ready to use today", forbidText: ["planned, not live yet", "validation passes", "phase-1.5"] },
  { id: "mcp-zh", hash: "?lang=zh#/mcp", expectText: "现在就能用", forbidText: ["规划中", "尚未上线", "验证通过", "1.5 期"] },
  { id: "library", hash: "#/library", expectText: components[0].name },
  ...components.map((c) => ({
    id: `c-${c.slug}`,
    hash: `#/c/${c.slug}`,
    expectText: c.name,
  })),
];

const viewports = [
  { id: "desktop-1280", width: 1280, height: 800 },
  { id: "mobile-390", width: 390, height: 844 },
];

const failures = [];
const browser = await chromium.launch();

for (const vp of viewports) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    reducedMotion: "reduce",
  });
  // Analytics Worker is not part of CI: stub /api/* so tracking no-ops cleanly.
  await context.route("**/api/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
  );
  const page = await context.newPage();
  let jsErrors = [];
  page.on("pageerror", (err) => jsErrors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    const url = msg.location()?.url ?? "";
    if (url.includes("/api/") || text.includes("/api/")) return; // analytics Worker not in CI
    if (url.endsWith("/favicon.ico")) return;
    jsErrors.push(`console: ${text}${url ? ` (${url})` : ""}`);
  });
  page.on("response", (res) => {
    if (res.status() < 400) return;
    const url = res.url();
    if (url.includes("/api/") || url.endsWith("/favicon.ico")) return;
    jsErrors.push(`http ${res.status()}: ${url}`);
  });
  page.on("requestfailed", (req) => {
    if (req.url().includes("/api/")) return;
    jsErrors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText ?? ""}`);
  });

  for (const target of pages) {
    jsErrors = [];
    const problems = [];
    try {
      await page.goto(`${BASE}/${target.hash}`, {
        waitUntil: "networkidle",
        timeout: 20000,
      });
      await page.waitForTimeout(350);

      const check = await page.evaluate(() => ({
        title: document.title,
        overflow:
          Math.max(
            document.documentElement.scrollWidth,
            document.body?.scrollWidth ?? 0,
          ) - window.innerWidth,
        text: document.body?.innerText ?? "",
        hasHeading: Boolean(document.querySelector("h1, h2")),
        recentVisitRows: Array.from(document.querySelectorAll(".recent-visit"), (row) => ({
          width: row.clientWidth,
          scrollWidth: row.scrollWidth,
        })),
      }));
      if (!check.title.trim()) problems.push("empty <title>");
      if (check.overflow > 1)
        problems.push(`horizontal overflow ${check.overflow}px`);
      if (!check.hasHeading) problems.push("no h1/h2 heading");
      if (!check.text.includes(target.expectText))
        problems.push(`missing expected text "${target.expectText}"`);
      for (const forbidden of target.forbidText ?? []) {
        if (check.text.toLowerCase().includes(forbidden.toLowerCase()))
          problems.push(`contains forbidden copy "${forbidden}"`);
      }
      if (target.id.startsWith("admin-demo") && vp.width === 390) {
        if (check.recentVisitRows.length === 0) problems.push("no recent visit rows rendered");
        for (const [index, row] of check.recentVisitRows.entries()) {
          if (row.scrollWidth > row.width + 1)
            problems.push(`recent visit row ${index + 1} overflows by ${row.scrollWidth - row.width}px`);
        }
      }
    } catch (err) {
      problems.push(`navigation failed: ${err.message.split("\n")[0]}`);
    }
    problems.push(...jsErrors);

    if (problems.length) {
      failures.push({ viewport: vp.id, page: target.id, problems });
      await mkdir(OUT, { recursive: true });
      await page
        .screenshot({ path: join(OUT, `${vp.id}-${target.id}.png`) })
        .catch(() => {});
      console.log(`FAIL ${vp.id} ${target.id}: ${problems.join(" | ")}`);
    } else {
      console.log(`ok   ${vp.id} ${target.id}`);
    }
  }
  await context.close();
}

await browser.close();
server.close();

console.log(
  `\nPatrol: ${pages.length} pages x ${viewports.length} viewports, ` +
    `${components.length} components, ${failures.length} failure(s).`,
);
if (failures.length) {
  console.error("Failing pages:");
  for (const f of failures)
    console.error(`- ${f.viewport} ${f.page}: ${f.problems.join(" | ")}`);
  process.exit(1);
}
console.log("All green.");
