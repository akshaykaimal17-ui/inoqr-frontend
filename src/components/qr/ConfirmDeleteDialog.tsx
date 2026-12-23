import { AlertTriangle, X } from "lucide-react";
import { useEffect } from "react";
import { shortUrl } from "../../services/dynamic-store";
import type { DynamicLink } from "../../types";
import { Button } from "../ui/Button";
import { HoldButton } from "../ui/HoldButton";

/** Guards destructive deletion of a dynamic link with a press-and-hold. */
export function ConfirmDeleteDialog({
  link,
  onCancel,
  onConfirm,
}: {
  link: DynamicLink;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={onCancel}
    >
      <div
        className="w-full max-w-[440px] rounded-xl border border-hairline bg-canvas p-6 shadow-card"
        onMouseDown={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-qr-title"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <AlertTriangle size={20} />
          </span>
          <button
            onClick={onCancel}
            aria-label="Cancel delete"
            className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-canvas-soft hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="delete-qr-title" className="mt-4 font-display text-[26px] font-normal leading-tight text-ink">
          Delete this QR?
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          <span className="font-semibold text-ink">{link.name}</span> ({shortUrl(link.slug)}) will be removed permanently.
          Printed codes pointing at it will stop working.
        </p>

        <div className="mt-5">
          <HoldButton label="Hold to delete QR" onConfirm={onConfirm} />
          <p className="mt-2 text-[12px] text-muted">Press and hold for a second to confirm.</p>
        </div>

        <div className="mt-5 flex justify-end">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
