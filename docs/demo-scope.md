# Scope (backend connected)

The frontend is wired to the InoQR FastAPI backend. See
[`BACKEND_INTEGRATION.md`](BACKEND_INTEGRATION.md) for the exact endpoint and
field mapping.

| Area | Now |
| --- | --- |
| Sign-in | Real Google/GitHub OAuth redirects via `/api/v1/auth/login/*/`, bootstrapped with `GET /me/`, HttpOnly session cookie |
| Dynamic links | `GET/POST/PATCH/DELETE /api/v1/qrs` via `services/dynamic-store.ts` |
| Folders | `GET/POST/PATCH/DELETE /api/v1/folders` via `services/folders.ts` |
| Analytics | `GET /api/v1/analytics/{qr_id}/` shown in the dashboard's per-QR dialog |
| Short links | `GET /r/{slug}/` on the backend records the scan and redirects |
| Static history | Still browser-local — the backend has no static-QR or design-persistence API |

The QR record now mirrors the backend exactly: the `slug` is the display
name, and there is no title, pause flag or bulk selection. The only
client-side addition is the QR design snapshot (rendering config) in
`localStorage` under `inoqr-qr-meta`. See `BACKEND_INTEGRATION.md`.
