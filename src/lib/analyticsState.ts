type StorageLike = Pick<Storage, "getItem" | "setItem">;

const SEEN_KEY = "kinely-seen";

/** Marks a browser profile as seen only after storage confirms the write. */
export function firstVisitFlag(
  getStorage: () => StorageLike,
  now = Date.now(),
): boolean {
  try {
    const storage = getStorage();
    if (storage.getItem(SEEN_KEY) !== null) return false;
    storage.setItem(SEEN_KEY, new Date(now).toISOString());
    return true;
  } catch {
    return false;
  }
}

/** Allows one page_view per path within a short in-memory window. */
export function createPageViewDeduper(windowMs = 2_000) {
  const lastTrackedAt = new Map<string, number>();

  return (path: string, now = Date.now()): boolean => {
    const previous = lastTrackedAt.get(path);
    if (previous !== undefined && now >= previous && now - previous < windowMs) {
      return false;
    }
    lastTrackedAt.set(path, now);
    return true;
  };
}
