import { apiFetch } from "./api";

/** Backend `docs/ANALYTICS.md` response shapes. */
export interface DailyScan {
  date: string;
  count: number;
}

export interface QrAnalytics {
  qr_id: string;
  total_scans: number;
  period_days: number;
  daily_scans: DailyScan[];
}

export function getQrAnalytics(qrId: string, days = 30): Promise<QrAnalytics> {
  return apiFetch<QrAnalytics>(
    `/api/v1/analytics/${qrId}/?days=${encodeURIComponent(String(days))}`,
  );
}
