/**
 * Folder layer for dynamic links.
 * A missing / unknown folderId means "no folder" — so deleting a folder
 * leaves its links outside any folder instead of orphaning them.
 */
export interface QRFolder {
  id: string;
  name: string;
  createdAt: string;
}

const KEY = "inoqr-folders";

export function loadFolders(): QRFolder[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QRFolder[]) : [];
  } catch {
    return [];
  }
}

export function saveFolders(folders: QRFolder[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(folders));
  } catch {
    /* storage full or unavailable — folders just won't persist */
  }
}

export function createFolder(name: string, folders: QRFolder[]): QRFolder[] {
  const clean = name.trim().slice(0, 40);
  if (!clean) return folders;
  if (folders.some((f) => f.name.toLowerCase() === clean.toLowerCase())) return folders;
  const next = [
    ...folders,
    { id: `folder-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: clean, createdAt: new Date().toISOString() },
  ];
  saveFolders(next);
  return next;
}

export function renameFolder(id: string, name: string, folders: QRFolder[]): QRFolder[] {
  const clean = name.trim().slice(0, 40);
  if (!clean) return folders;
  if (folders.some((f) => f.id !== id && f.name.toLowerCase() === clean.toLowerCase())) return folders;
  const next = folders.map((f) => (f.id === id ? { ...f, name: clean } : f));
  saveFolders(next);
  return next;
}

export function deleteFolder(id: string, folders: QRFolder[]): QRFolder[] {
  const next = folders.filter((f) => f.id !== id);
  saveFolders(next);
  return next;
}

/** Unknown ids (e.g. a folder that was deleted) resolve back to Root. */
export function effectiveFolderId(folders: QRFolder[], id: string | null | undefined): string | null {
  return id && folders.some((f) => f.id === id) ? id : null;
}

export function folderName(folders: QRFolder[], id: string | null | undefined): string {
  const resolved = effectiveFolderId(folders, id);
  return resolved ? (folders.find((f) => f.id === resolved)?.name ?? "Root") : "Root";
}
