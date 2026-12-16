import { Check, ChevronDown, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { QRFolder } from "../../services/folders";

/**
 * Controlled folder picker. null value = no folder selected.
 * When `allowCreate` is set, "New folder" lives inside the dropdown —
 * type a name and it is created and selected in one step.
 */
export function FolderSelect({
  folders,
  value,
  onChange,
  id,
  ariaLabel = "Folder",
  className = "",
  allowCreate = false,
  onCreate,
}: {
  folders: QRFolder[];
  value: string | null | undefined;
  onChange: (id: string | null) => void;
  id?: string;
  ariaLabel?: string;
  className?: string;
  allowCreate?: boolean;
  /** Returns the id of the newly created folder, or null if it wasn't created. */
  onCreate?: (name: string) => string | null | Promise<string | null>;
}) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  const current = folders.find((f) => f.id === value)?.name ?? "No folder";

  const choose = (next: string | null) => {
    onChange(next);
    setOpen(false);
    setCreating(false);
  };

  const add = async () => {
    if (!onCreate) return;
    const createdId = await onCreate(name.trim());
    setName("");
    setCreating(false);
    if (createdId) choose(createdId);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setCreating(false);
        }}
        className="flex h-input w-full items-center justify-between gap-2 rounded-md border border-hairline bg-canvas px-3 text-left text-[14px] text-ink transition-colors hover:border-faint focus:border-accent focus:outline-none"
      >
        <span className="truncate">{current}</span>
        <ChevronDown size={15} className={`shrink-0 text-faint transition-transform duration-fast ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 rounded-md border border-hairline bg-canvas p-1 shadow-card"
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => choose(null)}
            className="flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2 text-left text-[13px] text-ink hover:bg-canvas-soft"
          >
            <span>No folder</span>
            {!value && <Check size={14} className="text-accent" />}
          </button>

          {folders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              role="option"
              aria-selected={value === folder.id}
              onClick={() => choose(folder.id)}
              className="flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2 text-left text-[13px] text-ink hover:bg-canvas-soft"
            >
              <span className="truncate">{folder.name}</span>
              {value === folder.id && <Check size={14} className="shrink-0 text-accent" />}
            </button>
          ))}

          {allowCreate && onCreate && (
            <div className="mt-1 border-t border-hairline pt-1">
              {creating ? (
                <div className="flex items-center gap-1 px-1 py-1">
                  <input
                    aria-label="New folder name"
                    autoFocus
                    maxLength={40}
                    placeholder="Folder name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void add();
                      }
                      if (e.key === "Escape") setCreating(false);
                    }}
                    className="h-9 min-w-0 flex-1 rounded-sm border border-hairline bg-canvas px-2 text-[13px] text-ink focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void add()}
                    disabled={!name.trim()}
                    className="h-9 shrink-0 rounded-sm bg-accent px-2.5 text-[12px] font-semibold text-white disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreating(true)}
                  className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-[13px] font-semibold text-accent hover:bg-accent/10"
                >
                  <Plus size={14} /> New folder
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
