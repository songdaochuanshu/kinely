# Kinely

**Motion you can feel. Code you own.**

Kinely is a small, hand-tuned set of animated React components — built for
humans and for AI coding tools (Codex, Claude Code, Cursor). No quantity
race: every component is checked at 390px, in dark and light mode, with
`prefers-reduced-motion`, offscreen pausing, and visible keyboard focus
before it ships.

[中文说明](README_ZH.md)

## Get a component

Three ways, same source:

1. **Copy the TSX** from the component page — self-contained React +
   TypeScript, no Kinely runtime package, no animation library required.
2. **Copy an AI prompt** and paste it to your coding tool.
3. **shadcn CLI:**

   ```bash
   npx shadcn@latest add https://kinely.openserve.cloud/r/aurora-field.json
   ```


AI agents can read [`llms.txt`](public/llms.txt) and
[`catalog.json`](public/catalog.json). A read-only MCP server
(`search` / `get_docs` / `get_source`) is planned for phase 1.5 — it is
not live yet, and the site says so.

## Run it locally

```bash
npm install
npm run dev        # generates registry outputs, then starts Vite
npm run build      # typecheck + production build into dist/
npm run typecheck
```

## How it works

The `registry/` folder is the single source of truth:

```
registry/<slug>/component.tsx   # the component, self-contained
registry/<slug>/meta.json       # name, category, tags, en/zh description,
                                # props + controls, license, quality flags
```

`scripts/generate-registry.mjs` (run automatically before dev/build)
generates `public/catalog.json`, `public/r/<slug>.json` (shadcn registry
items), and `public/llms.txt`. The site itself globs the registry, so
**adding a component = adding one folder** — no site code changes unless
it needs a custom demo stage in `src/components/Demo.tsx`.

Site: React + TypeScript + Vite, hash routing (no SPA fallback rules
needed on static hosts), EN/中文 UI toggle, dark/light themes. Runtime
dependencies: `react`, `react-dom` only — components use CSS and
`requestAnimationFrame`, no motion library.

## Quality gates

A component only enters the registry when it passes: typecheck/build,
desktop + 390px screenshots, dark + light, reduced-motion fallback,
keyboard focus, offscreen pause, no layout shift, originality/license
check. The flags in `meta.json` are what the detail page shows.

## License

MIT + Commons Clause: use the components commercially for free; don't
resell the components themselves as a library/template/asset pack. See
[LICENSE](LICENSE).

## Admin backend (analytics + waitlist)

The site tracks usage so the owner can see whether new customers are
actually visiting: page views, component views, copies, installs, and
waitlist joins. The dashboard lives at `#/admin` (not linked in nav).

**What is stored** (`workers/analytics/`, Cloudflare Worker + D1):
event type, timestamp, component slug, path, referrer (query stripped),
country, region (province/state), and city from the Cloudflare edge, a
first-visit flag, and
`visitor_hash` = salted SHA-256 of IP + User-Agent. **Raw IPs are never
stored**, there are no cookies and no fingerprinting. Waitlist emails
are stored lowercased, unique. **Retention: events are kept
indefinitely** (rows are tiny) so 12-month and year-over-year stats
work; there is no purge job.

**Stats ranges:** today / 7d / 30d / 12 months / all time, with a daily
series (30d), a monthly series (full history), and per-year totals.
Top components/referrers/countries follow the selected range; the admin
page also shows the latest 50 page views with time, location, page,
referrer, and new/returning status.

**Security:** `GET /api/admin/stats` requires `Authorization: Bearer
<ADMIN_TOKEN>` (Worker secret, constant-time compare). The admin page
keeps the token in `sessionStorage` only. CORS is locked to same
origin + localhost dev. Inputs are validated (event type allowlist,
slug/email patterns, body size cap); basic per-visitor rate limits
apply (best-effort, in-isolate — add Cloudflare rate-limiting rules if
abuse appears).

**Local preview:** without the Worker, tracking no-ops silently, the
waitlist form shows an offline state with a mailto fallback, and
`#/admin` shows "backend not connected" plus a clearly-labelled
demo-data toggle (12 months of mock data) to preview the dashboard.

### Deployment status — LIVE (2026-12-29)

- Site: https://kinely.openserve.cloud (Cloudflare Pages, Git-connected
  to this repo; push to `main` auto-deploys)
- Admin dashboard: https://kinely.openserve.cloud/#/admin
  (ADMIN_TOKEN is a Worker secret; the owner keeps a local copy)
- Analytics Worker `kinely-analytics` on route
  `kinely.openserve.cloud/api/*`, D1 database `kinely-analytics`

Original deploy checklist (done):

> The D1 database uses 1 slot on the account (approved by the owner).

```bash
cd workers/analytics
wrangler d1 create kinely-analytics          # note the database_id
# put database_id into wrangler.toml (replaces the placeholder)
wrangler d1 execute kinely-analytics --remote --file=schema.sql
wrangler secret put ADMIN_TOKEN              # long random string
wrangler secret put HASH_SALT                # long random string
wrangler deploy
# then route <site-domain>/api/* to this Worker (see wrangler.toml),
# so the site's relative /api/* endpoints work same-origin.
```

The Worker is live, so the site is collecting the analytics described
above.

For an existing D1 database, apply the city/region migration once before
deploying the updated Worker; it preserves prior rows with NULL location
values. A fresh database created from the updated `schema.sql` already
has both columns and must not run this migration:

```bash
cd workers/analytics
wrangler d1 execute kinely-analytics --remote --file=migrations/0001_add_city_region.sql
wrangler deploy
```
