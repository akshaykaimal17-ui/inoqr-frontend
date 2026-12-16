import { apiFetch } from "./api";

/**
 * Folder layer backed by the backend (`docs/FOLDERS.md`).
 * Deleting a folder unassigns its QR codes (the backend keeps the codes).
 */

export interface QRFolder {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface FolderApi {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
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
  };
}

export async function listFolders(): Promise<QRFolder[]> {
  const data = await apiFetch<Paged<FolderApi>>(
    "/api/v1/folders/?page=1&page_size=100",
  );
  return data.items.map(hydrate);
}

export async function createFolder(name: string): Promise<QRFolder> {
  const clean = name.trim().slice(0, 40);
  if (!clean) throw new Error("Folder name cannot be empty");
  return hydrate(
    await apiFetch<FolderApi>("/api/v1/folders/", {
      method: "POST",
      body: JSON.stringify({ name: clean }),
    }),
  );
}

export async function renameFolder(id: string, name: string): Promise<QRFolder> {
  const clean = name.trim().slice(0, 40);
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
