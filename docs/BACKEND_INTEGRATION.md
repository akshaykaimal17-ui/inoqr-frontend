# Backend integration (InoQR frontend ↔ inoqr-backend)

Source of truth: `C:\Users\midhu\OneDrive\Desktop\Inoqr\inoqr-backend\docs\`
and its implementation. Everything below is verified against the **latest**
backend; older behaviour is not carried forward.

All API calls go through `src/services/api.ts` with `credentials: "include"`
and no hardcoded URLs — the origin comes only from `VITE_API_BASE_URL` in
`.env`. Errors use the backend's `{ error: { code, message, details } }`
envelope and are surfaced verbatim.

## 1. Local configuration

| File | Variable | Value |
| --- | --- | --- |
| `inoqr-backend/.env` | `FRONTEND_URL` | `http://127.0.0.1:5173` |
| `inoqr-backend/.env` | `API_BASE_URL` | `http://127.0.0.1:8000` |
| `inoqr-frontend/.env` | `VITE_API_BASE_URL` | `http://127.0.0.1:8000` |
| `inoqr-frontend/.env.example` | `VITE_API_BASE_URL` | `http://127.0.0.1:8000` |

`FRONTEND_URL` must exactly match the browser origin (`127.0.0.1:5173`, not
`localhost:5173`): the CSRF guard on every mutation compares `Origin`/`Referer`
against it and returns `403 FORBIDDEN` with the backend's own error message.
`VITE_RESOLVER_BASE_URL` is optional; short links default to
`VITE_API_BASE_URL/r/{slug}/`.

In production set the backend's `API_BASE_URL` to the real public origin, since
`resolver_url` is derived from it and gets encoded into printed QR codes.

## 2. Endpoint map

| Service | Backend endpoints |
| --- | --- |
| `services/auth.tsx` | `GET /api/v1/auth/login/{google,github}/?return_to=`, `GET /api/v1/auth/me/`, `POST /api/v1/auth/logout/`, `DELETE /api/v1/auth/account/` |
| `services/dynamic-store.ts` | `GET/POST /api/v1/qrs/`, `GET/PATCH/DELETE /api/v1/qrs/{id}/`, `PATCH /api/v1/qrs/move/{id}/`, `POST /api/v1/qrs/bulk-delete/`, `PATCH /api/v1/qrs/bulk-move/` |
| `services/folders.ts` | `GET/POST /api/v1/folders/`, `GET/PATCH/DELETE /api/v1/folders/{id}/` |
| `services/analytics.ts` | `GET /api/v1/analytics/{qr_id}/?days=` |
| `pages/ShortLinkRedirect.tsx` | `GET /r/{slug}/` |

### Response field mapping

`QrCodeResponse` → `DynamicLink`: `id`, `name`, `slug`, `destination`,
`folder_id` → `folderId`, `resolver_url` → `resolverUrl`, `total_scans` →
`scans` (list responses), `created_at` / `updated_at` → `createdAt` /
`updatedAt`. `design` → `custom` (`QRCustomization`): the backend persists QR
styling as JSON and serves uploaded logos via `POST /api/v1/qrs/logo/`
(`logoUrl`); `custom` is hydrated from `design` on every response.

`FolderResponse` → `QRFolder`: `id`, `name`, `qr_count` → `qrCount`,
`total_scans` → `totalScans`, `created_at` / `updated_at`.

`UserResponse`: `name`, `email`, `image_url`, `provider`.

`POST /logout` and `DELETE /account`: `200 { message }`.

### Confirmed constraints (all user-scoped)

- QR `name`: required, 1–100 chars trimmed, unique per user per folder
  (including root), case-insensitive → `409 CONFLICT`.
- Folder `name`: 1–100 chars trimmed, unique per user, case-insensitive →
  `409 CONFLICT`.
- `page_size`: 1–100 (default 10); `search`: max 100 chars, case-insensitive
  substring of `name`, `slug`, `destination`.
- Bulk endpoints: 1–100 UUIDs; duplicate IDs deduplicated; all-or-nothing.
- `days` on analytics: 1–365 (default 30).
- Resolver slug: `^[A-Za-z0-9]{1,25}$`; invalid → `/?error=qr_not_found`.
- `folder_id` and `root_only` are mutually exclusive → `422`.
- Deleting a folder **deletes its QR codes and their scan history**; root QRs
  are unaffected.
- Cookie: `__Host-inoqr_session_id` (`Secure; SameSite=none`) in production,
  `inoqr_session_id` (`SameSite=lax; Secure=false`) in DEBUG.

## 3. Errors and error pages

Standard codes: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`,
`405 METHOD_NOT_ALLOWED`, `409 CONFLICT`, `422 VALIDATION_ERROR`,
`500 INTERNAL_SERVER_ERROR`, plus client-side `NETWORK_ERROR`. The backend
always supplies `error.message`; the frontend displays it verbatim.

- **`src/pages/ErrorPage.tsx`** renders a dedicated full page for every error
  code and for `?error=` query redirects (`authentication_failed`,
  `server_error`, `qr_not_found`), with Back home / Sign in / Try again actions.
- **`src/App.tsx`** routes any `?error=` query to `ErrorPage`.
- **`MyQRsPage`** renders `ErrorPage` on `403 FORBIDDEN`, and inline banners
  for `404` (with Refresh), `409`, `422` and `5xx`/network.

## 4. Intentional product decisions

- **No pause/active field** — deliberately dropped; printed codes cannot be
  paused and the UI does not claim otherwise.
- **Static QR** — a non-login, client-side encoding feature; no backend
  storage is needed or requested.
- **QR design persistence** — implemented on the backend via `design` JSON on
  create/patch and `POST /api/v1/qrs/logo/` for uploaded center logos. Static
  QR history and its design remain browser-local.

## 5. Verification

`npm run build` passes. Runtime smoke test (requires backend `.env`, DB,
OAuth credentials, `FRONTEND_URL=http://127.0.0.1:5173`): OAuth login and
`GET /me/`, 200 JSON logout/account, create/rename/duplicate-name QR, server
search + root-only, single/bulk move and delete, folder counts and cascade
delete, `403` on wrong origin, `?error=` error pages, resolver + analytics.
