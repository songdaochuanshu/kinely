import { useCallback, useEffect, useState } from "react";
import { API } from "../config";
import type { AdminStats, SeriesPoint, StatsRange } from "../lib/stats";
import { mockStats } from "../lib/mockStats";

const TOKEN_KEY = "kinely-admin-token";
const RANGES: { id: StatsRange; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "12m", label: "12 months" },
  { id: "all", label: "All time" },
];

type LoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ok"; stats: AdminStats }
  | { kind: "wrong-token" }
  | { kind: "offline" };

function BarChart({ points, label }: { points: SeriesPoint[]; label: string }) {
  if (points.length === 0) return <p className="empty">No data in this range yet.</p>;
  const max = Math.max(...points.map((p) => p.visits), 1);
  const w = 720;
  const h = 210;
  const pad = 26;
  const bw = (w - pad * 2) / points.length;
  return (
    <figure className="chart">
      <figcaption>{label}</figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} preserveAspectRatio="none">
        {points.map((p, i) => {
          const bh = Math.max(2, ((h - pad * 2) * p.visits) / max);
          const x = pad + i * bw;
          const y = h - pad - bh;
          const newH = Math.max(0, (bh * p.newVisitors) / Math.max(p.visits, 1));
          return (
            <g key={p.period}>
              <rect x={x + 1.5} y={y} width={Math.max(2, bw - 3)} height={bh} rx={3} className="chart__bar">
                <title>{`${p.period}: ${p.visits} visits, ${p.uniqueVisitors} unique, ${p.newVisitors} new, ${p.copies} copies, ${p.installs} installs`}</title>
              </rect>
              <rect x={x + 1.5} y={h - pad - newH} width={Math.max(2, bw - 3)} height={newH} rx={3} className="chart__bar-new" />
            </g>
          );
        })}
        <text x={pad} y={h - 6} className="chart__axis">{points[0].period}</text>
        <text x={w - pad} y={h - 6} textAnchor="end" className="chart__axis">
          {points[points.length - 1].period}
        </text>
        <text x={pad} y={16} className="chart__axis">peak {max.toLocaleString()}</text>
      </svg>
      <p className="chart__legend">
        <span className="chart__swatch chart__swatch--visits" /> visits
        <span className="chart__swatch chart__swatch--new" /> of which new visitors
      </p>
    </figure>
  );
}

function StatCards({ stats, range }: { stats: AdminStats; range: StatsRange }) {
  const r = stats.ranges[range];
  const cards: [string, number][] = [
    ["Visits", r.visits],
    ["Unique visitors", r.uniqueVisitors],
    ["New visitors", r.newVisitors],
    ["Copies (source + prompt)", r.copies],
    ["shadcn installs", r.installs],
    ["Waitlist joins", r.waitlist],
  ];
  return (
    <div className="stat-grid">
      {cards.map(([label, value]) => (
        <article className="stat-card" key={label}>
          <span>{label}</span>
          <strong>{value.toLocaleString()}</strong>
        </article>
      ))}
    </div>
  );
}

export function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) ?? "");
  const [draft, setDraft] = useState("");
  const [range, setRange] = useState<StatsRange>(() => {
    const r = new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("range");
    return RANGES.some((x) => x.id === r) ? (r as StatsRange) : "30d";
  });
  const [demo, setDemo] = useState(() =>
    new URLSearchParams(window.location.hash.split("?")[1] ?? "").has("demo"),
  );
  const [state, setState] = useState<LoadState>({ kind: "idle" });

  const load = useCallback(async (tok: string, rng: StatsRange) => {
    setState({ kind: "loading" });
    try {
      const res = await fetch(`${API.adminStats}?range=${rng}`, {
        headers: { authorization: `Bearer ${tok}` },
      });
      if (res.status === 401) return setState({ kind: "wrong-token" });
      if (!res.ok) return setState({ kind: "offline" });
      const stats = (await res.json()) as AdminStats;
      if (!stats || typeof stats !== "object" || !("ranges" in stats)) {
        return setState({ kind: "offline" });
      }
      setState({ kind: "ok", stats });
    } catch {
      setState({ kind: "offline" });
    }
  }, []);

  useEffect(() => {
    if (token && !demo) void load(token, range);
  }, [token, range, demo, load]);

  const stats: AdminStats | null = demo
    ? mockStats(range)
    : state.kind === "ok"
      ? state.stats
      : null;

  const chartPoints: SeriesPoint[] = stats
    ? range === "today"
      ? stats.daily.slice(-1)
      : range === "7d"
        ? stats.daily.slice(-7)
        : range === "30d"
          ? stats.daily.slice(-30)
          : range === "12m"
            ? stats.monthly.slice(-12)
            : stats.monthly
    : [];
  const monthly = range === "12m" || range === "all";

  return (
    <main className="page admin">
      <p className="kicker"><span className="kicker__bar" aria-hidden="true" />Admin · not linked anywhere</p>
      <h1>Who's visiting Kinely?</h1>

      <div className="admin-toolbar">
        {!token && !demo && (
          <form
            className="admin-login"
            onSubmit={(e) => {
              e.preventDefault();
              const value = draft.trim();
              if (!value) return;
              sessionStorage.setItem(TOKEN_KEY, value);
              setToken(value);
            }}
          >
            <label htmlFor="admin-token">Admin token</label>
            <div className="waitlist-row">
              <input
                id="admin-token"
                type="password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="ADMIN_TOKEN"
                autoComplete="current-password"
              />
              <button type="submit" className="copy-btn copy-btn--primary">View stats</button>
            </div>
            <p className="control__desc">
              Stored in sessionStorage only — gone when the tab closes. Never sent anywhere except this site's own API.
            </p>
          </form>
        )}
        <div className="admin-toolbar__side">
          <label className="demo-toggle">
            <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
            Preview with demo data
          </label>
          {token && (
            <button
              type="button"
              className="tool-btn"
              onClick={() => {
                sessionStorage.removeItem(TOKEN_KEY);
                setToken("");
                setState({ kind: "idle" });
              }}
            >
              Log out
            </button>
          )}
        </div>
      </div>

      {demo && (
        <div className="notice" role="note">
          <strong>Demo data.</strong> These numbers are made up so you can see the dashboard
          (including a full 12 months) before the backend is deployed. Nothing here is real traffic.
        </div>
      )}
      {!demo && state.kind === "loading" && <p className="empty">Loading stats…</p>}
      {!demo && state.kind === "wrong-token" && (
        <div className="notice" role="alert">
          <strong>Wrong token.</strong> The backend rejected it. Check the ADMIN_TOKEN secret and try again.
        </div>
      )}
      {!demo && state.kind === "offline" && (
        <div className="notice" role="alert">
          <strong>Backend not connected.</strong> No analytics Worker answered at{" "}
          <code>{API.adminStats}</code> — expected in local preview. Deploy the Worker
          (see README) or tick “Preview with demo data” above.
        </div>
      )}

      {stats && (
        <>
          <div className="filter-row" role="group" aria-label="Range">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                className={range === r.id ? "chip is-on" : "chip"}
                aria-pressed={range === r.id}
                onClick={() => setRange(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <StatCards stats={stats} range={range} />
          <BarChart
            points={chartPoints}
            label={monthly ? "Visits per month" : "Visits per day"}
          />

          {stats.yearly.length > 0 && (
            <section aria-labelledby="yearly-title">
              <h2 id="yearly-title">Year by year</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead>
                    <tr><th>Year</th><th>Visits</th><th>Unique</th><th>New</th><th>Copies</th><th>Installs</th></tr>
                  </thead>
                  <tbody>
                    {stats.yearly.map((y) => (
                      <tr key={y.year}>
                        <td><strong>{y.year}</strong></td>
                        <td>{y.visits.toLocaleString()}</td>
                        <td>{y.uniqueVisitors.toLocaleString()}</td>
                        <td>{y.newVisitors.toLocaleString()}</td>
                        <td>{y.copies.toLocaleString()}</td>
                        <td>{y.installs.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <div className="admin-tables">
            <section aria-labelledby="top-comp-title">
              <h2 id="top-comp-title">Top components</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>Component</th><th>Views</th><th>Copies</th><th>Installs</th></tr></thead>
                  <tbody>
                    {stats.topComponents.map((c) => (
                      <tr key={c.slug}>
                        <td><a href={`#/c/${c.slug}`}>{c.slug}</a></td>
                        <td>{c.views.toLocaleString()}</td>
                        <td>{c.copies.toLocaleString()}</td>
                        <td>{c.installs.toLocaleString()}</td>
                      </tr>
                    ))}
                    {stats.topComponents.length === 0 && (
                      <tr><td colSpan={4}>No component activity yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="top-ref-title">
              <h2 id="top-ref-title">Top referrers</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>Referrer</th><th>Visits</th></tr></thead>
                  <tbody>
                    {stats.topReferrers.map((r) => (
                      <tr key={r.referrer}><td className="break">{r.referrer}</td><td>{r.visits.toLocaleString()}</td></tr>
                    ))}
                    {stats.topReferrers.length === 0 && <tr><td colSpan={2}>No referrers yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="top-country-title">
              <h2 id="top-country-title">Top countries</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>Country</th><th>Visits</th><th>Unique</th></tr></thead>
                  <tbody>
                    {stats.topCountries.map((c) => (
                      <tr key={c.country}><td>{c.country}</td><td>{c.visits.toLocaleString()}</td><td>{c.uniqueVisitors.toLocaleString()}</td></tr>
                    ))}
                    {stats.topCountries.length === 0 && <tr><td colSpan={3}>No country data yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="waitlist-title">
              <h2 id="waitlist-title">Waitlist · {stats.waitlist.count.toLocaleString()} total</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>Email</th><th>Joined</th></tr></thead>
                  <tbody>
                    {stats.waitlist.latest.map((w) => (
                      <tr key={w.email}>
                        <td className="break">{w.email}</td>
                        <td>{new Date(w.ts).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {stats.waitlist.latest.length === 0 && <tr><td colSpan={2}>Nobody yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <p className="control__desc">
            Generated {new Date(stats.generatedAt).toLocaleString()} · top lists cover the selected range ·
            visitor identity is a salted hash, raw IPs are never stored.
          </p>
        </>
      )}
    </main>
  );
}
