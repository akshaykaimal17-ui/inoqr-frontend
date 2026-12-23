# Scope (backend connected)

The frontend is wired to the InoQR FastAPI backend. See
[`BACKEND_INTEGRATION.md`](BACKEND_INTEGRATION.md) for the exact endpoint and
field mapping.

| Area | Now |
| --- | --- |
| Sign-in | Real Google/GitHub OAuth redirects via `/api/v1/auth/login/*/`, bootstrapped with `GET /me/`, HttpOnly session cookie |
| Dynamic links | `GET/POST/PATCH/DELETE /api/v1/qrs`, `PATCH /qrs/move/{id}/`, `POST /qrs/bulk-delete/`, `PATCH /qrs/bulk-move/` via `services/dynamic-store.ts` |
| Folders | `GET/POST/PATCH/DELETE /api/v1/folders` via `services/folders.ts`; responses include `qr_count`/`total_scans`, delete cascades |
| Analytics | `GET /api/v1/analytics/{qr_id}/` shown in the dashboard's per-QR dialog |
| Short links | `GET /r/{slug}/` on the backend records the scan and redirects |
| QR designs | `design` JSON on `POST/PATCH /api/v1/qrs/` and `POST /api/v1/qrs/logo/` for uploaded center logos |
| Static history | Still browser-local — the backend has no static-QR API |

The QR record mirrors the backend: a required user-supplied `name` is the
display name, while the 8-character `slug` is secondary metadata. List
searching, paging and root/folder scoping are server-side; selection enables
bulk move/delete. There is still no pause flag. Dynamic QR designs are stored
on the backend; static QR history and design stay in the browser. See
`BACKEND_INTEGRATION.md`.

The resolver deduplicates repeat scans from the same client within 10 seconds,
so scan counts can be lower than the number of rapid repeat scans.
