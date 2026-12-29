/** Single place for site-wide constants. Change the base URL here only. */
export const SITE = {
  name: "Kinely",
  // Used to build the shadcn install command and MCP examples.
  baseUrl: "https://kinely.openserve.cloud",
  waitlistEmail: "hello@example.com",
} as const;

export const installCommand = (slug: string) =>
  `npx shadcn@latest add ${SITE.baseUrl}/r/${slug}.json`;

/**
 * Analytics / backend endpoints. Relative by default so they work
 * same-origin when the site is deployed behind the analytics Worker.
 * Point these at a full URL only if the Worker lives on another origin.
 */
export const API = {
  track: "/api/track",
  waitlist: "/api/waitlist",
  adminStats: "/api/admin/stats",
} as const;
