import { BarChart3, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../../services/api";
import { getQrAnalytics, type QrAnalytics } from "../../services/analytics";
import { shortUrl } from "../../services/dynamic-store";
import type { DynamicLink } from "../../types";
import { Button } from "../ui/Button";

const WINDOWS = [7, 30, 90] as const;

/** Privacy-preserving scan analytics from `GET /api/v1/analytics/{qr_id}/`. */
export function AnalyticsDialog({
  link,
  onClose,
}: {
  link: DynamicLink;
  onClose: () => void;
}) {
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<QrAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await getQrAnalytics(link.id, days));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [link.id, days]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const max = Math.max(1, ...(data?.daily_scans.map((d) => d.count) ?? [1]));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="my-6 w-full max-w-[620px] rounded-xl border border-hairline bg-canvas p-6 shadow-card"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="analytics-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mono-label text-[11px] font-medium text-faint">Scan analytics</p>
            <h2 id="analytics-title" className="mt-1 font-display text-[26px] font-normal leading-tight text-ink">
              {link.name}
            </h2>
            <p className="mt-1 break-all text-[12px] text-muted">{shortUrl(link.slug)}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close analytics"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-faint transition-colors hover:bg-canvas-soft hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <BarChart3 size={15} className="text-accent" />
            {data ? `${data.total_scans} scans` : "Scans"}
            {data && <span className="font-normal text-muted">· last {data.period_days} days</span>}
          </div>
          <div className="flex items-center gap-1">
            <div className="flex overflow-hidden rounded-md border border-hairline">
              {WINDOWS.map((n) => (
                <button
                  key={n}
                  onClick={() => setDays(n)}
                  className={`px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    days === n ? "bg-accent text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  {n}d
                </button>
              ))}
            </div>
            <button
              onClick={() => void load()}
              aria-label="Refresh analytics"
              title="Refresh"
              className="grid h-8 w-8 place-items-center rounded-md border border-hairline text-muted hover:text-ink"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        <div className="mt-5 min-h-[190px]">
          {error ? (
            <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[13px] text-red-600 dark:text-red-400">
              {error}
            </p>
          ) : loading ? (
            <p className="py-16 text-center text-[13px] text-muted">Loading analytics…</p>
          ) : !data || data.daily_scans.length === 0 ? (
            <div className="grid place-items-center py-14 text-center">
              <BarChart3 size={28} className="text-faint" />
              <p className="mt-3 text-[14px] font-bold text-ink">No scans yet</p>
              <p className="mt-1 text-[13px] text-muted">Scan counts appear here as people open the short link.</p>
            </div>
          ) : (
            <div className="flex h-[190px] items-end gap-1.5 overflow-x-auto pt-4">
              {data.daily_scans.map((day) => (
                <div key={day.date} className="group flex h-full min-w-[10px] flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[10px] font-semibold text-ink opacity-0 transition-opacity group-hover:opacity-100">
                    {day.count}
                  </span>
                  <div className="flex h-[130px] w-full items-end">
                    <div
                      className="w-full rounded-t bg-accent/80 transition-all group-hover:bg-accent"
                      style={{ height: `${Math.max(4, (day.count / max) * 100)}%` }}
                      title={`${day.date}: ${day.count} scans`}
                    />
                  </div>
                  <span className="text-[9px] text-faint">{day.date.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-4 border-t border-hairline pt-3 text-[12px] leading-relaxed text-faint">
          Only anonymous scan timestamps are stored — no IPs or visitor identifiers.
        </p>

        <div className="mt-4 flex justify-end">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}
