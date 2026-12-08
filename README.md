# TraceBack

TraceBack is an AI-assisted Lost & Found platform for campus communities.
Its tagline is: **“Lost it? We'll find the trail.”**

## Phase 1 status

The supplied Figma Make export is preserved in `figma_export/`. The responsive
React frontend lives in `frontend/` with React Router routes, persistent light/dark
theme, mock export screens, and a development-only design kit route.

## Run locally

```powershell
cd frontend
corepack pnpm install --config.minimum-release-age=0
corepack pnpm dev
```

Open `http://localhost:5173`.

## Validate

```powershell
make frontend-check
```
