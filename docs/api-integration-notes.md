# API integration notes

Resolved during the backend connection. Full details in
[`BACKEND_INTEGRATION.md`](BACKEND_INTEGRATION.md).

1. **Resolver URL** — `GET {API_BASE_URL}/r/{slug}/`; optional `VITE_RESOLVER_BASE_URL` override.
2. **Folders UI** — shipped and backed by `/api/v1/folders`.
3. **Local dev** — backend `FRONTEND_URL` must be this app's origin; list endpoints are paginated (`page`, `page_size` ≤ 100); deletes return `204`.
4. **Error mapping** — `ApiError` parses `{ error: { code, message, details } }`; `401` clears the session, `404/409/422` surface inline, `5xx/network` surface as banners, and OAuth `?error=` values show a landing notice.
5. **Slugs** — server slugs are 8 random chars, never expire and cannot be paused (backend gap).

The frontend's QR model was aligned to the backend (slug as display name; no
title, pause flag or bulk selection). Remaining gaps — design persistence,
static QR storage, aggregate analytics, JSON logout/account responses,
cookie/CSRF posture and resolver rate limiting — are listed in
`BACKEND_INTEGRATION.md`.
