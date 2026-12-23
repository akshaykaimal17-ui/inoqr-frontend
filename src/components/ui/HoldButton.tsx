import { useCallback, useEffect, useRef, useState } from "react";

const HOLD_MS = 1300;
const RING = 2 * Math.PI * 9;

/** Press-and-hold confirm button with a progress ring (pointer + keyboard). */
export function HoldButton({
  label,
  onConfirm,
  className = "",
}: {
  label: string;
  onConfirm: () => void;
  className?: string;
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

  useEffect(() => () => stop(), [stop]);

  return (
    <button
      type="button"
      aria-label={label}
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
      className={`relative flex h-12 w-full items-center gap-3 overflow-hidden rounded-md border border-red-500/40 bg-canvas-soft px-4 text-left transition-transform duration-fast active:scale-[0.99] ${className}`}
    >
      <span aria-hidden className="absolute inset-y-0 left-0 bg-red-500/20" style={{ width: `${progress}%` }} />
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
      <span className="relative text-[13px] font-semibold text-red-600 dark:text-red-400">{label}</span>
    </button>
  );
}
