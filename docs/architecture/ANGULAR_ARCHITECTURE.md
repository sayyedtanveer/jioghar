# JioGhar — Angular Frontend Architecture

## 1. Workspace Layout (`apps/jioghar-web/`)
- **Apps:**
  - `consumer-web`: Mobile-first PWA for Guests, Buyers, Tenants, Owners, Co-owners, and Authorized Representatives.
  - `staff-web`: Desktop-optimized responsive workspace for RMs, Field Executives (mobile agenda), Verification Reviewers, Advocates, Finance, Support, Ops Managers, and Admins.
- **Shared Libraries:**
  - `ui`: JioGhar Design System components (buttons, property cards, badges, milestone trackers, document rows, wizards, filter sheets, dialogs, skeletons).
  - `api-client`: Typed HTTP services mapped to `/api/v1` contracts.
  - `auth`: Auth state (Signals), session-cookie/CSRF interceptor, route guards, workspace switcher.
  - `models`: Shared TypeScript DTOs, enums, and error models (`ProblemDetails`).
  - `utilities`: INR Indian grouping formatter (`₹1.25 Cr`, `₹45,000/mo`), IST date/time formatters, area basis labels, validators.

## 2. Angular Engineering Patterns
- **Standalone Components** + **Lazy-loaded Feature Routes** (`loadChildren` / `loadComponent`).
- **Angular Signals** for local/feature state; **RxJS** for HTTP streams and debounced search.
- **Typed Reactive Forms** (`FormGroup<T>`) with server-side `fieldErrors` mapping.
- **Functional HTTP Interceptors:** `correlationIdInterceptor`, `csrfInterceptor`, `credentialsInterceptor`, `problemDetailsInterceptor`.
- **PWA Safety:** Service worker caches only app shell and public static assets—never `/api/v1/` authenticated responses or private document URLs.
