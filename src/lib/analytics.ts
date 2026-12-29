import { API } from "../config";
import { createPageViewDeduper, firstVisitFlag } from "./analyticsState";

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

const shouldTrackPageView = createPageViewDeduper(2_000);

/**
 * First-visit flag from localStorage only — no fingerprinting, no
 * cookies. True exactly once per browser profile (the first event we
 * ever send), false after that. If storage is unavailable, reports
 * false rather than inflating "new visitor" counts.
 */
function newVisitorFlag(): boolean {
  return firstVisitFlag(() => localStorage);
}

/**
 * Fire-and-forget event tracking. Uses sendBeacon when available so
 * events survive page unloads, falls back to fetch with keepalive.
 * Any failure is swallowed — analytics must never break the site,
 * and locally (no Worker running) it simply no-ops.
 */
export function track(event: AnalyticsEvent, data: TrackData = {}): void {
  try {
    const path = data.path ?? window.location.hash.replace(/^#/, "") ?? "/";
    if (event === "page_view" && !shouldTrackPageView(path)) return;
    const payload = JSON.stringify({
      type: event,
      slug: data.slug ?? null,
      path,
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
