# JioGhar — Testing Standards

1. **Backend (xUnit):**
   - `JioGhar.ArchitectureTests`: `NetArchTest` enforcing module isolation and layer rules.
   - `JioGhar.UnitTests`: Domain aggregate invariants, value objects, CQRS validators, handlers.
   - `JioGhar.IntegrationTests`: Real PostgreSQL (Testcontainers / local PostgreSQL) testing unique constraints, `If-Match` concurrency, `Idempotency-Key`, cross-account isolation, and `G0`–`G6` gates.
2. **Frontend (Karma/Jasmine or Vitest + Playwright):**
   - Unit tests for Signals state, validators, and formatters.
   - Playwright E2E tests at `390×844` (mobile) and `1280×800` (desktop) covering critical journeys and WCAG 2.2 AA axe checks.
3. **Rule:** Never mark a test passing unless executed after the final edit with zero skipped critical assertions.
