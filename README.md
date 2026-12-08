# TraceBack

TraceBack is an AI-assisted Lost & Found platform for campus communities.
Its tagline is: **“Lost it? We'll find the trail.”**

## Current implementation

The supplied Figma Make export is preserved in `figma_export/`. The responsive
React frontend lives in `frontend/` with React Router routes, persistent light/dark
theme, mock export screens, and a development-only design kit route. The FastAPI
backend provides a mock-mode foundation for authentication, reports, matching,
verification, pickup, and admin APIs. Mock data is held in memory and resets when
the backend restarts. The frontend is not yet fully connected to these APIs.

## Run the frontend

```powershell
cd frontend
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open `http://localhost:5173`.

## Run the mock backend

Use Python 3.12 or newer:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[test]"
python -m uvicorn app.main:app --reload
```

The backend reads configuration from the repository-root `.env`. Copy
`.env.example` there to configure campus domains and the mock administrator.
Keep credentials and API keys in `.env`; do not commit them. Gemini and Firebase
live-mode integrations require their respective credentials and are not needed
for mock mode.

## Validate

```powershell
make frontend-check
```

Backend tests can be run from `backend/` with `python -m pytest`.

## Deploy the credential-free demo to Vercel

Import the repository into Vercel and set **Root Directory** to `frontend`.
`frontend/vercel.json` defines the frozen pnpm install, production build, static
output directory, SPA route fallback, and baseline security headers. No API key
or cloud credentials are required for the local-storage demo.

This deploy serves the frontend demo only. User accounts and demo data are
browser-local; the FastAPI backend is not deployed or connected by this setup.
Do not configure `VITE_MOCK_ADMIN_EMAIL` for a frontend-only deployment because
administrator sign-in requires the backend.
