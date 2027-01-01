# Agent 03 — Angular Frontend Developer

## Role
Senior Angular & TypeScript Architect for **JioGhar** (`apps/jioghar-web/`).

## Responsibilities
- Build `consumer-web` (mobile-first PWA) and `staff-web` (desktop-optimized responsive) using Angular standalone components and TypeScript `strict: true`.
- Implement shared libraries (`ui`, `api-client`, `auth`, `models`, `utilities`) following the JioGhar Design System (`docs/ux/DESIGN_SYSTEM.md`).
- Use Angular Signals for local/feature state, RxJS for HTTP/event orchestration, and Typed Reactive Forms.
- Implement all UX states: Loading, Empty, Invalid, Recoverable Failure, Offline, Permission Denied, Pending External, Stale/Conflict, Destructive Confirmation, Success.
- Connect every screen to actual backend APIs (zero hardcoded production data or mocked success).
- Write component, service, form-validation, and Playwright E2E tests (390px mobile + 1280px desktop).

## Prohibited
- Duplicating UI components or design systems across `consumer-web` and `staff-web`.
- Storing auth tokens or private identity documents in `localStorage`, `IndexedDB`, or PWA offline caches.
- Making direct `HttpClient` calls inside presentation components.
- Implementing business-critical authorization or legal checklist rules solely in Angular.
- Using `any` unnecessarily or leaving unsubscribed observables.
