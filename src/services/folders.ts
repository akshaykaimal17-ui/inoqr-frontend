import { apiFetch } from "./api";

/**
 * Folder layer backed by the backend (`docs/FOLDERS.md`).
 * Deleting a folder now cascades: its QR codes and their scan history are
 * deleted too. Root QRs are unaffected.
 */

export interface QRFolder {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  qrCount: number;
  totalScans: number;
}

interface FolderApi {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  qr_count: number | null;
  total_scans: number | null;
}

interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

function hydrate(folder: FolderApi): QRFolder {
  return {
    id: folder.id,
    name: folder.name,
    createdAt: folder.created_at,
    updatedAt: folder.updated_at,
    qrCount: folder.qr_count ?? 0,
    totalScans: folder.total_scans ?? 0,
  };
}

export async function listFolders(): Promise<QRFolder[]> {
  const data = await apiFetch<Paged<FolderApi>>(
    "/api/v1/folders/?page=1&page_size=100",
  );
  return data.items.map(hydrate);
}

export async function createFolder(name: string): Promise<QRFolder> {
  const clean = name.trim().slice(0, 100);
  if (!clean) throw new Error("Folder name cannot be empty");
  return hydrate(
    await apiFetch<FolderApi>("/api/v1/folders/", {
      method: "POST",
      body: JSON.stringify({ name: clean }),
    }),
  );
}

export async function renameFolder(id: string, name: string): Promise<QRFolder> {
  const clean = name.trim().slice(0, 100);
  if (!clean) throw new Error("Folder name cannot be empty");
  return hydrate(
    await apiFetch<FolderApi>(`/api/v1/folders/${id}/`, {
      method: "PATCH",
      body: JSON.stringify({ name: clean }),
    }),
  );
}

export async function deleteFolder(id: string): Promise<void> {
  await apiFetch<void>(`/api/v1/folders/${id}/`, { method: "DELETE" });
}

/** Unknown ids (e.g. a folder deleted elsewhere) resolve back to Root. */
export function effectiveFolderId(
  folders: QRFolder[],
  id: string | null | undefined,
): string | null {
  return id && folders.some((f) => f.id === id) ? id : null;
}

export function folderName(folders: QRFolder[], id: string | null | undefined): string {
  const resolved = effectiveFolderId(folders, id);
  return resolved ? (folders.find((f) => f.id === resolved)?.name ?? "Root") : "Root";
}
