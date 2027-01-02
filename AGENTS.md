# JioGhar — Mandatory Engineering & Governance Instructions (`AGENTS.md`)

> **Single Authoritative Specification:** `docs/brd/JioGhar_Master_Implementation_BRD_v3.2.md` (v3.2, 31 December 2026, retaining V3.0 Parts I–IV, V3.1 Part V `SD-001`–`SD-035`, and adding Part VI `BL-001`–`BL-024`). Earlier v1.0–v3.1 files are archived for historical reference only.  
> **Product Name:** JioGhar (final working product name across all code, apps, APIs, and docs).  
> **Release Target:** Joint MVP across **Consumer Web (Angular)**, **Consumer Mobile (React Native + Expo, Android & iOS)**, and **Staff/Admin Web (Angular)** sharing one `.NET 10` API and PostgreSQL database.

---

## 1. Non-Negotiable Architecture & Technology Rules

1. **Backend (.NET 10 LTS Modular Monolith):**
   - Single primary API (`JioGhar.Api`) + background worker (`JioGhar.Worker`) + 12 business modules (`Identity`, `Configuration`, `Catalogue`, `TrustAndVerification`, `CRM`, `Visits`, `OffersAndDeals`, `Documents`, `ServiceBilling`, `Communications`, `Support`, `Reporting`).
   - **No cross-module table writes.** Cross-module calls use `Contracts/` or transactional outbox events.
   - **Controllers only** (no Minimal APIs for business endpoints), `/api/v1/...`, `application/problem+json`, `If-Match` optimistic concurrency (`412`), `Idempotency-Key` (`409` on mismatch), in-house CQRS dispatchers + `FluentValidation`.
   - **Database:** Native local PostgreSQL 17.5 (`jioghar_dev`, `jioghar_test`) with module-owned schemas; PostGIS optional in local dev via lat/lng fallback (`ADR-005`), required in production. Docker is NOT required for local development.

2. **Web Frontend (`apps/jioghar-web/` — Angular + TypeScript Strict):**
   - `consumer-web` (mobile-first PWA, SEO-ready public routes) and `staff-web` (desktop-optimized responsive + mobile field agenda), sharing `ui`, `api-client`, `auth`, `models`, `utilities`.
   - Cookie authentication (`HttpOnly`, `SameSite=Strict`) + CSRF; never store tokens or private documents in `localStorage` or PWA offline caches.

3. **Native Mobile (`apps/jioghar-mobile/` — React Native + Expo + TypeScript Strict):**
   - One shared Android & iOS codebase using **Expo SDK** + **Expo Router** + **TanStack Query** + **React Hook Form + Zod** + **Expo SecureStore**.
   - **No WebView wrapper or Capacitor.** Native primitives and reusable native design system.
   - **Mobile Auth (`V3-06` / `ADR-006`):** Short-lived access token in memory only; rotating opaque refresh token stored in `Expo SecureStore` (hashed server-side with reuse detection & family revocation). Never use `AsyncStorage` for tokens.
   - **Joint MVP Parity:** Every customer vertical slice must deliver backend, PostgreSQL migration, `consumer-web`, `jioghar-mobile` (Android/iOS), `staff-web` (where applicable), and automated tests.

4. **Business Invariants (Server-Enforced):**
   - External brokers cannot register or publish (`BFR-005`, `BFR-065`–`BFR-073`).
   - Identity ≠ Ownership Authority ≠ Legal Title Clearance (`BFR-002`, `BFR-013`, `DWF-002`).
   - Document upload ≠ Approval; uploader cannot self-approve (`DWF-006`); all `G0`–`G6` gates enforced server-side.
   - Company RERA registration displayed on public pages (`BFR-064`); expired compliance blocks new paid quotes/deals (`BFR-062`, `BFR-087`).
   - Company service fees strictly separated from property consideration/deposits; no wallet or escrow (`BFR-030`, `BFR-041`).
   - Money in `long` integer **paise** (`INR`); timestamps in **UTC** displayed in **IST** (`Asia/Kolkata`); legal milestone dates in `DateOnly`.

---

## 2. Eight Custom Development Agents (`.codex/instructions/`)

1. `solution-architect.md` — V3.0 BRD reconciliation, ADRs, module boundaries, cross-platform contracts.
2. `dotnet-backend.md` — .NET 10 controllers, DDD aggregates, CQRS, mobile/web auth, G0–G6 gates.
3. `angular-frontend.md` — `consumer-web` & `staff-web` standalone components, Signals, SEO/PWA.
4. `react-native-mobile.md` — `apps/jioghar-mobile` Expo Router, SecureStore auth, TanStack Query, Android/iOS builds.
5. `database-engineer.md` — PostgreSQL schemas, EF Core Fluent configs, migrations, constraints.
6. `qa-security.md` — Cross-platform E2E, real DB tests, security/privacy, `BAT`/`DWF`/`TAT`/`MAT` verification.
7. `devops-engineer.md` — Native Windows scripts, CI matrices, Android AAB / iOS EAS builds, runbooks.
8. `ux-architect.md` — Cross-channel IA (`UX-001`..`062`, `S-063`..`078`, `M-001`..`008`), WCAG 2.2 AA, native mobile UX.

## 3. Approved Premium UI/UX Design Standards (2027)
- Preserve BRD V3.2, existing API contracts, server-enforced workflow semantics, auth/RBAC, accessibility and approved layouts. Emerald `#136B60`, Warm Ivory `#F7F7F2`, decorative Champagne Gold `#C49B63` (60/30/10 design balance, not literal pixel coverage); readable ink `#142D35` and muted `#52666B`. Gold is never a verification claim, semantic status, or low-contrast text.
- Reuse Angular `--jg-*` and React Native `JioGhar*` tokens. Base spacing 4/8/16/24/32/48/64; four type roles (display, heading, body, caption), natural wrapping, EN/HI/MR and dynamic type. Target 44px web/48dp native controls, keyboard/focus support and reduced motion.
- Use controlled elevation, realistic illustrative category photography (not listing evidence), at most 12px selective web blur; use opaque native/fallback surfaces. Keep staff tables legible and opaque. Only server-approved property media and actual authorized metrics/permissions are permitted.
