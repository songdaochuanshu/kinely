-- Kinely analytics schema (Cloudflare D1 / SQLite).
-- Privacy: no raw IP addresses, no cookies, no fingerprinting.
-- visitor_hash is a salted SHA-256 of IP + User-Agent, computed in the
-- Worker; the IP itself is never stored.
-- Retention: events are kept indefinitely (rows are tiny; a year of
-- validation traffic is negligible). No purge job — yearly stats need
-- the history. Revisit only if volume ever makes this table large.

CREATE TABLE IF NOT EXISTS events (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  ts           INTEGER NOT NULL,             -- epoch milliseconds, UTC
  type         TEXT    NOT NULL,             -- page_view | component_view | copy_source | copy_prompt | copy_install | waitlist_submit
  slug         TEXT,                         -- component slug, when relevant
  path         TEXT,                         -- site path, e.g. /library
  referrer     TEXT,                         -- referrer origin+path, query stripped
  country      TEXT,                         -- ISO country from Cloudflare edge, may be NULL locally
  region       TEXT,                         -- province/state from Cloudflare edge, may be NULL
  city         TEXT,                         -- city from Cloudflare edge, may be NULL
  visitor_hash TEXT    NOT NULL,             -- salted SHA-256(IP + UA), hex
  is_new       INTEGER NOT NULL DEFAULT 0    -- 1 on the browser's first-ever event
);

CREATE INDEX IF NOT EXISTS idx_events_ts ON events (ts);
CREATE INDEX IF NOT EXISTS idx_events_type_ts ON events (type, ts);
CREATE INDEX IF NOT EXISTS idx_events_slug ON events (slug);
CREATE INDEX IF NOT EXISTS idx_events_visitor ON events (visitor_hash);

CREATE TABLE IF NOT EXISTS waitlist (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  ts    INTEGER NOT NULL,                    -- epoch milliseconds, UTC
  email TEXT    NOT NULL UNIQUE              -- stored lowercased
);

CREATE INDEX IF NOT EXISTS idx_waitlist_ts ON waitlist (ts);
