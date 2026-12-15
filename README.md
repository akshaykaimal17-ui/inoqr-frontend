<p align="center">
  <img alt="header" src="https://shieldcn.dev/header/grid.svg?title=InoQr-Frontend&amp;subtitle=A+platform+for+creating+and+managing+static+and+dynamic+QR+codes.&amp;logo=https%3A%2F%2Fassets-frizzlabs.duckdns.org%2Finoqr%2Flogo.png&amp;logoColor=ffffff&amp;mode=light" />
</p>

<p align="center">
  <img alt="Custom badge" src="https://shieldcn.dev/badge/Typescript.svg?logo=typescript&amp;color=3d81f2" />
</p>

<div align="center">

# INOQR

### Create beyond the ordinary.

A modern QR code studio for creating, customizing, and managing static and dynamic QR experiences.

[Explore the repository](https://github.com/inovus-labs/inoqr-frontend)

</div>

---

## 01. Overview

**INOQR** is a QR code generation and customization platform with a focused visual editor, live previews, and export tools. The frontend brings static and dynamic QR workflows together in a single interface, with a shared design system for shaping the appearance of generated codes.

This repository contains the **INOQR frontend**. It is currently a frontend demo/reference implementation: authentication, dynamic-link data, and static export history use browser-local demo storage. A production backend is not connected in this build.

## 02. Features

| Feature | Current frontend experience |
| --- | --- |
| Static QR creation | Create QR codes from URL, text, Wi-Fi, contact, email, and SMS content forms. |
| Dynamic QR studio | Create editable short-link entries in the browser-local demo flow. |
| Live customization | Preview QR appearance while adjusting its design. |
| QR patterns | Square, Rounded, Dots, Soft, Classy, and Classy soft module styles. |
| Designer motifs | Bubbles, Stardust, Gem, and Hearts. |
| Eyes and colors | Adjust finder-eye styles, foreground colors, and background colors. |
| Logo options | Use built-in icon options or upload a local image logo. |
| Export | Download generated QR codes as PNG or SVG. |
| Dashboard demo | View static history and dynamic-link lists in the My QRs area. |

> **Demo data note:** The current sign-in flow and dynamic-link records are simulated in the browser. Static export history is also stored locally. Dynamic-link entries, scan counts, and dashboard data should be treated as demonstration data—not production analytics or persistent, server-backed records.

## 03. Screenshots

### Landing page

![INOQR landing page](docs/assets/screenshots/inoqr-homepage.png)

### Static QR studio

![INOQR static QR generator](docs/assets/screenshots/static-qr-studio.png)

### Dynamic QR studio

![INOQR dynamic QR generator](docs/assets/screenshots/dynamic-qr-studio.png)

## 04. QR customization

The static and dynamic generators share the same QR customization model. The payload and visual design are handled separately, then combined by the QR renderer. The preview and exported files use the same rendering options.

| Customization area | Options |
| --- | --- |
| Pattern | Square, Rounded, Dots, Soft, Classy, Classy soft |
| Designer motifs | Bubbles, Stardust, Gem, Hearts |
| Eyes | Configurable finder-eye border and center styles |
| Colors | Foreground and background colors |
| Logo | Built-in icon tiles or a local PNG/JPG/WebP upload |
| Error correction | L, M, Q, and H levels |

The renderer uses `qr-code-styling`. Test exported QR codes at their intended print size and scanning distance before distributing them.

## 05. Technology stack

| Layer | Technologies |
| --- | --- |
| UI framework | React, React DOM |
| Language | TypeScript |
| Routing | React Router DOM |
| Styling | Tailwind CSS |
| Motion | Framer Motion |
| Icons | Lucide React |
| QR rendering | `qr-code-styling`, `qrcode.react` |
| Build tooling | Vite |
| Linting | Oxlint |
| Package manager | npm |

## 06. Getting started

### Prerequisites

- Node.js 20 or newer
- npm

### Clone the repository

```bash
git clone https://github.com/inovus-labs/inoqr-frontend.git
cd inoqr-frontend
```

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Vite prints the local development URL in the terminal (typically `http://localhost:5173`).

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run the project build and create the production bundle in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run Oxlint. |

### Environment variables

An `.env.example` file is included in the repository. The documented variables are reserved for future integration and are not used by the current frontend demo.

| Variable | Purpose | Current status |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Planned backend API base URL | Reserved; unused in this build |
| `VITE_GOOGLE_CLIENT_ID` | Planned Google OAuth client ID | Reserved; unused in this build |

No backend service is required to run this frontend demo.

## 07. Project structure

```text
inoqr-frontend/
├── docs/
│   ├── overview.md
│   ├── design-system.md
│   ├── routes.md
│   ├── qr-customization.md
│   ├── demo-scope.md
│   └── api-integration-notes.md
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── data/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── types/
│   └── styles/
├── .env.example
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

For more detail, see [`docs/overview.md`](docs/overview.md).

## 08. Application routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/create/static` | Static QR generator |
| `/create/dynamic` | Dynamic QR studio; sign-in gate in the demo |
| `/my-qrs` | Dashboard for static history and dynamic links |
| `/signin` | Demo sign-in page |
| `/contributors` | Contributors page |

See [`docs/routes.md`](docs/routes.md) for route details.

## 09. Development status

**Active development — frontend demo**

The current repository focuses on the frontend experience, QR rendering, customization, and interface flows. Backend integration is a separate step.

Current demo limitations:

- Authentication is simulated locally; the sign-in screen is not a production OAuth integration.
- Dynamic QR records and displayed scan counts are browser-local demo data.
- Static QR export history is stored locally in the browser.
- Folder management is not implemented in the current UI.
- API and OAuth environment variables are reserved for future integration.

See [`docs/demo-scope.md`](docs/demo-scope.md) and [`docs/api-integration-notes.md`](docs/api-integration-notes.md) for integration boundaries and open backend questions.

## 10. Contributing

Contributions, feedback, and bug reports are welcome.

1. Fork the repository.
2. Create a focused branch for your change.
3. Keep changes consistent with the existing design system and TypeScript conventions.
4. Run the available checks:

   ```bash
   npm run lint
   npm run build
   ```

5. Open a pull request describing the change and include relevant screenshots or testing notes.

For larger changes, consider opening an issue first to discuss the proposed approach.

## 11. License

A license has not yet been specified for this repository. Until the maintainers add one, do not assume the code is available for unrestricted reuse or redistribution.

## 12. Acknowledgements

INOQR is built with the open-source ecosystem around React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide, and the QR code libraries listed above.

---

<div align="center">

**INOQR — Create beyond the ordinary.**

Built by [Inovus Labs](https://github.com/inovus-labs)

</div>
