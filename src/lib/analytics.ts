import { API } from "../config";

export type AnalyticsEvent =
  | "page_view"
  | "component_view"
  | "copy_source"
  | "copy_prompt"
  | "copy_install"
  | "waitlist_submit";

export interface TrackData {
  slug?: string;
  path?: string;
}

const SEEN_KEY = "kinely-seen";
let isNewVisitor: boolean | null = null;

/**
 * First-visit flag from localStorage only — no fingerprinting, no
 * cookies. True exactly once per browser profile (the first event we
 * ever send), false after that. If storage is unavailable, reports
 * false rather than inflating "new visitor" counts.
 */
function newVisitorFlag(): boolean {
  if (isNewVisitor !== null) return isNewVisitor;
  try {
    isNewVisitor = localStorage.getItem(SEEN_KEY) === null;
    if (isNewVisitor) localStorage.setItem(SEEN_KEY, new Date().toISOString());
  } catch {
    isNewVisitor = false;
  }
  return isNewVisitor;
}

/**
 * Fire-and-forget event tracking. Uses sendBeacon when available so
 * events survive page unloads, falls back to fetch with keepalive.
 * Any failure is swallowed — analytics must never break the site,
 * and locally (no Worker running) it simply no-ops.
 */
export function track(event: AnalyticsEvent, data: TrackData = {}): void {
  try {
    const payload = JSON.stringify({
      type: event,
      slug: data.slug ?? null,
      path: data.path ?? window.location.hash.replace(/^#/, "") ?? "/",
      referrer: document.referrer || null,
      isNew: newVisitorFlag(),
    });
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(API.track, blob)) return;
    }
    void fetch(API.track, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Never let tracking throw into UI code.
  }
}

/** Submit a waitlist email. Returns a status the UI can render honestly. */
export async function submitWaitlist(
  email: string,
): Promise<"ok" | "duplicate" | "invalid" | "offline"> {
  try {
    const res = await fetch(API.waitlist, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (res.status === 201) return "ok";
    if (res.status === 409) return "duplicate";
    if (res.status === 400 || res.status === 422) return "invalid";
    return "offline";
  } catch {
    return "offline";
  }
}
