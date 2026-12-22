import { AlertTriangle, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { shortUrl } from "../../services/dynamic-store";
import type { DynamicLink } from "../../types";
import { Button } from "../ui/Button";

const HOLD_MS = 1300;
const RING = 2 * Math.PI * 9;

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
  const [progress, setProgress] = useState(0);
  const holding = useRef(false);
  const started = useRef(0);
  const raf = useRef<number | null>(null);
  const done = useRef(false);

  const stop = useCallback(() => {
    holding.current = false;
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (!done.current) setProgress(0);
  }, []);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    holding.current = false;
    setProgress(100);
    onConfirm();
  }, [onConfirm]);

  const tick = useCallback(function tick() {
    if (!holding.current) return;
    const p = Math.min(100, ((performance.now() - started.current) / HOLD_MS) * 100);
    setProgress(p);
    if (p >= 100) {
      finish();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  }, [finish]);

  const start = useCallback(() => {
    if (done.current || holding.current) return;
    holding.current = true;
    started.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stop();
    };
  }, [onCancel, stop]);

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

        <button
          type="button"
          aria-label="Hold to delete QR"
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              start();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") stop();
          }}
          onBlur={stop}
          className="relative mt-5 flex h-12 w-full items-center gap-3 overflow-hidden rounded-md border border-red-500/40 bg-canvas-soft px-4 text-left transition-transform duration-fast active:scale-[0.99]"
        >
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 bg-red-500/20"
            style={{ width: `${progress}%` }}
          />
          <svg aria-hidden width="22" height="22" viewBox="0 0 22 22" className="relative -rotate-90 shrink-0">
            <circle cx="11" cy="11" r="9" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-500/25" />
            <circle
              cx="11"
              cy="11"
              r="9"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - progress / 100)}
              className="text-red-600 dark:text-red-400"
            />
          </svg>
          <span className="relative text-[13px] font-semibold text-red-600 dark:text-red-400">
            Hold to delete QR
          </span>
        </button>
        <p className="mt-2 text-[12px] text-muted">Press and hold for a second to confirm.</p>

        <div className="mt-5 flex justify-end">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
