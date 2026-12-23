import { AlertTriangle, X } from "lucide-react";
import { useEffect } from "react";
import { Button } from "../ui/Button";
import { HoldButton } from "../ui/HoldButton";

/** Guards permanent account deletion with a clear warning + hold-to-confirm. */
export function DeleteAccountDialog({
  onCancel,
  onConfirm,
}: {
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
        aria-labelledby="delete-account-title"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
            <AlertTriangle size={20} />
          </span>
          <button
            onClick={onCancel}
            aria-label="Cancel account deletion"
            className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-canvas-soft hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="delete-account-title" className="mt-4 font-display text-[26px] font-normal leading-tight text-ink">
          Delete your account?
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          <span className="font-semibold text-ink">All your data will be lost</span> — your folders, QR codes,
          short links and scan history will be permanently deleted. Printed codes will stop working.
          This cannot be undone.
        </p>

        <div className="mt-5">
          <HoldButton label="Hold to delete account" onConfirm={onConfirm} />
          <p className="mt-2 text-[12px] text-muted">Press and hold for a second to confirm.</p>
        </div>

        <div className="mt-5 flex justify-end">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
