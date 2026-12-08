# TraceBack Migration Plan

## Source Audit

The Figma Make ZIP contains a React 19, Vite, Tailwind v4, TypeScript prototype.
The export has a design-kit shell and 12 screen groups, backed by mock data and the
following source files:

- `src/App.tsx`: design-kit tab shell.
- `src/ui.tsx`: reusable components and mock visual primitives.
- `src/screens1.tsx`: shell, home, lost/found reports, AI working, and matches.
- `src/screens2.tsx`: details, verification, pickup, cases, admin, auth, and system states.
- `src/pages.tsx`: prototype, screen, component, and style-guide views.
- `src/index.css`: preserved light/dark tokens and legacy animation classes.

## Phase 1 Migration Map

| Export | Target | Action |
|---|---|---|
| `src/App.tsx` | `frontend/src/app/App.tsx`, `app/router.tsx` | Replace tabs with application routes. |
| `src/screens1.tsx` | `frontend/src/pages/*`, feature folders | Wrap responsive legacy screens first, then split feature components. |
| `src/screens2.tsx` | `frontend/src/pages/*`, feature folders | Wrap detail, verification, pickup, cases, admin, auth, and states. |
| `src/ui.tsx` | `frontend/src/components/ui/*` | Preserve primitives and split into focused component modules. |
| `src/pages.tsx` | `frontend/src/dev/design-kit`, route `/dev/design-kit` | Retain design-kit views only in development. |
| `src/index.css` | `frontend/src/styles/index.css` | Preserve tokens and temporarily retain CSS animations until Phase 5 GSAP. |

## Route Map

- `/` Home
- `/report/lost`
- `/report/found`
- `/case/:id/working`
- `/case/:id/matches`
- `/case/:id/matches/:matchId`
- `/case/:id/verify`
- `/case/:id/pickup`
- `/cases`
- `/login`
- `/admin`
- `/admin/cases/:id`
- `/dev/design-kit` in development
- `*` Not found/offline/error states

## API Contract Skeleton

The frontend API client will use `/api/v1`. Initial mock adapters provide the same
typed shapes used by later live endpoints:

- `POST /reports/lost`, `POST /reports/found`
- `GET /cases`, `GET /cases/{id}`, `GET /cases/{id}/events`
- `GET /cases/{id}/matches`, `GET /matches/{id}`
- `POST /matches/{id}/verification`
- `POST /verifications/{id}/answers`
- `GET /cases/{id}/pickup`, `POST /handoff/scan`
- `GET /admin/queue`, `POST /admin/claims/{id}/decision`
- `GET /admin/kpis`, `GET /admin/hotspots`
- `GET /healthz`

## Data Model

Core collections: `users`, `items`, `matches`, `verifications`, `pickups`,
`custody_events`, `notifications`, and `audit_logs`. Public item payloads must expose
only blurred derivative paths. Hidden details and verification answers remain private.

## Risks

1. Preserving every visual detail while removing fixed desktop/mobile Frames.
2. Avoiding accidental disclosure of private item details through shared DTOs.
3. Keeping mock and live API behavior typed and interchangeable.
4. Retaining accessible focus and navigation while introducing routes.
5. Replacing CSS keyframes with GSAP without altering layout or reduced-motion behavior.
