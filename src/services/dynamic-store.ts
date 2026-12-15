import type { DynamicLink } from "../types";

const KEY = "inoqr-dynamic-links";

/** Old seeded demo entries from before folders were added. */
const LEGACY_DEMO_IDS = new Set(["demo-1", "demo-2"]);

export function loadLinks(): DynamicLink[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, "[]");
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(KEY, "[]");
      return [];
    }
    const stored = parsed as DynamicLink[];
    const links = stored.filter((l) => !LEGACY_DEMO_IDS.has(l?.id));
    if (links.length !== stored.length) saveLinks(links);
    return links;
  } catch {
    return [];
  }
}

export function saveLinks(links: DynamicLink[]): void {
  localStorage.setItem(KEY, JSON.stringify(links));
}

/**
 * Canonical short-link form for a dynamic QR. A hosted backend will later
 * serve /r/:slug and redirect to the stored destination. Until then, QR
 * exports encode the destination directly and ShortLinkRedirect resolves the
 * short link from this browser's local link store.
 */
export function shortUrl(slug: string): string {
  return `https://inoqr.app/r/${slug}`;
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || `link-${Date.now().toString(36)}`
  );
}
