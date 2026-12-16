# Backend integration (InoQR frontend ↔ inoqr-backend)

This app is wired to the FastAPI backend documented in `inoqr-backend/docs/`.
This document is the single record of the integration: what was connected,
what was aligned, what is verified, and what remains.

All API calls go through `src/services/api.ts`, which always sends
`credentials: "include"` so the `__Host-inoqr_session_id` cookie is forwarded,
and maps the backend's `{ error: { code, message, details } }` shape into an
`ApiError`.

---

## 1. Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Backend origin (no trailing slash) | `http://localhost:8000` |
| `VITE_RESOLVER_BASE_URL` | Optional short-link host serving `/r/{slug}/` | `VITE_API_BASE_URL/r` |

The backend must set `FRONTEND_URL` to this app's exact origin so CORS and
OAuth callbacks match. In development that is `http://localhost:5173`.

Runtime smoke-test checklist (not yet executed — no live backend/DB/OAuth
credentials in this workspace):

1. Start the backend with `.env` filled, `FRONTEND_URL=http://localhost:5173`,
   migrated database and real OAuth client IDs.
2. `npm run dev` here; sign in with Google and GitHub; confirm `GET /me/`
   returns the profile and the session cookie is stored.
3. Create a dynamic QR, copy its short link, open it in a separate browser
   session and confirm the 302 + a new scan in analytics.
4. Rename/move/delete a folder and a QR; confirm the dashboard reflects the
   server state after a reload.

---

## 2. Endpoint map

| Frontend service | Backend endpoints |
| --- | --- |
| `services/auth.tsx` | `GET /api/v1/auth/login/{google,github}/?return_to=`, `GET /api/v1/auth/me/`, `POST /api/v1/auth/logout/`, `DELETE /api/v1/auth/account/` |
| `services/dynamic-store.ts` | `GET/POST /api/v1/qrs/`, `GET/PATCH/DELETE /api/v1/qrs/{qr_id}/` |
| `services/folders.ts` | `GET/POST /api/v1/folders/`, `PATCH/DELETE /api/v1/folders/{folder_id}/` |
| `services/analytics.ts` | `GET /api/v1/analytics/{qr_id}/?days=` |
| `pages/ShortLinkRedirect.tsx` | `GET /r/{slug}/` (backend resolver) |

### Field mapping (`QrCodeResponse` → `DynamicLink`)

| Backend | Frontend | Notes |
| --- | --- | --- |
| `id` | `id` | |
| `slug` | `slug` | Backend generates 8 random alphanumeric chars; canonical display name. |
| `resolver_url` | `resolverUrl` | Encoded in the printed QR. |
| `destination` | `destination` | Retargetable via PATCH. |
| `total_scans` | `scans` | Present on list responses; omitted on single-item responses. |
| `folder_id` | `folderId` | `null` = root. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | ISO 8601 UTC. |
| — | `custom` | Client-only rendering snapshot in `localStorage` (`inoqr-qr-meta`); the backend stores no design data. |

### Alignment decisions (iteration 1)

The two projects were originally developed independently, so the frontend
carried a domain model the backend never supported. Those claims were removed
rather than emulated:

| Removed frontend concept | Backend reality | Result |
| --- | --- | --- |
| Editable QR `title` | No title/name column | `slug` is the display name everywhere; title input and rename UI removed |
| `active` / pause-resume | No active field | State column, pills and "pause the dead ones" copy removed |
| Bulk multi-select | No bulk endpoint | Checkboxes removed (they never performed an action) |
| `inoqr.app/r/...` host | `/r/{slug}/` on configured origin | All examples now use `shortUrl()` from env |
| Server-side search/sort claims | No such query params | Search/filter is explicitly client-side |
| Profile editing UI | No profile update endpoint | Not exposed |

The QR record now mirrors the backend exactly; the only client-side addition
is the documented design snapshot.

---

## 3. Answers to the earlier open questions

1. **Resolver URL** — `GET {API_BASE_URL}/r/{slug}/` (e.g.
   `http://localhost:8000/r/aB3xK9mQ/`). Override with `VITE_RESOLVER_BASE_URL`.
2. **Folders UI** — implemented; folders are server-backed via `/api/v1/folders`.
3. **Local dev / pagination / delete** — list endpoints are paginated
   (`page`, `page_size`, max 100); the client requests 100 and paginates
   locally. Deletes return `204`.
4. **Error mapping** — `401 → signed-out state`, `404/409/422 → inline
   banner`, `5xx/network → error message`, OAuth `?error=` → landing banner
   (`authentication_failed`, `server_error`, `qr_not_found`).
5. **Slugs** — server slugs are 8 random chars, never expire and cannot be
   paused. There is no "link unavailable" state to render beyond 404.

---

## 4. Iteration 1 status

**Done — code-complete and build-verified.** Scope: connect the frontend to
the backend as it exists and make the frontend model honest.

Delivered: API client, real OAuth + `/me/` bootstrap, server-backed QRs,
folders, analytics dialog, backend resolver short links, error handling, and
the alignment decisions above.

Verified: `npm run build` (tsc + Vite) passes. `npm run lint` has only
warnings (fast-refresh colocation and `setState`-in-effect style, matching the
project's existing pattern). Runtime verification is the checklist in §1.

---

## 5. Why `303` redirect responses are awkward for an SPA

`POST /logout` and `DELETE /account` currently answer:

```http
303 See Other
Location: http://localhost:5173/
Set-Cookie: __Host-inoqr_session_id=; Max-Age=0; ...
```

A redirect is a **navigation instruction**, not an API result. In a browser SPA:

1. **`fetch` follows the redirect by default.** The browser makes a second,
   cross-origin request to the frontend origin and tries to read an HTML
   page. That response has no `Access-Control-Allow-Origin`, so the fetch
   fails with `TypeError: Failed to fetch`. The session *was* deleted, but the
   client sees a network failure and cannot confirm success.
2. **`redirect: "manual"` yields an opaque response** (`type:
   "opaqueredirect"`, `status: 0`, `ok: false`). Status and body are
   unreadable, so success, server error and network failure are
   indistinguishable. The client has to swallow the error and optimistically
   clear local state — a guess, not a result.
3. **Top-level navigation avoids fetch but reloads the page**, losing React
   state, scroll and route, and forcing the user back to `/` even from
   `/my-qrs`. The SPA cannot show a success toast or choose the next route.
4. **It couples the API to one frontend** via `FRONTEND_URL`. Mobile/CLI
   callers get a redirect to an HTML page.
5. **`DELETE` triggers a CORS preflight**; redirects after preflight have
   extra browser restrictions and are frequently rejected outright.

### Proposed fix (backend)

Return JSON and let the client own navigation:

```python
@router.post("/logout/", status_code=204)
async def logout(...):
    await discard_session(session_token, db)
    await db.commit()
    response = Response(status_code=204)
    response.delete_cookie(
        config.SESSION_COOKIE_NAME, path="/", secure=True,
        httponly=True, samesite="none",
    )
    return response
```

```ts
await apiFetch("/api/v1/auth/logout/", { method: "POST" });
setUser(null);
navigate("/", { replace: true });
```

Then `204 = success`, `401 = expired`, `500 = retry`, and the endpoint works
from browser, phone and CLI alike. The same applies to `DELETE /account/`.

---

## 6. Remaining gaps, triaged

The frontend no longer pretends to these; they are genuine backend/product
work, grouped by iteration.

### Iteration 2 — production blockers

| Gap | Risk | Proposal |
| --- | --- | --- |
| JSON responses for logout/account deletion (§5) | Client cannot confirm success; confusing failures | Return `204` on both, clear cookie on that response, move navigation to the SPA |
| `SameSite=None` cookie, no CSRF token | Third-party cookie blocking can break login; cross-site state changes unprotected | Deploy frontend + API under one registrable domain and use `SameSite=Lax` + Origin/CSRF checks; or move to token-based auth. Add CSRF token for state-changing requests |
| `resolver_url` built from server `API_BASE_URL` | Printed codes point at `127.0.0.1` in production | Set `API_BASE_URL` to the real public origin; ideally derive it from the request Host or expose a `PUBLIC_URL` setting |

### Iteration 2/3 — hardening

| Gap | Risk | Proposal |
| --- | --- | --- |
| No rate limiting / duplicate scan suppression on `GET /r/{slug}/` | Anonymous scan counts can be inflated | Rate-limit per IP/slug, de-duplicate rapid repeats, or cap daily scans per slug |
| Resolver accepts any string as `slug` | Docs say max 25 chars; route does not validate | Add path length/charset validation and return the standard `422` payload |
| `403` missing from `ErrorCode`/handlers | Documented code cannot be emitted consistently | Add `FORBIDDEN = "FORBIDDEN"` and a handler branch |

### Iteration 3 — product features

| Gap | Current client behavior | Proposal |
| --- | --- | --- |
| QR design persistence | Design snapshot in `localStorage`; does not follow the QR to another device | Add a nullable `design` JSON column to `qr_codes` plus GET/PATCH support; migrate the local snapshot on first sync |
| Static QR storage | Encode locally, history only in `localStorage` | Add a `static_qrs` resource (payload kind + payload + design) if cross-device history is wanted; encoding itself needs no server |
| Dashboard-wide analytics | Client sums paged per-QR totals | Add `GET /api/v1/analytics/?days=` returning account-wide totals and a top-QRs list |

### Iteration 2 task checklist

- [ ] Backend: `POST /logout` and `DELETE /account` → JSON `204`
- [ ] Frontend: drop `redirect: "manual"` workarounds; navigate explicitly
- [ ] Decide auth deployment: same-site `Lax` + CSRF, or token-based
- [ ] Configure real `API_BASE_URL`; verify printed `resolver_url` on a phone
- [ ] Resolver rate limit + slug validation + `403` error code
- [ ] Run the §1 runtime smoke test end-to-end
