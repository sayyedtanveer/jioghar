# ADR-001: Replace React with Angular and TypeScript for Frontend

- **Status:** Accepted (Explicitly Approved Architecture Override)
- **Date:** 2026-12-29
- **Context:** `OwnerBridge_Implementation_BRD.pdf` proposes React + TypeScript. The project sponsor and enterprise architecture mandate Angular + TypeScript strict mode.
- **Decision:** Use Angular (v19+ standalone components, Signals, RxJS, Angular Material, Typed Reactive Forms, PWA) in a single workspace `apps/jioghar-web/` hosting `consumer-web`, `staff-web`, and shared libraries (`ui`, `api-client`, `auth`, `models`, `utilities`).
- **Consequences:** All 62 BRD screens (`UX-001`..`UX-062`), 61 business requirements, mobile-first PWA rules, WCAG 2.2 AA targets, and security boundaries (no `localStorage` auth tokens, no offline caching of private documents) remain 100% preserved.
