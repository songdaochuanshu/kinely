/**
 * Kinely analytics Worker.
 *
 * POST /api/track        record one event (page_view, component_view,
 *                        copy_source, copy_prompt, copy_install, waitlist_submit)
 * POST /api/waitlist     join the Pro waitlist (email, unique)
 * GET  /api/admin/stats  Bearer ADMIN_TOKEN; totals for today / 7d / 30d /
 *                        12 months / all time, daily + monthly series,
 *                        yearly totals, top components/referrers/countries,
 *                        recent page views, and waitlist. Optional ?range=
 *                        for the top lists.
 *
 * Privacy: raw IPs are never stored. visitor_hash is
 * SHA-256(HASH_SALT + IP + User-Agent). No cookies, no fingerprinting.
 * Retention: events are kept indefinitely so yearly stats work.
 */

// Minimal D1 surface (avoids a workers-types dependency for this file).
interface D1Result<T = Record<string, unknown>> {
  results: T[];
  meta: { changes: number };
}
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<D1Result>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}
interface D1Database {
  prepare(query: string): D1Statement;
  batch(statements: D1Statement[]): Promise<D1Result[]>;
}
interface Env {
  DB: D1Database;
  ADMIN_TOKEN?: string;
  HASH_SALT?: string;
}
interface CfRequest extends Request {
  cf?: { country?: string; region?: string; city?: string };
}

const EVENT_TYPES = new Set([
  "page_view", "component_view", "copy_source",
  "copy_prompt", "copy_install", "waitlist_submit",
]);
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RANGES = ["today", "7d", "30d", "12m", "all"] as const;
type Range = (typeof RANGES)[number];

/* ---------------- helpers ---------------- */

function corsHeaders(req: Request): Record<string, string> | null {
  const origin = req.headers.get("origin");
  if (!origin) return {}; // same-origin beacon / curl: no CORS needed
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return null;
  }
  const reqHost = new URL(req.url).host;
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.host !== reqHost && !isLocal) return null; // locked to same origin + localhost dev
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-max-age": "86400",
    vary: "Origin",
  };
}

function json(req: Request, body: unknown, status = 200): Response {
  const cors = corsHeaders(req) ?? {};
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...cors },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function visitorHash(req: Request, env: Env): Promise<string> {
  const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
  const ua = req.headers.get("user-agent") ?? "";
  // HASH_SALT must be set as a Worker secret in production; the fallback
  // only keeps local `wrangler dev` working and is not a real secret.
  return sha256Hex(`${env.HASH_SALT ?? "kinely-local-dev-salt"}|${ip}|${ua}`);
}

/**
 * Best-effort in-isolate rate limit. Worker isolates are ephemeral and
 * per-colo, so this blunts bursts rather than guaranteeing a quota —
 * pair with Cloudflare rate-limiting rules if abuse ever shows up.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > 4096) return null;
  try {
    const parsed = JSON.parse(text) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function cleanReferrer(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return `${url.origin}${url.pathname}`.slice(0, 300); // query stripped
  } catch {
    return null;
  }
}

function cleanLocation(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return cleaned ? cleaned.slice(0, 100) : null;
}

/* ---------------- endpoints ---------------- */

async function handleTrack(req: CfRequest, env: Env): Promise<Response> {
  const body = await readJson(req);
  if (!body) return json(req, { error: "invalid json" }, 400);
  const type = body.type;
  if (typeof type !== "string" || !EVENT_TYPES.has(type)) {
    return json(req, { error: "unknown event type" }, 422);
  }
  const slug = body.slug ?? null;
  if (slug !== null && (typeof slug !== "string" || !SLUG_RE.test(slug))) {
    return json(req, { error: "invalid slug" }, 422);
  }
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : null;
  if (path !== null && !path.startsWith("/")) return json(req, { error: "invalid path" }, 422);
  const isNew = body.isNew === true ? 1 : 0;

  const hash = await visitorHash(req, env);
  if (rateLimited(`track:${hash}`, 120, 60_000)) {
    return json(req, { error: "rate limited" }, 429);
  }
  const country = req.cf?.country ?? req.headers.get("cf-ipcountry") ?? null;
  const region = cleanLocation(req.cf?.region);
  const city = cleanLocation(req.cf?.city);

  await env.DB.prepare(
    "INSERT INTO events (ts, type, slug, path, referrer, country, region, city, visitor_hash, is_new) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  )
    .bind(Date.now(), type, slug, path, cleanReferrer(body.referrer), country, region, city, hash, isNew)
    .run();
  return json(req, { ok: true }, 201);
}

async function handleWaitlist(req: Request, env: Env): Promise<Response> {
  const body = await readJson(req);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return json(req, { error: "invalid email" }, 422);
  }
  const hash = await visitorHash(req, env);
  if (rateLimited(`waitlist:${hash}`, 5, 3_600_000)) {
    return json(req, { error: "rate limited" }, 429);
  }
  const result = await env.DB.prepare(
    "INSERT INTO waitlist (ts, email) VALUES (?, ?) ON CONFLICT(email) DO NOTHING",
  )
    .bind(Date.now(), email)
    .run();
  if (result.meta.changes === 0) return json(req, { ok: true, duplicate: true }, 409);
  return json(req, { ok: true }, 201);
}

interface RangeTotals {
  visits: number;
  uniqueVisitors: number;
  newVisitors: number;
  copies: number;
  installs: number;
  waitlist: number;
}

async function rangeTotals(env: Env, since: number): Promise<RangeTotals> {
  const row = await env.DB.prepare(
    `SELECT
       SUM(CASE WHEN type = 'page_view' THEN 1 ELSE 0 END) AS visits,
       COUNT(DISTINCT visitor_hash) AS uniqueVisitors,
       SUM(CASE WHEN type = 'page_view' AND is_new = 1 THEN 1 ELSE 0 END) AS newVisitors,
       SUM(CASE WHEN type IN ('copy_source', 'copy_prompt') THEN 1 ELSE 0 END) AS copies,
       SUM(CASE WHEN type = 'copy_install' THEN 1 ELSE 0 END) AS installs
     FROM events WHERE ts >= ?`,
  )
    .bind(since)
    .first<Record<string, number | null>>();
  const wl = await env.DB.prepare("SELECT COUNT(*) AS n FROM waitlist WHERE ts >= ?")
    .bind(since)
    .first<{ n: number }>();
  return {
    visits: row?.visits ?? 0,
    uniqueVisitors: row?.uniqueVisitors ?? 0,
    newVisitors: row?.newVisitors ?? 0,
    copies: row?.copies ?? 0,
    installs: row?.installs ?? 0,
    waitlist: wl?.n ?? 0,
  };
}

const SERIES_COLS = `
  SUM(CASE WHEN type = 'page_view' THEN 1 ELSE 0 END) AS visits,
  COUNT(DISTINCT visitor_hash) AS uniqueVisitors,
  SUM(CASE WHEN type = 'page_view' AND is_new = 1 THEN 1 ELSE 0 END) AS newVisitors,
  SUM(CASE WHEN type IN ('copy_source', 'copy_prompt') THEN 1 ELSE 0 END) AS copies,
  SUM(CASE WHEN type = 'copy_install' THEN 1 ELSE 0 END) AS installs`;

async function handleStats(req: Request, env: Env): Promise<Response> {
  if (!env.ADMIN_TOKEN) return json(req, { error: "admin not configured" }, 503);
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !timingSafeEqual(token, env.ADMIN_TOKEN)) {
    return json(req, { error: "unauthorized" }, 401);
  }

  const url = new URL(req.url);
  const rangeParam = url.searchParams.get("range") ?? "30d";
  const range: Range = (RANGES as readonly string[]).includes(rangeParam)
    ? (rangeParam as Range)
    : "30d";

  const now = Date.now();
  const day = 86_400_000;
  const startOfToday = new Date(now);
  startOfToday.setUTCHours(0, 0, 0, 0);
  const since: Record<Range, number> = {
    today: startOfToday.getTime(),
    "7d": now - 7 * day,
    "30d": now - 30 * day,
    "12m": now - 365 * day,
    all: 0,
  };

  const [today, d7, d30, m12, all] = await Promise.all([
    rangeTotals(env, since.today),
    rangeTotals(env, since["7d"]),
    rangeTotals(env, since["30d"]),
    rangeTotals(env, since["12m"]),
    rangeTotals(env, since.all),
  ]);

  const daily = (
    await env.DB.prepare(
      `SELECT strftime('%Y-%m-%d', ts / 1000, 'unixepoch') AS period, ${SERIES_COLS}
       FROM events WHERE ts >= ? GROUP BY period ORDER BY period ASC`,
    )
      .bind(now - 30 * day)
      .all()
  ).results;

  // Monthly series covers the full history (for 12m + all-time charts);
  // the client slices the last 12 for the 12-month view.
  const monthly = (
    await env.DB.prepare(
      `SELECT strftime('%Y-%m', ts / 1000, 'unixepoch') AS period, ${SERIES_COLS}
       FROM events GROUP BY period ORDER BY period ASC`,
    ).all()
  ).results;

  const yearly = (
    await env.DB.prepare(
      `SELECT strftime('%Y', ts / 1000, 'unixepoch') AS year, ${SERIES_COLS}
       FROM events GROUP BY year ORDER BY year ASC`,
    ).all()
  ).results;

  const topSince = since[range];
  const topComponents = (
    await env.DB.prepare(
      `SELECT slug,
         SUM(CASE WHEN type = 'component_view' THEN 1 ELSE 0 END) AS views,
         SUM(CASE WHEN type IN ('copy_source', 'copy_prompt') THEN 1 ELSE 0 END) AS copies,
         SUM(CASE WHEN type = 'copy_install' THEN 1 ELSE 0 END) AS installs
       FROM events WHERE slug IS NOT NULL AND ts >= ?
       GROUP BY slug ORDER BY (views + copies + installs) DESC LIMIT 10`,
    )
      .bind(topSince)
      .all()
  ).results;

  const topReferrers = (
    await env.DB.prepare(
      `SELECT referrer, COUNT(*) AS visits FROM events
       WHERE type = 'page_view' AND referrer IS NOT NULL AND ts >= ?
       GROUP BY referrer ORDER BY visits DESC LIMIT 10`,
    )
      .bind(topSince)
      .all()
  ).results;

  const topCountries = (
    await env.DB.prepare(
      `SELECT country, COUNT(*) AS visits, COUNT(DISTINCT visitor_hash) AS uniqueVisitors
       FROM events WHERE type = 'page_view' AND country IS NOT NULL AND ts >= ?
       GROUP BY country ORDER BY visits DESC LIMIT 10`,
    )
      .bind(topSince)
      .all()
  ).results;

  const waitlistLatest = (
    await env.DB.prepare("SELECT email, ts FROM waitlist ORDER BY ts DESC LIMIT 20").all()
  ).results;
  const recentVisits = (
    await env.DB.prepare(
      `SELECT ts, country, region, city, path, referrer, is_new AS isNew
       FROM events WHERE type = 'page_view' ORDER BY ts DESC, id DESC LIMIT 50`,
    ).all<{
      ts: number;
      country: string | null;
      region: string | null;
      city: string | null;
      path: string | null;
      referrer: string | null;
      isNew: number;
    }>()
  ).results.map((visit) => ({
    ...visit,
    isNew: visit.isNew === 1,
  }));

  return json(req, {
    generatedAt: new Date(now).toISOString(),
    range,
    ranges: { today, "7d": d7, "30d": d30, "12m": m12, all },
    daily,
    monthly,
    yearly,
    topComponents,
    topReferrers,
    topCountries,
    recentVisits,
    waitlist: { count: all.waitlist, latest: waitlistLatest },
  });
}

export default {
  async fetch(req: CfRequest, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (corsHeaders(req) === null) return json(req, { error: "origin not allowed" }, 403);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) ?? {} });
    try {
      if (pathname === "/api/track" && req.method === "POST") return await handleTrack(req, env);
      if (pathname === "/api/waitlist" && req.method === "POST") return await handleWaitlist(req, env);
      if (pathname === "/api/admin/stats" && req.method === "GET") return await handleStats(req, env);
      return json(req, { error: "not found" }, 404);
    } catch {
      return json(req, { error: "internal error" }, 500);
    }
  },
};
