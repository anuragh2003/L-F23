# TraceBack Decisions

- **Reference handling:** extracted the supplied ZIP and preserve it as read-only reference material.
- **Phase boundary:** implement Phase 0 and Phase 1 now; do not implement backend or AI services yet.
- **Frontend:** React 19, Vite, TypeScript, Tailwind v4, and React Router.
- **Responsive behavior:** use breakpoint-aware route adapters around the exported screen components, with mobile bottom navigation and desktop top navigation.
- **Mock-first:** preserve export mock data in the frontend temporarily behind an API-like adapter.
- **Theme:** persist the user's light/dark choice in local storage and default to system preference.
- **Animation:** preserve the export's CSS classes in Phase 1; replace them with GSAP and reduced-motion utilities in Phase 5.
- **Design-kit:** mount only in development at `/dev/design-kit`.
- **Backend repository:** in-memory implementation will precede Firestore in later phases.
- **Configuration:** no real credentials are stored in source; live integrations use environment variables.
