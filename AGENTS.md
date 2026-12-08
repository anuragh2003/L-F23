# TraceBack AI Agent Rules

## Commands

- Frontend: `cd frontend && corepack pnpm install && corepack pnpm dev`
- Typecheck: `corepack pnpm typecheck`
- Lint: `corepack pnpm lint`
- Tests: `corepack pnpm test`
- Build: `corepack pnpm build`

## Engineering

- Keep source files focused and preferably below 250 lines.
- Use strict TypeScript and typed API contracts.
- Do not redesign the Figma export; change only structure and wiring.
- Mock mode must work without credentials or external services.
- Never return hidden verification answers or original/private image paths.
- Use semantic HTML, a visible skip link, 44px targets, and WCAG AA contrast.
- Preserve `prefers-reduced-motion`.
- Never hardcode secrets or commit credentials.
- Run targeted validation before broad suites.
