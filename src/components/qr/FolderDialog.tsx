import { FolderPlus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

export type FolderDialogMode = "create" | "rename" | "delete";

/** In-app themed dialog for folder create / rename / delete. */
export function FolderDialog({
  mode,
  initialName = "",
  onSubmit,
  onCancel,
}: {
  mode: FolderDialogMode;
  initialName?: string;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const destructive = mode === "delete";
  const title = mode === "create" ? "New folder" : mode === "rename" ? "Rename folder" : "Delete folder";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={onCancel}
    >
      <div
        className="w-full max-w-[420px] rounded-xl border border-hairline bg-canvas p-6 shadow-card"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="folder-dialog-title"
      >
        <div className="flex items-start justify-between gap-3">
          <span
            className={`grid h-11 w-11 place-items-center rounded-full ${
              destructive ? "bg-red-500/15 text-red-600 dark:text-red-400" : "bg-accent/10 text-accent"
            }`}
          >
            {destructive ? <Trash2 size={19} /> : <FolderPlus size={20} />}
          </span>
          <button
            onClick={onCancel}
            aria-label="Close dialog"
            className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-canvas-soft hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="folder-dialog-title" className="mt-4 font-display text-[26px] font-normal leading-tight text-ink">
          {title}
        </h2>
        {destructive ? (
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            <span className="font-semibold text-ink">{initialName}</span> and every QR inside it will be
            deleted permanently, along with their scan history. This cannot be undone.
          </p>
        ) : (
          <div className="mt-5">
            <label className="field-label" htmlFor="folder-name">Folder name</label>
            <Input
              id="folder-name"
              autoFocus
              maxLength={100}
              placeholder="e.g. Menus"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && name.trim()) onSubmit(name.trim());
              }}
            />
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button
            variant={destructive ? "accent" : "primary"}
            disabled={!destructive && !name.trim()}
            onClick={() => onSubmit(destructive ? initialName : name.trim())}
            className={destructive ? "bg-red-600 text-white hover:bg-red-700" : ""}
          >
            {mode === "create" ? "Create folder" : destructive ? "Delete folder" : "Save name"}
          </Button>
        </div>
      </div>
    </div>
  );
}
