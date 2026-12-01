# PetVerse — Anti-Gravity Pet World 🐾

Full-stack pet adoption, community, health passport, lost & found mapping, admin analytics, and AI pet matching platform built with React 19, Vite, Tailwind CSS v4, Framer Motion, Leaflet, Express, and MongoDB.

## Implemented Stages

- **Stages 1–5**: Lavender `#E6E6FA` Anti-Gravity UI, JWT + bcrypt authentication, MongoDB pet CRUD & image uploads, persistent favourites, Community Feed, and T. Dasarahalli OpenStreetMap Vet Directory.
- **Stage 6 — Adoption Applications & Tracking**: Multi-step application workflow (`Pending` → `Under Review` → `Meet & Greet` → `Approved` / `Rejected` / `Withdrawn`), activity timeline history, Meet & Greet scheduler, and printable Adoption Certificates.
- **Stage 7 — Pet Health Records (Digital Health Passport)**: Health readiness score, microchip/blood-type/diet profile, SVG weight history sparkline, vaccination due-date badges (`Up to Date`, `Due Soon`, `Overdue`), veterinary visit & prescription logs, and printable Health Passport.
- **Stage 8 — Lost & Found with Map**: Interactive Leaflet pin-drop map with color-coded Lost/Found/Reunited pins, neighborhood quick-jump controls, GPS/click pin picker on alert creation, live community sighting pins, and printable Missing Pet Flyers.
- **Stage 9 — Admin Dashboard with Analytics**: Live MongoDB aggregations, SVG species donut chart, 6-month growth bar chart, adoption funnel metrics, health compliance meters, CSV analytics export, and moderation tabs for users, pets, alerts, and community posts.
- **Stage 10 — AI Pet Matching & Care Assistant**: 9-factor lifestyle compatibility scoring (`Space Fit`, `Energy Match`, `Family`, `Care Readiness`), top-3 side-by-side comparison, 7-day transition checklist, and pet-contextual Care Assistant (live Gemini 2.5 Flash when `GEMINI_API_KEY` is set, with built-in Bengaluru care guide fallback).
- **Stage 11 — Final Polish & Deployment**: ErrorBoundary, 404 page, print stylesheets, Vite vendor chunk splitting, production static serving from Express, Render blueprint (`render.yaml`), Vercel SPA config (`client/vercel.json`), and `Dockerfile`.

## Local Development

1. Configure `server/.env` based on `server/.env.example`:
   ```bash
   cp server/.env.example server/.env
   ```
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Start the backend and frontend in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
4. Promote an existing registered user to admin:
   ```bash
   npm run make-admin <email-or-username>
   ```

## Deployment Options

### Option A: Single-Service Node Deployment (Render / Railway / VPS)
`render.yaml` is pre-configured to build `client/dist` and serve both the React SPA and `/api/*` from Express (`SERVE_CLIENT=true`).

### Option B: Docker
```bash
docker build -t petverse .
docker run -p 5000:5000 --env-file server/.env petverse
```

### Option C: Split Frontend (Vercel) + Backend (Render)
- Deploy `client/` to Vercel (`client/vercel.json` handles SPA rewrites).
- Deploy `server/` to Render with `CLIENT_URL=https://your-app.vercel.app` and `COOKIE_SAME_SITE=none`.
