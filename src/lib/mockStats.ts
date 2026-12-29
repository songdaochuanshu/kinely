import type { AdminStats, RangeTotals, SeriesPoint, StatsRange } from "./stats";

/**
 * Demo data for previewing the admin dashboard before the Worker is
 * deployed. Deterministic pseudo-random series spanning a full
 * 12 months (plus a stub of the previous year) so daily, monthly,
 * and yearly views can all be eyeballed. Always labelled as demo
 * in the UI; never mixed with real numbers.
 */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

export function mockStats(range: StatsRange): AdminStats {
  const rand = seeded(20261229);
  const now = new Date();

  const monthly: SeriesPoint[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const growth = 1 + (13 - i) * 0.22;
    const visits = Math.round((420 + rand() * 380) * growth);
    monthly.push({
      period: d.toISOString().slice(0, 7),
      visits,
      uniqueVisitors: Math.round(visits * (0.62 + rand() * 0.12)),
      newVisitors: Math.round(visits * (0.38 + rand() * 0.14)),
      copies: Math.round(visits * (0.11 + rand() * 0.06)),
      installs: Math.round(visits * (0.05 + rand() * 0.04)),
    });
  }

  const daily: SeriesPoint[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    const weekend = [0, 6].includes(d.getUTCDay()) ? 0.55 : 1;
    const visits = Math.round((90 + rand() * 130) * weekend * (1 + (29 - i) * 0.012));
    daily.push({
      period: d.toISOString().slice(0, 10),
      visits,
      uniqueVisitors: Math.round(visits * 0.68),
      newVisitors: Math.round(visits * 0.44),
      copies: Math.round(visits * 0.14),
      installs: Math.round(visits * 0.07),
    });
  }

  const sum = (pts: SeriesPoint[], waitlist: number): RangeTotals => ({
    visits: pts.reduce((a, p) => a + p.visits, 0),
    uniqueVisitors: pts.reduce((a, p) => a + p.uniqueVisitors, 0),
    newVisitors: pts.reduce((a, p) => a + p.newVisitors, 0),
    copies: pts.reduce((a, p) => a + p.copies, 0),
    installs: pts.reduce((a, p) => a + p.installs, 0),
    waitlist,
  });

  const yearlyMap = new Map<string, SeriesPoint[]>();
  for (const p of monthly) {
    const y = p.period.slice(0, 4);
    yearlyMap.set(y, [...(yearlyMap.get(y) ?? []), p]);
  }

  return {
    generatedAt: now.toISOString(),
    range,
    ranges: {
      today: sum(daily.slice(-1), 1),
      "7d": sum(daily.slice(-7), 6),
      "30d": sum(daily, 23),
      "12m": sum(monthly.slice(-12), 148),
      all: sum(monthly, 161),
    },
    daily,
    monthly,
    yearly: [...yearlyMap.entries()].map(([year, pts]) => {
      const { waitlist: _ignored, ...rest } = sum(pts, 0);
      return { year, ...rest };
    }),
    topComponents: [
      { slug: "aurora-field", views: 1842, copies: 391, installs: 204 },
      { slug: "magnetic-button", views: 1517, copies: 356, installs: 188 },
      { slug: "blur-reveal-text", views: 1290, copies: 298, installs: 141 },
      { slug: "spotlight-card", views: 1104, copies: 244, installs: 117 },
      { slug: "count-up", views: 862, copies: 176, installs: 83 },
      { slug: "scroll-reveal", views: 731, copies: 149, installs: 66 },
    ],
    topReferrers: [
      { referrer: "https://github.com/", visits: 1214 },
      { referrer: "https://x.com/", visits: 866 },
      { referrer: "https://www.google.com/", visits: 642 },
      { referrer: "https://news.ycombinator.com/", visits: 318 },
    ],
    topCountries: [
      { country: "CN", visits: 2140, uniqueVisitors: 1490 },
      { country: "US", visits: 1876, uniqueVisitors: 1302 },
      { country: "JP", visits: 512, uniqueVisitors: 371 },
      { country: "DE", visits: 438, uniqueVisitors: 309 },
      { country: "IN", visits: 395, uniqueVisitors: 288 },
    ],
    recentVisits: [
      { ts: now.getTime() - 8 * 60_000, country: "US", region: "California", city: "San Francisco", path: "/library", referrer: "https://github.com/", isNew: true },
      { ts: now.getTime() - 24 * 60_000, country: "CN", region: "Beijing", city: "Beijing", path: "/c/aurora-field", referrer: null, isNew: false },
      { ts: now.getTime() - 51 * 60_000, country: "JP", region: null, city: null, path: "/", referrer: "https://www.google.com/", isNew: false },
      { ts: now.getTime() - 2 * 3_600_000, country: null, region: null, city: null, path: "/pricing", referrer: null, isNew: true },
    ],
    waitlist: {
      count: 161,
      latest: [
        { email: "demo.ada@example.com", ts: now.getTime() - 3_600_000 },
        { email: "demo.kenji@example.com", ts: now.getTime() - 86_400_000 },
        { email: "demo.maria@example.com", ts: now.getTime() - 2 * 86_400_000 },
        { email: "demo.li@example.com", ts: now.getTime() - 4 * 86_400_000 },
      ],
    },
  };
}
