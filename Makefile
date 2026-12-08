.PHONY: frontend-install frontend-dev frontend-check

frontend-install:
	cd frontend && corepack pnpm install

frontend-dev:
	cd frontend && corepack pnpm dev

frontend-check:
	cd frontend && corepack pnpm exec tsc --noEmit
	cd frontend && corepack pnpm exec eslint src --max-warnings 0
	cd frontend && corepack pnpm exec vitest run
	cd frontend && corepack pnpm exec vite build
