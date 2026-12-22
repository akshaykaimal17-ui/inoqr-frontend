# Corrected evaluation & prompt — frontend aligned to latest backend

## Workspace / sources of truth

- Frontend: `C:\Users\midhu\OneDrive\Desktop\Inoqr\open code inoqr`
- Backend (add to workspace): `C:\Users\midhu\OneDrive\Desktop\Inoqr\inoqr-backend`
- Read `inoqr-backend/docs/*.md` and the routers/schemas before making any
  claim or change. **Latest backend only** — do not carry over old behaviour,
  and do not assume fields, limits or endpoints that are not in the docs.

## Confirmed backend contract

- Prefix `/api/v1`, trailing slashes required, UTC ISO-8601 timestamps.
- Cookie: `__Host-inoqr_session_id` (`Secure; SameSite=none`) in production;
  `inoqr_session_id` (`SameSite=lax; Secure=false`) in DEBUG. All requests use
  `credentials: "include"`.
- CSRF origin guard on every mutation: mismatched `Origin`/`Referer` against
  `FRONTEND_URL` → `403 FORBIDDEN` with a real backend `error.message`. Use the
  backend's message verbatim; do not override it with invented copy.
- Standard error envelope `{ error: { code, message, details } }` with
  `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `405 METHOD_NOT_ALLOWED`,
  `409 CONFLICT`, `422 VALIDATION_ERROR`, `500 INTERNAL_SERVER_ERROR`.
- Auth: OAuth login/callbacks, `GET /me/`, `POST /logout/` and
  `DELETE /account/` → **`200 { message }`** (not a redirect).

### QRs
- `POST /qrs/` body `{ name, destination, folder_id? }`; `name` required,
  `1–100` chars trimmed, unique per user per folder (including root),
  case-insensitive → `409`.
- `PATCH /qrs/{id}/` accepts `name?` / `destination?` only — no `folder_id`.
- `GET /qrs/` query `page`, `page_size` (`1–100`), `folder_id`, `root_only`
  (mutually exclusive with `folder_id` → `422`), `search` (case-insensitive
  substring of `name`/`slug`/`destination`, max `100` chars); items include
  `total_scans`.
- `PATCH /qrs/move/{id}/` body `{ folder_id }` (required, `null` = root).
- `POST /qrs/bulk-delete/` `{ items }` (1–100 UUIDs) → `{ deleted_count }`.
- `PATCH /qrs/bulk-move/` `{ items, folder_id }` → `{ moved_count }`.
- `DELETE /qrs/{id}/` → `204`.

### Folders
- `name` `1–100` chars trimmed, unique per user, case-insensitive → `409`.
- Response includes `qr_count`, `total_scans`.
- `DELETE /folders/{id}/` **deletes the folder, its QRs and their scan
  history** (root QRs unaffected). No special warning UX required beyond
  accurate copy.

### Resolver & analytics
- `GET /r/{slug}/`: `^[A-Za-z0-9]{1,25}$`, invalid/missing →
  `/?error=qr_not_found`, `302` redirect. Ignore dedup — not a frontend concern.
- `GET /analytics/{qr_id}/?days=` (`1–365`, default 30): `qr_id`,
  `total_scans`, `period_days`, `daily_scans`.

## URLs and env

- **No hardcoded URLs anywhere in `src/`.** `API_BASE_URL` and `shortUrl()`
  must derive solely from `VITE_API_BASE_URL` / `VITE_RESOLVER_BASE_URL`.
- Backend local `.env`: `FRONTEND_URL=http://127.0.0.1:5173`,
  `API_BASE_URL=http://127.0.0.1:8000`.
- Frontend `.env` and `.env.example`: `VITE_API_BASE_URL=http://127.0.0.1:8000`
  — use `127.0.0.1`, never `localhost`. Comments must state that
  `FRONTEND_URL` must equal the app's exact origin (`http://127.0.0.1:5173`)
  for the CSRF guard to accept mutations.
- Optionally `VITE_RESOLVER_BASE_URL=http://127.0.0.1:8000/r`.

## Error codes and query errors — proper pages

- Add a dedicated `ErrorPage` for all standard backend error codes
  (`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `METHOD_NOT_ALLOWED`, `CONFLICT`,
  `VALIDATION_ERROR`, `INTERNAL_SERVER_ERROR`, `NETWORK_ERROR`) and for query
  errors (`?error=authentication_failed`, `server_error`, `qr_not_found`),
  showing the backend's message with Back home / Sign in / Try again actions.
- Route any `?error=` query to `ErrorPage` in `App.tsx`.
- On `403 FORBIDDEN` in the dashboard, render `ErrorPage` with the backend's
  message. Keep inline handling for `404`/`409`/`422`/`5xx` where recovery is
  possible (refresh/retry/rename).

## Scope decisions (do not undo)

- **No `active`/pause field** — dropped intentionally; do not reintroduce.
- **Static QR** — non-login client-side feature; no backend storage needed.
- **QR design persistence** — will be added to the backend soon; keep the
  client design snapshot local and do not list it as a backend gap.
- **Dedup on resolver** — ignore; not a frontend concern.
- **Do not modify the backend.**

## Caps and field checklist (verify against docs)

All caps are `100`: `page_size` ≤ 100, `search` ≤ 100 chars, `name` 1–100,
bulk `items` 1–100; slug ≤ 25, analytics `days` ≤ 365. Confirm the frontend
uses exactly the response fields listed above (`name`, `slug`, `resolver_url`,
`total_scans`, `qr_count`, `total_scans`, `message`, etc.) and that names are
user-scoped and case-insensitive.

## Verification

- `npm run build` and `npm run lint`.
- Runtime smoke test with backend `.env` + DB + OAuth + `FRONTEND_URL=http://127.0.0.1:5173`:
  login/logout/account `200 { message }`, create/rename/duplicate `409`,
  server search + root-only, bulk delete/move, folder counts + cascade delete,
  `403` on wrong origin showing `ErrorPage`, `?error=` query pages, resolver +
  analytics.
