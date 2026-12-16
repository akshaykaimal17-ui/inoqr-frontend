import { apiFetch } from "./api";
import type { DynamicLink, QRCustomization } from "../types";

/**
 * Dynamic QR layer backed by the backend (`docs/QR_CODES.md`).
 *
 * The backend stores exactly `destination`, `folder_id` and a generated
 * `slug` — the frontend model mirrors that. The only client-side addition is
 * the QR design snapshot (rendering config), kept in localStorage by QR id.
 */

interface QrApi {
  id: string;
  folder_id: string | null;
  slug: string;
  destination: string;
  resolver_url: string | null;
  total_scans: number | null;
  created_at: string;
  updated_at: string;
}

interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface QrMeta {
  custom?: QRCustomization;
}

const META_KEY = "inoqr-qr-meta";

function loadMeta(): Record<string, QrMeta> {
  try {
    const raw = localStorage.getItem(META_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, QrMeta>)
      : {};
  } catch {
    return {};
  }
}

export function getQrMeta(id: string): QrMeta {
  return loadMeta()[id] ?? {};
}

/** Merge presentation metadata for one QR code (does not touch backend data). */
export function setQrMeta(id: string, patch: QrMeta): void {
  const all = loadMeta();
  all[id] = { ...all[id], ...patch };
  try {
    localStorage.setItem(META_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable — metadata simply won't persist */
  }
}

function hydrate(qr: QrApi): DynamicLink {
  const meta = getQrMeta(qr.id);
  return {
    id: qr.id,
    slug: qr.slug,
    destination: qr.destination,
    resolverUrl: qr.resolver_url ?? shortUrl(qr.slug),
    scans: qr.total_scans ?? 0,
    createdAt: qr.created_at,
    updatedAt: qr.updated_at,
    folderId: qr.folder_id ?? null,
    custom: meta.custom,
  };
}

/**
 * Canonical short-link form encoded into a dynamic QR. The backend serves
 * `GET /r/{slug}/` and issues the 302 + records the scan. Override the origin
 * with `VITE_RESOLVER_BASE_URL` when using a public short-link host.
 */
export function shortUrl(slug: string): string {
  const raw = import.meta.env.VITE_RESOLVER_BASE_URL;
  const base = (raw ? String(raw) : `${apiBase()}/r`).replace(/\/+$/, "");
  return `${base}/${slug}/`;
}

function apiBase(): string {
  return (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000").replace(/\/+$/, "");
}

export async function listLinks(folderId?: string | null): Promise<DynamicLink[]> {
  const query = new URLSearchParams({ page: "1", page_size: "100" });
  if (folderId) query.set("folder_id", folderId);
  const data = await apiFetch<Paged<QrApi>>(`/api/v1/qrs/?${query.toString()}`);
  return data.items.map(hydrate);
}

export async function createQr(
  destination: string,
  folderId: string | null,
): Promise<DynamicLink> {
  const created = await apiFetch<QrApi>("/api/v1/qrs/", {
    method: "POST",
    body: JSON.stringify({ destination, folder_id: folderId }),
  });
  return hydrate(created);
}

export async function updateQr(
  id: string,
  patch: { destination?: string; folder_id?: string | null },
): Promise<DynamicLink> {
  const updated = await apiFetch<QrApi>(`/api/v1/qrs/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return hydrate(updated);
}

export async function deleteQr(id: string): Promise<void> {
  await apiFetch<void>(`/api/v1/qrs/${id}/`, { method: "DELETE" });
}

/** Kept for the pre-create preview placeholder (backend generates the real slug). */
export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 25) || `link-${Date.now().toString(36)}`
  );
}
