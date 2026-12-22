import { apiFetch, API_BASE_URL } from "./api";
import type {
  DynamicLink,
  PaginatedResult,
  QrListQuery,
  QRCustomization,
} from "../types";

/**
 * Dynamic QR layer backed by the backend (`docs/QR_CODES.md`).
 *
 * The backend stores `name`, `destination`, `folder_id` and a generated
 * `slug`. The only client-side addition is the QR design snapshot (rendering
 * config), kept in localStorage by QR id.
 */

interface QrApi {
  id: string;
  name: string;
  folder_id: string | null;
  slug: string;
  destination: string;
  resolver_url: string | null;
  total_scans: number | null;
  created_at: string;
  updated_at: string;
}

interface QrPageApi {
  items: QrApi[];
  total: number;
  page: number;
  page_size: number;
}

export interface QrMeta {
  custom?: QRCustomization;
}

export interface CreateQrInput {
  name: string;
  destination: string;
  folderId?: string | null;
}

export interface BulkResult {
  deleted_count?: number;
  moved_count?: number;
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
    name: qr.name,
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
  const base = (raw ? String(raw) : `${API_BASE_URL}/r`).replace(/\/+$/, "");
  return `${base}/${slug}/`;
}

function listQuery(query: QrListQuery): string {
  const params = new URLSearchParams({
    page: String(query.page ?? 1),
    page_size: String(Math.min(100, query.pageSize ?? 100)),
  });
  if (query.folderId) params.set("folder_id", query.folderId);
  // `folder_id` and `root_only` are mutually exclusive on the backend (422).
  if (query.rootOnly && !query.folderId) params.set("root_only", "true");
  const search = query.search?.trim().slice(0, 100);
  if (search) params.set("search", search);
  return params.toString();
}

export async function listLinks(
  query: QrListQuery = {},
): Promise<PaginatedResult<DynamicLink>> {
  const data = await apiFetch<QrPageApi>(`/api/v1/qrs/?${listQuery(query)}`);
  return {
    items: data.items.map(hydrate),
    total: data.total,
    page: data.page,
    pageSize: data.page_size,
  };
}

export async function createQr(input: CreateQrInput): Promise<DynamicLink> {
  const name = input.name.trim().slice(0, 100);
  if (!name) throw new Error("Name is required");
  const created = await apiFetch<QrApi>("/api/v1/qrs/", {
    method: "POST",
    body: JSON.stringify({
      name,
      destination: input.destination.trim(),
      folder_id: input.folderId ?? null,
    }),
  });
  return hydrate(created);
}

export async function renameQr(id: string, name: string): Promise<DynamicLink> {
  const clean = name.trim().slice(0, 100);
  if (!clean) throw new Error("Name is required");
  const updated = await apiFetch<QrApi>(`/api/v1/qrs/${id}/`, {
    method: "PATCH",
    body: JSON.stringify({ name: clean }),
  });
  return hydrate(updated);
}

/** `folder_id` is no longer accepted here — use `moveQr` for moves. */
export async function updateQr(
  id: string,
  patch: { name?: string; destination?: string },
): Promise<DynamicLink> {
  const body: Record<string, string> = {};
  if (patch.name !== undefined) body.name = patch.name.trim().slice(0, 100);
  if (patch.destination !== undefined) body.destination = patch.destination.trim();
  const updated = await apiFetch<QrApi>(`/api/v1/qrs/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return hydrate(updated);
}

/** Dedicated move endpoint (PATCH no longer accepts `folder_id`). */
export async function moveQr(id: string, folderId: string | null): Promise<DynamicLink> {
  const moved = await apiFetch<QrApi>(`/api/v1/qrs/move/${id}/`, {
    method: "PATCH",
    body: JSON.stringify({ folder_id: folderId }),
  });
  return hydrate(moved);
}

export async function bulkDeleteQr(items: string[]): Promise<number> {
  const result = await apiFetch<BulkResult>("/api/v1/qrs/bulk-delete/", {
    method: "POST",
    body: JSON.stringify({ items: items.slice(0, 100) }),
  });
  return result.deleted_count ?? items.length;
}

export async function bulkMoveQr(items: string[], folderId: string | null): Promise<number> {
  const result = await apiFetch<BulkResult>("/api/v1/qrs/bulk-move/", {
    method: "PATCH",
    body: JSON.stringify({ items: items.slice(0, 100), folder_id: folderId }),
  });
  return result.moved_count ?? items.length;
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
