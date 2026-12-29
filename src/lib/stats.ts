export type StatsRange = "today" | "7d" | "30d" | "12m" | "all";

export interface RangeTotals {
  visits: number;
  uniqueVisitors: number;
  newVisitors: number;
  copies: number;
  installs: number;
  waitlist: number;
}

export interface SeriesPoint extends Omit<RangeTotals, "waitlist"> {
  period: string; // YYYY-MM-DD (daily) or YYYY-MM (monthly)
}

export interface YearTotals extends Omit<RangeTotals, "waitlist"> {
  year: string;
}

export interface RecentVisit {
  ts: number;
  country: string | null;
  region: string | null;
  city: string | null;
  path: string | null;
  referrer: string | null;
  isNew: boolean;
}

export interface AdminStats {
  generatedAt: string;
  range: StatsRange;
  ranges: Record<StatsRange, RangeTotals>;
  daily: SeriesPoint[];
  monthly: SeriesPoint[];
  yearly: YearTotals[];
  topComponents: { slug: string; views: number; copies: number; installs: number }[];
  topReferrers: { referrer: string; visits: number }[];
  topCountries: { country: string; visits: number; uniqueVisitors: number }[];
  recentVisits?: RecentVisit[];
  waitlist: { count: number; latest: { email: string; ts: number }[] };
}
