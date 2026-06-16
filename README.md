# Motovo PDF Studio (Frontend)

A polished **React + TailwindCSS** workbench for the Motovo PDF generator
backend. Paste a vehicle-report JSON payload, hit **Generate PDF**, and
preview the rendered A4 report inline.

This is a developer / dealer tool — the production integration should call
the backend directly from your Base44 app (with the API key proxied
server-side).

---

## Stack

- **Vite** + **React 18** + **TypeScript**
- **TailwindCSS 3** themed with the Motovo brand palette
- Pure `fetch` against the PDF service — no extra runtime deps

---

## Features

- Two-pane studio layout (JSON editor / live PDF preview)
- Drag-free JSON validation with summary chip (`VRM`, make/model, status)
- Upload `.json`, load built-in sample, format & clear actions
- Persists last payload + service settings to `localStorage`
- Health-check badge for the backend (`/health`)
- `Ctrl/Cmd + Enter` shortcut to regenerate
- Download the generated PDF or preview inline in an `<iframe>`

---

## Quick start

```bash
cd frontend
cp .env.example .env       # optional — set defaults
npm install
npm run dev                # http://localhost:5173
```

Make sure the backend is running and that:

1. `VITE_PDF_API_URL` (or the field in the UI) points at it, e.g.
   `http://localhost:4000`.
2. The backend was started with `CORS_ORIGINS=http://localhost:5173`
   (this is the default in `backend/.env.example`).

### Build for production

```bash
npm run build
npm run preview          # local preview of dist/
```

The built site is a static bundle in `dist/`; serve it from any static host
(Cloudflare Pages, Netlify, S3 + CloudFront, nginx, …).

---

## Environment variables

| Variable             | Purpose                                                                |
| -------------------- | ---------------------------------------------------------------------- |
| `VITE_PDF_API_URL`   | Default backend URL pre-filled into the settings panel.                |
| `VITE_PDF_API_KEY`   | Default API key pre-filled into the settings panel (dev convenience).  |

> **Security note:** anything prefixed with `VITE_` is **bundled into the
> client**. Do not put a production API key here. Treat this app as an
> internal/test tool, or proxy the key through your own backend.

---

## Project layout

```
frontend/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── vite-env.d.ts
    ├── components/
    │   ├── JsonEditor.tsx
    │   ├── Logo.tsx
    │   ├── PreviewPanel.tsx
    │   └── SettingsPanel.tsx
    └── lib/
        ├── api.ts          # fetch wrapper for the PDF service
        └── sample.ts       # built-in demo payload
```
