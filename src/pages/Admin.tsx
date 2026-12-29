import { useCallback, useEffect, useState } from "react";
import { API } from "../config";
import type { AdminStats, RecentVisit, SeriesPoint, StatsRange } from "../lib/stats";
import { mockStats } from "../lib/mockStats";
import { useShell, type StringKey } from "../i18n";

const TOKEN_KEY = "kinely-admin-token";
const RANGES: { id: StatsRange; labelKey: StringKey }[] = [
  { id: "today", labelKey: "adminRangeToday" },
  { id: "7d", labelKey: "adminRange7d" },
  { id: "30d", labelKey: "adminRange30d" },
  { id: "12m", labelKey: "adminRange12m" },
  { id: "all", labelKey: "adminRangeAll" },
];

type LoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ok"; stats: AdminStats }
  | { kind: "wrong-token" }
  | { kind: "offline" };

function visitTime(ts: number, lang: "en" | "zh") {
  const date = new Date(ts);
  if (!Number.isFinite(date.getTime())) return { label: "—", dateTime: undefined };
  return {
    label: date.toLocaleString(lang === "zh" ? "zh-CN" : "en-US"),
    dateTime: date.toISOString(),
  };
}

function visitLocation(visit: RecentVisit): string {
  const parts = [visit.country, visit.region, visit.city]
    .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
    .map((part) => part.trim());
  return parts.join(" · ") || "—";
}

function RecentVisits({ visits, lang }: { visits: RecentVisit[]; lang: "en" | "zh" }) {
  const { t } = useShell();
  return (
    <section className="recent-visits-section" aria-labelledby="recent-visits-title">
      <h2 id="recent-visits-title">{t("adminRecentVisits")}</h2>
      {visits.length === 0 ? (
        <p className="empty">{t("adminNoRecentVisits")}</p>
      ) : (
        <ol className="recent-visits">
          {visits.map((visit, index) => {
            const time = visitTime(visit.ts, lang);
            return (
              <li className="recent-visit" key={`${visit.ts}-${index}`}>
                <div className="recent-visit__head">
                  <time
                    className="recent-visit__time"
                    dateTime={time.dateTime}
                    aria-label={`${t("adminVisitTime")}: ${time.label}`}
                  >
                    {time.label}
                  </time>
                  <span className={`recent-visit__status${visit.isNew ? " is-new" : ""}`}>
                    {visit.isNew ? t("adminVisitNew") : t("adminVisitReturning")}
                  </span>
                </div>
                <p className="recent-visit__field">
                  <span className="recent-visit__label">{t("adminVisitLocation")}</span>
                  <span className="recent-visit__value">{visitLocation(visit)}</span>
                </p>
                <p className="recent-visit__field">
                  <span className="recent-visit__label">{t("adminVisitPage")}</span>
                  <code className="recent-visit__value">{visit.path?.trim() || "—"}</code>
                </p>
                {visit.referrer && (
                  <p className="recent-visit__field">
                    <span className="recent-visit__label">{t("adminReferrer")}</span>
                    <span className="recent-visit__value">{visit.referrer}</span>
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function BarChart({ points, label }: { points: SeriesPoint[]; label: string }) {
  const { t } = useShell();
  if (points.length === 0) return <p className="empty">{t("adminNoData")}</p>;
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
                <title>{`${p.period}: ${p.visits} ${t("adminTipVisits")}, ${p.uniqueVisitors} ${t("adminTipUnique")}, ${p.newVisitors} ${t("adminTipNew")}, ${p.copies} ${t("adminTipCopies")}, ${p.installs} ${t("adminTipInstalls")}`}</title>
              </rect>
              <rect x={x + 1.5} y={h - pad - newH} width={Math.max(2, bw - 3)} height={newH} rx={3} className="chart__bar-new" />
            </g>
          );
        })}
        <text x={pad} y={h - 6} className="chart__axis">{points[0].period}</text>
        <text x={w - pad} y={h - 6} textAnchor="end" className="chart__axis">
          {points[points.length - 1].period}
        </text>
        <text x={pad} y={16} className="chart__axis">{t("adminPeak")} {max.toLocaleString()}</text>
      </svg>
      <p className="chart__legend">
        <span className="chart__swatch chart__swatch--visits" /> {t("adminLegendVisits")}
        <span className="chart__swatch chart__swatch--new" /> {t("adminLegendNew")}
      </p>
    </figure>
  );
}

function StatCards({ stats, range }: { stats: AdminStats; range: StatsRange }) {
  const { t } = useShell();
  const r = stats.ranges[range];
  const cards: [string, number][] = [
    [t("adminVisits"), r.visits],
    [t("adminUnique"), r.uniqueVisitors],
    [t("adminNew"), r.newVisitors],
    [t("adminCopies"), r.copies],
    [t("adminInstalls"), r.installs],
    [t("adminWaitlistJoins"), r.waitlist],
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
  const { t, lang } = useShell();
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
      <p className="kicker"><span className="kicker__bar" aria-hidden="true" />{t("adminKicker")}</p>
      <h1>{t("adminTitle")}</h1>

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
            <label htmlFor="admin-token">{t("adminToken")}</label>
            <div className="waitlist-row">
              <input
                id="admin-token"
                type="password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="ADMIN_TOKEN"
                autoComplete="current-password"
              />
              <button type="submit" className="copy-btn copy-btn--primary">{t("adminViewStats")}</button>
            </div>
            <p className="control__desc">{t("adminTokenNote")}</p>
          </form>
        )}
        <div className="admin-toolbar__side">
          <label className="demo-toggle">
            <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
            {t("adminDemoToggle")}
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
              {t("adminLogout")}
            </button>
          )}
        </div>
      </div>

      {demo && (
        <div className="notice" role="note">
          <strong>{t("adminDemoStrong")}</strong> {t("adminDemoBody")}
        </div>
      )}
      {!demo && state.kind === "loading" && <p className="empty">{t("adminLoading")}</p>}
      {!demo && state.kind === "wrong-token" && (
        <div className="notice" role="alert">
          <strong>{t("adminWrongStrong")}</strong> {t("adminWrongBody")}
        </div>
      )}
      {!demo && state.kind === "offline" && (
        <div className="notice" role="alert">
          <strong>{t("adminOfflineStrong")}</strong> {t("adminOfflineBodyA")}{" "}
          <code>{API.adminStats}</code> {t("adminOfflineBodyB")}
        </div>
      )}

      {stats && (
        <>
          <div className="filter-row" role="group" aria-label={t("adminRangeLabel")}>
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                className={range === r.id ? "chip is-on" : "chip"}
                aria-pressed={range === r.id}
                onClick={() => setRange(r.id)}
              >
                {t(r.labelKey)}
              </button>
            ))}
          </div>

          <StatCards stats={stats} range={range} />
          <BarChart
            points={chartPoints}
            label={monthly ? t("adminPerMonth") : t("adminPerDay")}
          />

          {Array.isArray(stats.recentVisits) && (
            <RecentVisits visits={stats.recentVisits} lang={lang} />
          )}

          {stats.yearly.length > 0 && (
            <section aria-labelledby="yearly-title">
              <h2 id="yearly-title">{t("adminYearly")}</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead>
                    <tr><th>{t("adminYear")}</th><th>{t("adminVisits")}</th><th>{t("adminUniqueShort")}</th><th>{t("adminNewShort")}</th><th>{t("adminCopiesShort")}</th><th>{t("adminInstallsShort")}</th></tr>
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
              <h2 id="top-comp-title">{t("adminTopComponents")}</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>{t("adminComponent")}</th><th>{t("adminViews")}</th><th>{t("adminCopiesShort")}</th><th>{t("adminInstallsShort")}</th></tr></thead>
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
                      <tr><td colSpan={4}>{t("adminNoComponent")}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="top-ref-title">
              <h2 id="top-ref-title">{t("adminTopReferrers")}</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>{t("adminReferrer")}</th><th>{t("adminVisits")}</th></tr></thead>
                  <tbody>
                    {stats.topReferrers.map((r) => (
                      <tr key={r.referrer}><td className="break">{r.referrer}</td><td>{r.visits.toLocaleString()}</td></tr>
                    ))}
                    {stats.topReferrers.length === 0 && <tr><td colSpan={2}>{t("adminNoReferrers")}</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="top-country-title">
              <h2 id="top-country-title">{t("adminTopCountries")}</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>{t("adminCountry")}</th><th>{t("adminVisits")}</th><th>{t("adminUniqueShort")}</th></tr></thead>
                  <tbody>
                    {stats.topCountries.map((c) => (
                      <tr key={c.country}><td>{c.country}</td><td>{c.visits.toLocaleString()}</td><td>{c.uniqueVisitors.toLocaleString()}</td></tr>
                    ))}
                    {stats.topCountries.length === 0 && <tr><td colSpan={3}>{t("adminNoCountries")}</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="waitlist-title">
              <h2 id="waitlist-title">{t("adminWaitlist")} · {lang === "zh" ? `${t("adminTotal")} ${stats.waitlist.count.toLocaleString()} 人` : `${stats.waitlist.count.toLocaleString()} ${t("adminTotal")}`}</h2>
              <div className="table-wrap">
                <table className="props-table">
                  <thead><tr><th>{t("adminEmail")}</th><th>{t("adminJoined")}</th></tr></thead>
                  <tbody>
                    {stats.waitlist.latest.map((w) => (
                      <tr key={w.email}>
                        <td className="break">{w.email}</td>
                        <td>{new Date(w.ts).toLocaleDateString(lang === "zh" ? "zh-CN" : undefined)}</td>
                      </tr>
                    ))}
                    {stats.waitlist.latest.length === 0 && <tr><td colSpan={2}>{t("adminNobody")}</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <p className="control__desc">
            {t("adminGenerated")} {new Date(stats.generatedAt).toLocaleString(lang === "zh" ? "zh-CN" : undefined)} · {t("adminFooterNote")}
          </p>
        </>
      )}
    </main>
  );
}
