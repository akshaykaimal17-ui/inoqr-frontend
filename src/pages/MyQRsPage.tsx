import {
  Check,
  ChevronLeft,
  ChevronRight,
  Folder,
  FolderPlus,
  Globe,
  LayoutGrid,
  Link2,
  List,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState, type MouseEvent } from "react";
import { MotionReveal } from "../components/motion/MotionReveal";
import { ConfirmDeleteDialog } from "../components/qr/ConfirmDeleteDialog";
import { QRCustomizeDialog } from "../components/qr/QRCustomizeDialog";
import { StyledQRCode, type QRMotif } from "../components/qr/StyledQRCode";
import { ContextMenu, type ContextMenuItem } from "../components/ui/ContextMenu";
import { Input } from "../components/ui/Input";
import { Pill } from "../components/ui/Primitives";
import { resolveEyeArt } from "../lib/qr-art";
import { glyphOnWhiteTile } from "../lib/qr-color";
import { copyText } from "../lib/qr-export";
import { builtinLogoDataUrl } from "../lib/qr-logos";
import { motifInner } from "../lib/qr-motifs";
import { buildStyledQR } from "../lib/qr-style";
import { useAuth } from "../services/auth";
import { loadLinks, saveLinks, shortUrl } from "../services/dynamic-store";
import {
  createFolder,
  deleteFolder,
  loadFolders,
  renameFolder,
  type QRFolder,
} from "../services/folders";
import type { DynamicLink, QRCustomization } from "../types";
import { DEFAULT_QR_CUSTOMIZATION } from "../types";

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function fmtEdited(iso: string, createdAt: string): string {
  return iso === createdAt ? "–" : fmtDate(iso);
}

function qrType(link: DynamicLink): string {
  return /^https?:\/\//i.test(link.destination) ? "Website" : "Text";
}

/** Small live QR thumbnail rendered from the link's saved design. */
function LinkThumb({ link }: { link: DynamicLink }) {
  const custom: QRCustomization = link.custom ?? DEFAULT_QR_CUSTOMIZATION;
  const logoImage =
    custom.logoType === "builtin" && custom.builtinLogo
      ? builtinLogoDataUrl(custom.builtinLogo, glyphOnWhiteTile(custom.foregroundColor))
      : custom.logoType === "upload"
        ? custom.uploadedLogo
        : null;
  const motif: QRMotif | null = (() => {
    const inner = motifInner(custom.moduleMotif);
    return inner ? { inner, color: custom.foregroundColor, gradient: custom.fgGradient } : null;
  })();
  const options = useMemo(
    () => buildStyledQR(link.destination, custom, logoImage, 88).options,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [link.id],
  );
  return (
    <StyledQRCode
      value={link.destination}
      options={options}
      motif={motif}
      eyes={resolveEyeArt(custom)}
    />
  );
}

type Row = {
  id: string;
  kind: "folder" | "link";
  title: string;
  createdAt: string;
  editedAt: string;
  scans: number;
  count?: number;
  folder?: QRFolder;
  link?: DynamicLink;
};

type Menu = { x: number; y: number; kind: "folder" | "link"; id: string };
type View = "list" | "grid";

export function MyQRsPage() {
  const { user } = useAuth();
  const [links, setLinks] = useState<DynamicLink[]>(() => loadLinks());
  const [folders, setFolders] = useState<QRFolder[]>(() => loadFolders());
  const [scope, setScope] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [onlyVisits, setOnlyVisits] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [view, setView] = useState<View>("list");
  const [selected, setSelected] = useState<string[]>([]);
  const [renamingQR, setRenamingQR] = useState<string | null>(null);
  const [qrDraft, setQrDraft] = useState("");
  const [menu, setMenu] = useState<Menu | null>(null);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allRows = useMemo<Row[]>(() => {
    const q = search.trim().toLowerCase();
    const folderRows: Row[] = scope
      ? []
      : folders.map((f) => {
          const items = links.filter((l) => l.folderId === f.id);
          return {
            id: f.id,
            kind: "folder" as const,
            title: f.name,
            createdAt: f.createdAt,
            editedAt: f.createdAt,
            scans: items.reduce((sum, l) => sum + l.scans, 0),
            count: items.length,
            folder: f,
          };
        });
    const linkRows: Row[] = links
      .filter((l) => !scope || l.folderId === scope)
      .map((l) => ({
        id: l.id,
        kind: "link" as const,
        title: l.title,
        createdAt: l.createdAt,
        editedAt: l.updatedAt,
        scans: l.scans,
        link: l,
      }));
    return [...folderRows, ...linkRows].filter((row) => {
      const text =
        row.kind === "folder"
          ? row.title
          : `${row.title} ${row.link?.slug ?? ""} ${row.link?.destination ?? ""}`;
      return (!q || text.toLowerCase().includes(q)) && (!onlyVisits || row.scans > 0);
    });
  }, [folders, links, scope, search, onlyVisits]);

  const pageCount = Math.max(1, Math.ceil(allRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rows = allRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const editingLink = links.find((l) => l.id === editingLinkId);
  const pendingDeleteLink = links.find((l) => l.id === pendingDeleteId);
  const activeFolder = folders.find((f) => f.id === scope);

  const persist = (next: DynamicLink[]) => {
    setLinks(next);
    saveLinks(next);
  };

  const confirmDeleteLink = () => {
    if (pendingDeleteId) persist(links.filter((l) => l.id !== pendingDeleteId));
    setPendingDeleteId(null);
  };

  const moveLink = (id: string, folderId: string | null) => {
    persist(links.map((l) => (l.id === id ? { ...l, folderId } : l)));
  };

  const saveCustomization = (id: string, custom: QRCustomization, destination: string) => {
    persist(
      links.map((l) =>
        l.id === id ? { ...l, custom, destination, updatedAt: new Date().toISOString() } : l,
      ),
    );
    setEditingLinkId(null);
  };

  const commitQRename = (id: string) => {
    const name = qrDraft.trim();
    if (name) persist(links.map((l) => (l.id === id ? { ...l, title: name } : l)));
    setRenamingQR(null);
  };

  const addFolder = () => {
    const name = window.prompt("Folder name");
    if (!name?.trim()) return;
    setFolders(createFolder(name, folders));
  };

  const renameFolderName = (id: string) => {
    const folder = folders.find((f) => f.id === id);
    if (!folder) return;
    const name = window.prompt("Rename folder", folder.name)?.trim();
    if (name) setFolders(renameFolder(id, name, folders));
  };

  const removeFolder = (id: string) => {
    const folder = folders.find((f) => f.id === id);
    if (!folder || !window.confirm(`Delete "${folder.name}"? Its links will stay in your QRs.`)) return;
    setFolders(deleteFolder(id, folders));
    persist(links.map((l) => (l.folderId === id ? { ...l, folderId: null } : l)));
    if (scope === id) setScope(null);
  };

  const openMenu = (event: MouseEvent, kind: Menu["kind"], id: string) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu({ x: event.clientX, y: event.clientY, kind, id });
  };

  const copyLink = async (id: string) => {
    const link = links.find((l) => l.id === id);
    if (!link) return;
    if (await copyText(shortUrl(link.slug))) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const menuItems: ContextMenuItem[] = [];
  if (menu?.kind === "folder") {
    menuItems.push(
      {
        label: "Rename folder",
        icon: <Pencil size={14} />,
        onClick: () => renameFolderName(menu.id),
      },
      {
        label: "Delete folder",
        icon: <Trash2 size={14} />,
        danger: true,
        onClick: () => removeFolder(menu.id),
      },
    );
  } else if (menu?.kind === "link") {
    const target = links.find((l) => l.id === menu.id);
    if (target) {
      menuItems.push(
        {
          label: "Rename link",
          icon: <Pencil size={14} />,
          onClick: () => {
            setRenamingQR(menu.id);
            setQrDraft(target.title);
          },
        },
        {
          label: "Move to folder",
          icon: <Folder size={14} />,
          children: folders.length
            ? folders.map((f) => ({ label: f.name, onClick: () => moveLink(menu.id, f.id) }))
            : [{ label: "No folders yet", onClick: () => {} }],
        },
        {
          label: "Delete",
          icon: <Trash2 size={14} />,
          danger: true,
          onClick: () => setPendingDeleteId(menu.id),
        },
      );
    }
  }

  const toggleSelected = (id: string) =>
    setSelected((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  const openRow = (row: Row) => {
    if (row.kind === "folder") {
      setScope(row.id);
      setPage(1);
    } else if (row.link) {
      setEditingLinkId(row.link.id);
    }
  };

  if (!user) {
    return (
      <div className="shell grid place-items-center py-14 md:py-20">
        <MotionReveal className="w-full max-w-[440px]">
          <div className="card p-7 text-center md:p-9">
            <Pill tone="accent">Members only</Pill>
            <h1 className="mt-4 font-display text-[30px] font-normal leading-[1.0] tracking-tight text-ink">
              Your QRs live here
            </h1>
            <p className="mx-auto mt-2 max-w-[360px] text-[14px] leading-relaxed text-muted">
              Sign in to see the dynamic links you've created.
            </p>
          </div>
        </MotionReveal>
      </div>
    );
  }

  return (
    <div className="shell py-10 md:py-14">
      <MotionReveal>
        <p className="mono-label text-[11px] font-medium text-faint">Dashboard</p>
        <h1 className="mt-3 font-display text-[36px] font-normal leading-[1.0] tracking-tight text-ink md:text-[46px]">
          My QRs
        </h1>
        <p className="mt-3 max-w-[560px] text-[15px] leading-relaxed text-muted">
          Search, manage and edit all your dynamic QR codes in one place.
        </p>
      </MotionReveal>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <Input
            aria-label="Search QRs"
            placeholder="Search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-10 w-56 pl-9"
          />
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={onlyVisits}
          onClick={() => {
            setOnlyVisits((v) => !v);
            setPage(1);
          }}
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink"
        >
          <span
            className={`relative h-5 w-9 rounded-full transition-colors ${onlyVisits ? "bg-accent" : "bg-hairline"}`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                onlyVisits ? "left-[18px]" : "left-0.5"
              }`}
            />
          </span>
          Visits
        </button>

        <button
          onClick={addFolder}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline px-3 text-[13px] font-semibold text-ink transition-colors hover:border-faint"
        >
          <FolderPlus size={15} /> New folder
        </button>

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <span className="text-[12px] font-medium text-muted">
            {currentPage} of {pageCount}
          </span>
          <button
            aria-label="Previous page"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="grid h-7 w-7 place-items-center rounded text-muted hover:text-ink disabled:opacity-30"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            aria-label="Next page"
            disabled={currentPage >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            className="grid h-7 w-7 place-items-center rounded text-muted hover:text-ink disabled:opacity-30"
          >
            <ChevronRight size={16} />
          </button>
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-9 rounded-md border border-hairline bg-canvas px-2 text-[13px] font-medium text-ink"
          >
            {[5, 10, 25].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <div className="flex items-center gap-1 rounded-md border border-hairline p-1">
            <button
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={`grid h-7 w-7 place-items-center rounded ${view === "list" ? "bg-accent text-white" : "text-muted hover:text-ink"}`}
            >
              <List size={15} />
            </button>
            <button
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={`grid h-7 w-7 place-items-center rounded ${view === "grid" ? "bg-accent text-white" : "text-muted hover:text-ink"}`}
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      {scope && activeFolder && (
        <div className="mt-5 flex items-center gap-2 text-[13px]">
          <button onClick={() => setScope(null)} className="font-semibold text-accent hover:underline">
            ← All QRs
          </button>
          <span className="text-faint">/</span>
          <span className="font-semibold text-ink">{activeFolder.name}</span>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="card mt-5 p-10 text-center">
          <Link2 size={28} className="mx-auto text-faint" />
          <p className="mt-3 text-[15px] font-bold text-ink">Nothing here yet</p>
          <p className="mx-auto mt-1 max-w-[340px] text-[13px] text-muted">
            Try a different search, or create a QR or folder.
          </p>
        </div>
      ) : view === "list" ? (
        <div className="card mt-5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-left">
              <thead className="bg-canvas-soft text-[12px] font-semibold text-muted">
                <tr>
                  <th className="w-11 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      checked={rows.length > 0 && rows.every((r) => selected.includes(r.id))}
                      onChange={(e) =>
                        setSelected((v) =>
                          e.target.checked
                            ? Array.from(new Set([...v, ...rows.map((r) => r.id)]))
                            : v.filter((id) => !rows.some((r) => r.id === id)),
                        )
                      }
                      className="h-4 w-4 accent-[rgb(var(--accent))]"
                    />
                  </th>
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">QR Type</th>
                  <th className="px-3 py-3">Created</th>
                  <th className="px-3 py-3">Edited</th>
                  <th className="px-3 py-3">State</th>
                  <th className="px-3 py-3">Scans</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => openRow(row)}
                    className="cursor-pointer border-t border-hairline text-[13px] transition-colors hover:bg-canvas-soft/60"
                  >
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${row.title}`}
                        checked={selected.includes(row.id)}
                        onChange={() => toggleSelected(row.id)}
                        className="h-4 w-4 accent-[rgb(var(--accent))]"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        {row.kind === "folder" ? (
                          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-hairline bg-accent/10 text-accent">
                            <Folder size={20} />
                          </span>
                        ) : (
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-hairline bg-white">
                            <div
                              className="absolute left-1/2 top-1/2"
                              style={{ transform: "translate(-50%, -50%) scale(0.5)" }}
                            >
                              {row.link && <LinkThumb link={row.link} />}
                            </div>
                          </div>
                        )}
                        <div className="min-w-0">
                          {row.kind === "link" && renamingQR === row.id ? (
                            <Input
                              aria-label="Rename link"
                              autoFocus
                              maxLength={60}
                              value={qrDraft}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => setQrDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitQRename(row.id);
                                if (e.key === "Escape") setRenamingQR(null);
                              }}
                              onBlur={() => commitQRename(row.id)}
                              className="h-8 w-44"
                            />
                          ) : (
                            <p className="truncate font-bold text-ink">{row.title}</p>
                          )}
                          {row.kind === "link" && row.link && (
                            <div className="mt-1 flex items-center gap-1.5">
                              <button
                                aria-label={`Move ${row.title} to a folder`}
                                title="Move to folder"
                                onClick={(e) => openMenu(e, "link", row.id)}
                                className="grid h-5 w-5 place-items-center text-faint transition-colors hover:text-accent"
                              >
                                <Folder size={13} />
                              </button>
                              <button
                                aria-label={`Copy short link for ${row.title}`}
                                title="Copy short link"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void copyLink(row.id);
                                }}
                                className="grid h-5 w-5 place-items-center text-faint transition-colors hover:text-accent"
                              >
                                {copiedId === row.id ? <Check size={13} /> : <Link2 size={13} />}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {row.kind === "folder" ? (
                        <Pill><Folder size={12} /> Folder</Pill>
                      ) : (
                        <Pill tone="accent">
                          <Globe size={12} /> {row.link ? qrType(row.link) : "QR"}
                        </Pill>
                      )}
                    </td>
                    <td className="px-3 py-3 text-muted">{fmtDate(row.createdAt)}</td>
                    <td className="px-3 py-3 text-muted">{fmtEdited(row.editedAt, row.createdAt)}</td>
                    <td className="px-3 py-3">
                      {row.kind === "folder" ? (
                        <span className="text-muted">
                          {row.count ?? 0} {(row.count ?? 0) === 1 ? "link" : "links"}
                        </span>
                      ) : (
                        <Pill tone={row.link?.active ? "ok" : "neutral"}>
                          {row.link?.active ? "Active" : "Deactivated"}
                        </Pill>
                      )}
                    </td>
                    <td className="px-3 py-3 font-medium text-ink">{row.scans}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          aria-label={`Open ${row.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            openRow(row);
                          }}
                          className="grid h-8 w-8 place-items-center rounded-full border border-hairline text-accent hover:bg-accent/10"
                        >
                          <ChevronRight size={15} />
                        </button>
                        <button
                          aria-label={`More options for ${row.title}`}
                          onClick={(e) => openMenu(e, row.kind, row.id)}
                          className="grid h-8 w-8 place-items-center rounded-full text-faint hover:bg-canvas-soft hover:text-ink"
                        >
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <div key={row.id} className="card flex flex-col p-5">
              {row.kind === "folder" ? (
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-lg bg-accent/10 text-accent">
                  <Folder size={30} />
                </div>
              ) : (
                <div className="mx-auto rounded-md bg-white p-3">
                  {row.link && <LinkThumb link={row.link} />}
                </div>
              )}
              <p className="mt-4 truncate text-[15px] font-bold text-ink">{row.title}</p>
              <p className="text-[12px] text-muted">
                {row.kind === "folder"
                  ? `${row.count ?? 0} ${(row.count ?? 0) === 1 ? "link" : "links"}`
                  : row.link
                    ? shortUrl(row.link.slug)
                    : ""}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {row.kind === "folder" ? (
                  <Pill><Folder size={12} /> Folder</Pill>
                ) : (
                  <Pill tone={row.link?.active ? "ok" : "neutral"}>
                    {row.link?.active ? "Active" : "Deactivated"}
                  </Pill>
                )}
                <span className="text-[12px] text-faint">{row.scans} scans</span>
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-hairline pt-3">
                <button
                  onClick={() => openRow(row)}
                  className="text-[13px] font-semibold text-accent hover:underline"
                >
                  {row.kind === "folder" ? "Open folder" : "Customize"}
                </button>
                <button
                  onClick={(e) => openMenu(e, row.kind, row.id)}
                  aria-label={`More options for ${row.title}`}
                  className="grid h-7 w-7 place-items-center text-faint hover:text-ink"
                >
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingDeleteLink && (
        <ConfirmDeleteDialog
          link={pendingDeleteLink}
          onCancel={() => setPendingDeleteId(null)}
          onConfirm={confirmDeleteLink}
        />
      )}

      {editingLink && (
        <QRCustomizeDialog
          link={editingLink}
          onClose={() => setEditingLinkId(null)}
          onSave={(custom, destination) => saveCustomization(editingLink.id, custom, destination)}
        />
      )}

      {menu && menuItems.length > 0 && (
        <ContextMenu x={menu.x} y={menu.y} items={menuItems} onClose={() => setMenu(null)} />
      )}
    </div>
  );
}
