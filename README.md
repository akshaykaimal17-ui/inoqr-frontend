<p align="center">
  <img alt="header" src="https://shieldcn.dev/header/grid.svg?title=InoQr-Frontend&amp;subtitle=A+platform+for+creating+and+managing+static+and+dynamic+QR+codes.&amp;logo=https%3A%2F%2Fassets-frizzlabs.duckdns.org%2Finoqr%2Flogo.png&amp;logoColor=ffffff&amp;mode=light" />
</p>

<p align="center">
  <img alt="Custom badge" src="https://shieldcn.dev/badge/Typescript.svg?logo=typescript&amp;color=3d81f2" />
</p>

 <div align="center">

# INOQR — Frontend

### Create beyond the ordinary.

The frontend interface for INOQR, a modern platform for creating, customizing, and managing static and dynamic QR codes.

[Backend Repository](https://github.com/inovus-labs/inoqr-backend)

</div>

---

## Overview

This repository contains the frontend implementation of **INOQR**, a QR code generation and management platform.

The application provides an intuitive interface for generating static and dynamic QR codes, customizing their appearance, and managing created QR codes through a centralized dashboard.


## Features

- **Static QR Generation** — Create QR codes with customizable designs.
- **Dynamic QR Generation** — Create and manage editable QR links.
- **QR Customization** — Personalize patterns, colors, eyes, and logos.
- **Export Options** — Download QR codes in PNG and SVG formats.
- **QR Management** — Access and organize generated QR codes.
- **Scan Analytics Interface** — View scan-related information for dynamic QR codes.

## Backend contract

The frontend targets the FastAPI backend documented in `inoqr-backend/docs/`
(the current contract is summarised in `docs/FRONTEND_UPDATE_PROMPT.md`).

- Dynamic QRs have a required, user-supplied `name` (1–100 chars) plus a
  server-generated `slug`; names are unique per user per folder/root.
- Listing supports server-side `page`, `page_size`, `search`, `folder_id` and
  mutually-exclusive `root_only`. Moves use `PATCH /qrs/move/{id}/`, and
  bulk delete/move use `/qrs/bulk-delete/` and `/qrs/bulk-move/`.
- Folder responses include `qr_count` and `total_scans`; deleting a folder
  cascades to its QRs and scan history.
- Auth uses the `inoqr_session_id` cookie in DEBUG (`SameSite=lax`,
  `Secure=false`) and a 200 response for logout/account deletion.
- All mutations enforce an Origin/Referer check against the backend's
  `FRONTEND_URL`; it must match this app's Vite origin exactly (see
  `.env.example`), otherwise requests fail with `403 FORBIDDEN`.

See `docs/BACKEND_INTEGRATION.md` for the endpoint and field map.


## Tech Stack

- React & TypeScript
- React Router DOM
- Tailwind CSS
- Framer Motion
- Lucide React
- QR Code Styling
- Vite

## Local Development

```bash
git clone https://github.com/inovus-labs/inoqr-frontend.git
cd inoqr-frontend
npm install
npm run dev
```

The development server will display its local URL in the terminal.

## Related Repository


**INOQR Backend:** [inovus-labs/inoqr-backend](https://github.com/inovus-labs/inoqr-backend)
---

<div align="center">

**INOQR — Create beyond the ordinary.**

</div>

