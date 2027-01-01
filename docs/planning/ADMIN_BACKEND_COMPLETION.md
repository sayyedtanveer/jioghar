# JioGhar — Admin & Staff Backend Completion (Priorities 1–5)

**Date:** 2026-12-31  
**Authoritative Spec:** BRD V3.2 (Parts I–VI) + Multilingual (`en`, `hi-latn`, `mr`)  
**Database:** `jioghar_dev` (`0001`–`0042` executed; `0043`–`0048` pending manual developer execution)

## Priority 1 — Administration Foundation

| Capability | Status | Key Endpoints / Implementation |
|---|---|---|
| Executive Dashboard & Real Metrics | Completed | `GET /api/v1/reporting/executive`, `GET /api/v1/reporting/pipeline`, `GET /api/v1/reporting/funnel`, `GET /api/v1/reporting/founder/metrics` |
| Staff Users & Role Governance (Maker-Checker + Last-Admin Guard) | Completed | `GET/POST /api/v1/admin/users`, `POST /api/v1/admin/users/{id}/roles`, `POST /api/v1/admin/users/{id}/restrict`, `POST /api/v1/admin/users/{id}/unrestrict`, `POST /api/v1/admin/users/{id}/revoke-sessions` |
| Customer & Owner Management Summary | Completed | `GET /api/v1/admin/customers/{userId}/summary` (profile, active roles, owned listings, intakes, sourcing cases, deals count) |
| Configuration, Masters & Service Zones | Completed | `GET/POST /api/v1/configuration/masters`, `POST /api/v1/configuration/masters/{id}/deactivate` (audited), `PUT /api/v1/configuration/service-zones/{code}` |
| Dynamic Property Attributes & Match Policy | Completed | `GET/POST /api/v1/configuration/attributes`, `POST /api/v1/configuration/attributes/{id}/publish`, `POST /api/v1/configuration/match-policies/{id}/publish` |

## Priority 2 — Property & Acquisition Operations

| Capability | Status | Key Endpoints / Implementation |
|---|---|---|
| Property Management & Bulk Import | Completed | `GET /api/v1/listings`, `POST /api/v1/admin/import/validate`, `POST /api/v1/admin/import/execute` |
| Assisted Owner Onboarding & Scoped Grants | Completed | `POST /api/v1/crm/owner-intakes`, `POST /api/v1/catalogue/assistance-grants`, `POST /api/v1/catalogue/assistance-grants/{id}/revoke` |
| Verification & Broker-Risk Management | Completed | `GET/POST /api/v1/verification/*`, independent reviewer enforcement, broker-risk assessment & appeals |
| CRM, Acquisition & Demand-Led Sourcing | Completed | `GET/POST /api/v1/crm/leads`, `POST /api/v1/crm/sourcing-cases`, `GET /api/v1/reporting/demand/board` (privacy-safe threshold ≥ 5) |
| Society Connect, Campaigns & Referral Governance | Completed | `GET/POST /api/v1/configuration/outreach-campaigns`, `GET /api/v1/admin/referrals/queue`, `POST /api/v1/admin/referrals/{id}/approve-reward` (`409` if commercial policy unapproved, `403` self-approval) |

## Priority 3 — Dynamic Commercial Management

| Capability | Status | Key Endpoints / Implementation |
|---|---|---|
| Free & Paid Service Packages (Effective-Dated, No Code Changes) | Completed | `GET /api/v1/billing/quotes/plans` (with `42703` fallback), `POST/PUT /api/v1/billing/quotes/plans/{planId}`, `POST /api/v1/billing/quotes/plans/{planId}/approve`, `POST /api/v1/billing/quotes/plans/{planId}/retire` |
| Dynamic Pricing, Payer, Entitlements, Visit Allowance, Cancellation/Refund Policy | Completed | `ServicePlan` fields: `IsFreeTier`, `VisitAllowance`, `EntitlementsJson`, `AdditionalChargesJson`, `CancellationPolicy`, `RefundPolicy`, `EffectiveFromUtc`, `EffectiveToUtc` |
| Promotions & Discounts (Independent Approver + Quota) | Completed | `CommercialPromoRule` (`billing.commercial_promo_rules`, migration `0048`), `GET/POST /api/v1/billing/quotes/promos`, `POST /api/v1/billing/quotes/promos/{promoId}/activate` (`403` self-approval) |
| Package Upgrades & Accepted Agreement Price Protection | Completed | `POST /api/v1/billing/quotes/{quoteId}/upgrade` (creates new `ServiceQuote` snapshot, preserving historical accepted quote amounts) |

## Priority 4 — Complete Transaction Operations

| Capability | Status | Key Endpoints / Implementation |
|---|---|---|
| Visits & Field Operations | Completed | `VisitsController` (slot holds, booking, rescheduling, Field Executive assignment, completion) |
| Offers, Deals & G0–G6 Gates | Completed | `OffersController`, `DealsController`, `G0G6` authoritative server-side gate evaluation |
| Document Room & Media Moderation | Completed | `DocumentsController`, `MediaModerationController` (malware scan evidence, independent reviewer, revocation) |
| Legal Review, Home Loans, Agreements & Registration | Completed | `LegalController`, `HomeLoansController` |
| Invoices, Payments, Refunds & Reconciliation | Completed | `InvoicesController`, `PaymentsController`, `GET /api/v1/admin/billing/refunds`, `POST /api/v1/admin/billing/refunds/{id}/approve` (`403` self-approval) |
| Possession, Society Transfer & Rental Lifecycle | Completed | `HandoverController`, `RentalsController` (renewal, exit, deposit claims) |

## Priority 5 — Business Management

| Capability | Status | Key Endpoints / Implementation |
|---|---|---|
| Customer Support, Grievances & Privacy Governance | Completed | `SupportController`, `PrivacyAdminController` (legal holds, retention, deletion approval) |
| Revenue, Operational Expenses, Profitability & Conversion | Completed | `ReportingController`, `OperatingCostController` (`POST /api/v1/billing/operating-costs`, independent approval) |
| Company Compliance & Immutable Audit History | Completed | `CompanyComplianceController`, `AdminAuditController` |

## Pending Manual PostgreSQL Execution (`0043`–`0048`)

Execute in exact numerical order against `jioghar_dev` as `jioghar`:
1. `database/15_incremental_updates/0043_catalogue_v32_assistance_grants.sql`
2. `database/15_incremental_updates/0044_crm_v32_intakes_sourcing_referrals.sql`
3. `database/15_incremental_updates/0045_configuration_v32_outreach_campaigns.sql`
4. `database/15_incremental_updates/0046_billing_v32_operating_costs.sql`
5. `database/15_incremental_updates/0047_configuration_multilingual_translations.sql`
6. `database/15_incremental_updates/0048_billing_v32_commercial_packages_promos.sql`

## Root Cause Found During Live DB Testing (`42501`)
Live integration against `jioghar_dev` revealed `Npgsql.PostgresException 42501: permission denied for table owner_intakes` because scripts `0043`–`0048` were executed as `postgres` without granting privileges to application role `jioghar`.
- Added [0049_grant_jioghar_permissions.sql](file:///c:/Users/sayye/source/repos/jioghar/database/00_prerequisites/0049_grant_jioghar_permissions.sql) (run once as `postgres` on `jioghar_dev`).
- Added `SchemaReadiness` (`42P01`/`42703`/`42501` -> `503 ProblemDetails`) across V3.2, Commercial, and Founder Reporting endpoints.
- Added `GET /api/v1/listings` (staff all-status directory), `GET /api/v1/society/configs`, `GET /api/v1/admin/{deals,loans,invoices}/queue`, `GET /api/v1/billing/quotes/plans/staff`, and `POST /api/v1/admin/qa/seed-immersive-fixture/{listingId}` (Dev-only).

## Gap Audit Completion Summary (2026-12-31)
All remaining management operations from `ADMIN_MANAGEMENT_GAP_AUDIT.md` have been implemented in `AdminGapCompletionController.cs`, `MasterConfigurationController.cs`, `AdminModuleCompletionController.cs`, `PropertyAttributesController.cs`, `SocietyAndPostPossessionController.cs`, and `IdentityAndAdminController.cs` (69/69 tests passing).
Note: The 9 V3.2 GET routes (`/crm/owner-intakes/queue`, `/crm/sourcing-cases/queue`, `/configuration/outreach-campaigns`, `/admin/referrals/queue`, `/billing/quotes/promos`, `/billing/operating-costs`, `/reporting/growth`, `/reporting/conversion`, `/reporting/contribution`) return `503 SCHEMA_PERMISSION_PENDING` until the developer executes `database/00_prerequisites/0049_grant_jioghar_permissions.sql` as `postgres` on `jioghar_dev`.

## 2026-12-31 Final Defect Remediation Checkpoint
- Fixed all reported P0/P1 defects from `FRONTEND_API_REQUESTS.md` and `ADMIN_FRONTEND_COMPLETION.md` (operating cost `Withdraw` enum/method, `Correct` re-approval reset, sanitized/scoped `owner-intakes/{id}` & `sourcing-cases/{id}`, terminal `NextAction` clearing, `Published` validation on sourcing `match-links`, campaign/promo `EffectiveFromUtc`/`EffectiveToUtc` persistence, `SupportOfficer` + `GET /support/tickets/{id}` + SLA escalation, `GET /crm/leads/{id}` + `contact-release` recipient check, specialist-filtered `specialist-orders/queue`, and owner-scoped `allowedActions` on published listings).
- Verified `69/69` automated tests passing (`41 UnitTests + 2 ArchitectureTests + 26 IntegrationTests`).

## 2027-01-01 P0 Security & Lifecycle Hardening
- Fixed `CookieCsrfValidationFilter` so cookie-authenticated unsafe requests without `X-CSRF-TOKEN` are rejected with `400 CSRF_VALIDATION_FAILED` across all endpoints.
- Enforced mandatory `If-Match` (`428`/`412`) on `PUT` and `DELETE /api/v1/catalogue/requirement-profiles/{id}` + alert cancellation on delete.
- Enforced server-derived `VerifiedContact` on `POST /api/v1/crm/owner-intakes`, `ProfileId` ownership on `POST /api/v1/crm/sourcing-cases`, actor+operation scoped idempotency (`409` mismatch), and `GET /api/v1/offers/{offerId}` with `AllowedActions`.
- Verified `70/70` automated tests passing (`41 UnitTests + 2 ArchitectureTests + 27 IntegrationTests`).

### 2027-01-01 CSRF Middleware & Live Lifecycle Verification
- Moved cookie CSRF enforcement into explicit middleware in `Program.cs` (validates `X-CSRF-TOKEN` header + `IAntiforgery.ValidateRequestAsync` on all unsafe cookie-authenticated requests; exempts `Bearer` and unauthenticated OTP routes).
- `dotnet test JioGhar.sln -c Release --no-restore`: **70/70 passed** (`41 UnitTests`, `2 ArchitectureTests`, `27 IntegrationTests`).
- Live `http://localhost:5000` `/health/ready`: `"Healthy"`, OpenAPI ([jioghar-v1.yaml](file:///c:/Users/sayye/source/repos/jioghar/contracts/openapi/jioghar-v1.yaml)): **304 paths**.
