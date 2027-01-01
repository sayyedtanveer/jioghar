# JioGhar — API Handoff for Angular Web & React Native Mobile

> **Canonical OpenAPI:** [jioghar-v1.yaml](file:///c:/Users/sayye/source/repos/jioghar/contracts/openapi/jioghar-v1.yaml)  
> **Base URL (Local Native Dev):** `http://localhost:5000` (Android Emulator: `http://10.0.2.2:5000`)  
> **Auth Schemes:** Web uses `HttpOnly` cookie (`JioGhar.Session`); Mobile uses `Authorization: Bearer <accessToken>` + `Expo SecureStore` rotating refresh token.

| BRD ID | Endpoint | Status | Test Status | Notes / Frontend Dependencies |
|---|---|---|---|---|
| `BFR-001` | `POST /api/v1/auth/otp/challenge`, `POST /api/v1/auth/otp/verify` | Implemented | Unit Tested | Returns `devOnlyOtpHint` in `Development` only |
| `MOB-003` | `POST /api/v1/auth/mobile/otp/verify`, `/refresh`, `/logout` | Implemented | Unit Tested | Refresh token rotation + replay family revocation |
| `BFR-007`, `054` | `GET/POST /api/v1/configuration/service-zones` | Implemented | Unit Tested | Anonymous `GET`, `Administrator`/`OperationsManager` `POST` |
| `BFR-062`–`087` | `GET/POST /api/v1/company/compliance/*` | Implemented | Unit Tested | Blocks paid quotes/deals when RERA expired/missing |
| `BFR-064` | `GET/POST /api/v1/content/claims-*` | Implemented | Integration Tested | Rejects "no brokerage", "police noc", "clear title guaranteed" |
| `BFR-007`–`018`, `MOB-004` | `GET /api/v1/listings/search`, `GET /my`, `POST /`, `POST /{id}/owner-approve`, `/submit`, `/publish` | Implemented | Integration Tested (401) | Public search redacts `PrivateUnitNumber` |
| `BFR-065`–`070` | `POST /api/v1/risk/score`, `GET /queue`, `POST /{id}/decision`, `/appeal`, `/appeal/decision` | Implemented | Unit Tested | Independent appeal reviewer enforced |
| `BFR-021`–`022` | `POST /api/v1/crm/leads`, `GET /queue`, `POST /{id}/assign` | Implemented | Pending DB | Deduplicates open lead per buyer+listing |
| `BFR-025`–`027` | `POST /api/v1/visits`, `GET /my`, `POST /{id}/confirm`, `/outcome` | Implemented | Pending DB | Returns `409 SLOT_CONFLICT` on overlap |
| `BFR-028`–`029` | `POST /api/v1/offers`, `POST /{id}/accept` | Implemented | Unit Tested | Returns `409 PROPERTY_ALREADY_RESERVED` |
| `DWF-004`–`006` | `POST /api/v1/documents/upload`, `POST /{id}/review` | Implemented | Unit Tested | Enforces scan-before-review & no self-approval |
| `BFR-074` | `POST /api/v1/loan/eligibility` | Implemented | Integration Tested | Returns `isIndicativeOnly: true` + disclaimer |
| `BFR-041` | `POST /api/v1/billing/invoices`, `GET /my` | Implemented | Unit Tested | Blocks invoice before milestone evidence |
| `BFR-031`–`038` | `GET/POST /api/v1/deals/*`, `POST /api/v1/documents/{id}/scan`, `GET /api/v1/documents/checklist` | Contract Ready | Pending | Batch 4–5 (Implementing next) |
| `BFR-071`–`073` | `POST /api/v1/representative/owner-confirm`, `/mandate/review`, `GET /capacity` | Contract Ready | Pending | Batch 2–3 (Implementing next) |
| `BFR-075`–`078` | `GET /api/v1/loan/lenders`, `/checklist/{lenderId}`, `POST /application` | Contract Ready | Pending | Batch 5 (Implementing next) |
| `BFR-079`–`085` | `GET/POST /api/v1/society/transfer/*`, `GET /api/v1/post-possession/*` | Contract Ready | Pending | Batch 7 (Implementing next) |
| `BFR-047`–`053` | `GET/POST /api/v1/support/*`, `/api/v1/notifications/*`, `/api/v1/reports/*` | Contract Ready | Pending | Batch 8 (Implementing next) |

## Newly Implemented Endpoints (Latest Batch)
| BRD ID | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| `BFR-071`–`073` | `POST /api/v1/representative/mandate/review`, `/owner-confirm`, `GET /capacity`, `POST /capacity/override` | Implemented | Pending DB | Enforces legal mandate review & default capacity limit 2 |
| `BFR-075`–`078` | `GET /api/v1/loan/lenders`, `GET /checklist/{lenderId}`, `POST /application` | Implemented | Integration Tested (`/lenders`) | Enforces referral-fee disclosure consent (`400` if false) |
| `BFR-024`, `MOB-011` | `GET /api/v1/notifications`, `POST /{id}/read`, `POST /devices` | Implemented | Pending DB | Push device registration & deduplicated inbox |
| `BFR-051` | `GET /api/v1/reports/summary` | Implemented | Pending DB | Live DB counts across Catalogue, CRM, Visits, Deals, Billing, Support |
| `BFR-031`–`038` | `GET /api/v1/deals/{dealId}`, `POST /advance`, `POST /handover` | Implemented | Unit Tested (Domain) | Server-derived `NextAction` & `Stage` |
| `BFR-079`–`085` | `GET /api/v1/society/{id}/requirements`, `POST /transfer/{dealId}/checklist`, `GET /transfer/{dealId}/status`, `GET /api/v1/post-possession/utility-guide`, `GET /completion/{dealId}` | Implemented | Pending DB | Mumbai fallback checklist & non-title completion summary |
| `BFR-047`, `084` | `POST /api/v1/support/tickets`, `GET /my` | Implemented | Pending DB | 4h SLA tracking |

## Milestone 1–5 Additional Endpoints (2026-12-30)
| BRD ID | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| `BFR-054`, `063` | `GET/POST /api/v1/configuration/masters` | Implemented | Pending DB | Localities, categories, amenities, SLA rules, legal profiles |
| `BFR-088` | `GET /api/v1/company/compliance/export` | Implemented | Pending DB | Reason-logged regulatory export |
| `BFR-049`, `056`, `MOB-016` | `GET /api/v1/identity/profile`, `POST /deletion-request`, `POST /api/v1/admin/users/{id}/roles`, `/restrict`, `GET /admin/audit` | Implemented | Pending DB | Restrict revokes mobile refresh tokens immediately |
| `BFR-014`–`015` | `GET/POST /api/v1/billing/quotes/plans`, `POST /quotes`, `POST /{id}/accept`, `POST /mandates` | Implemented | Unit Tested | Immutable quote snapshot + owner-only expiry check |
| `DWF-001`, `007`–`009` | `POST /api/v1/documents/checklist/generate`, `GET /gates/{caseId}`, `POST /{id}/scan`, `POST /share`, `POST /grants/{id}/revoke` | Implemented | Unit Tested | Conditional checklist + G0–G6 gate evaluation + 60s grant |
| `BFR-019`, `020` | `GET/POST/DELETE /api/v1/catalogue/favorites`, `POST /requirements` | Implemented | Pending DB | Saved homes & buyer requirements |

## Milestone 4–9 Additional Endpoints (2026-12-30)
| BRD ID | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| `BFR-021`–`023` | `POST /api/v1/crm/leads/{id}/activities`, `POST /contact-release` | Implemented | Pending DB | Explicit revocable contact-sharing consent |
| `BFR-026` | `POST /api/v1/visits/{id}/custody/issue`, `POST /custody/{id}/return` | Implemented | Pending DB | Key custody survives visit completion |
| `BFR-030`, `034`–`040` | `POST /api/v1/deals/{dealId}/legal/assign`, `/legal/{caseId}/decision`, `/agreements`, `/external-funds`, `/external-funds/{id}/acknowledge`, `/handover-record`, `/rental-renewal` | Implemented | Unit Tested | Advocate-only legal conclusion; proof != acknowledged |
| `BFR-042`–`043` | `POST /api/v1/billing/orders`, `POST /webhooks/razorpay`, `POST /refunds`, `POST /credit-notes` | Implemented | Security + Unit Tested | Raw-body HMAC-SHA256 `X-Razorpay-Signature`, invoice ownership, amount/currency match, webhook dedup, remaining refundable balance check |
| `SEC-001` | `GET /api/v1/auth/csrf`, `GET /api/v1/auth/me`, Bearer `JioGharSmart` | Implemented | Integration Tested | Signed HMAC-SHA256 mobile Bearer tokens + antiforgery CSRF token endpoint |
| `SEC-002` | `GET /api/v1/deals/{dealId}`, `POST /api/v1/deals/{dealId}/advance`, `POST /api/v1/offers/{offerId}/accept` | Implemented | Unit + Integration Tested | Participant IDOR check (`BuyerUserId`/`OwnerUserId`), server-derived `PropertyId` & gate checks |
| `SEC-003` | `POST /api/v1/documents/upload`, `GET /grants/{grantId}/view`, `GET /gates/{caseId}` | Implemented | Unit Tested | `caseId` required on upload; `Passed=false` if checklist empty; recipient/expiry/revocation enforced on grant view |
| `SEC-004` | `POST /api/v1/crm/leads/{leadId}/activities`, `contact-release`, `contact-release/{grantId}/revoke`, `POST /api/v1/visits` | Implemented | Compiled | RM/Owner resource ownership enforced; `Published` listing & `PropertyId` resolved server-side; custodian check on key custody |
| `M2-M3` | `GET /api/v1/listings/{id}`, `PUT /draft`, `POST /media`, `pause`, `withdraw`, `reconfirm`, `GET /api/v1/catalogue/compare`, `requirements` | Implemented | Unit Tested | Server-side 10-step draft resume, revision history, duplicate check, G1/BrokerRisk gates, comparison |
| `M4-M5` | `POST /api/v1/visits/{id}/reschedule`, `cancel`, `GET /field-agenda`, `GET /api/v1/offers/my`, `POST /counter`, `reject`, `withdraw` | Implemented | Compiled | Atomic slot conflict checks, offer counter/reject/withdraw |
| `M9-M10` | `GET /api/v1/support/tickets/queue`, `POST /assign`, `resolve`, `GET /api/v1/reports/revenue`, `sla`, `export` | Implemented | Compiled | Staff ticket queue/assignment/resolution + revenue/SLA/audited exports |

## Runtime & Database Readiness (2026-12-30)
- **API & Worker Runtime:** `JioGhar.Api` (`/health/live`, `/health/ready`, `/swagger/v1/swagger.json`, `/api/v1/auth/csrf`, `/api/v1/content/claims-policy`) and `JioGhar.Worker` verified starting cleanly on `Development` with User Secrets (`ConnectionStrings:DefaultConnection`).
- **PostgreSQL `jioghar_dev` Status:** **LIVE & Verified** on `localhost:5432` as `jioghar` (`PostgreSQL 17.5`). All SQL scripts `0003`–`0036` have been executed and validated: **11/11 module schemas**, **52/52 entity tables**, **11/11 `__EFMigrationsHistory` tables** (`28` applied migrations), seed data (`0015`), and `5` dev accounts (`0031`). Latest Release `JioGhar.Api` is **Deployed on `http://localhost:5000`** with CORS exposing `ETag` and **164/164 live Swagger paths** synced into [jioghar-v1.yaml](file:///c:/Users/sayye/source/repos/jioghar/contracts/openapi/jioghar-v1.yaml).
- **Live E2E Resale Acceptance (`2026-12-30`):** **End-to-End Accepted** — `ListingId=b924de2f-3c1d-4da8-bb50-7946a2a354a2`, `DealId=5fc2a39e-b7f5-4208-9099-cbf384c31943` (`JG-D-2026-964585`), `FinalDealStage=Closed`, `CapturedPaise=5000000`.

## P0 & P1 Acceptance Remediation Batch (2026-12-30)
| BRD ID | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| `BFR-007`–`013` | `PUT /api/v1/listings/{id}/draft`, `POST /request-changes`, `GET /corrections` | Integrated & Tested | Integration + Live Tested | `If-Match` mandatory (`428` if missing, `412` if stale); `RequestChanges` persists `ListingRevision` correction history |
| `DWF-004`–`009` | `POST /api/v1/documents/upload`, `GET /my`, `GET /grants/my`, `GET /queue` | Integrated & Tested | Integration Tested (`403`) | `Upload` enforces `CanAccessCaseAsync(caseId)`; `my` includes `CaseId`; staff review queue & recipient grants added |
| `BFR-068`, `071`, `073` | `POST /api/v1/representative/owner-confirm`, `GET/POST /capacity`, `/capacity/override` | Integrated & Tested | Integration + Live Tested (`403`) | `OwnerConfirm` verifies `PrimaryOwnerUserId` & persists on `BrokerRiskCase` + `AuditEvent`; persisted `RepresentativeCapacityOverride` |
| `BFR-075`–`078` | `GET /api/v1/loan/applications/{dealId}` | Integrated & Tested | Compiled & Verified | Restricted to `deal.BuyerUserId` or `OperationsManager`/`LegalReviewer` (owners/sellers blocked with `403`) |
| `BFR-021`, `025`–`027` | `GET /api/v1/crm/staff/eligible`, `GET /api/v1/visits/slots/{listingId}`, `GET /custody/unreturned` | Integrated & Tested | Live Tested | Eligible RM/FE directory; available non-overlapping visit slots; `FieldExecutive` custody scoped to `CustodianUserId` |
| `BFR-031`–`038` | `GET /api/v1/deals/{dealId}/workspace` | Integrated & Tested | Live Tested | Extended with `NextAction`, `Gates` (`G0`–`G6` + blockers), `RequiredDocuments`, `OfferHistory` |
| `BFR-056`, `MOB-001` | `GET /api/v1/admin/users`, `GET /users/{id}`, `DELETE /roles/{role}`, `GET /api/v1/system/app-policy` | Integrated & Tested | Integration + Live Tested | Admin user directory, role revocation (revokes mobile tokens + audit), anonymous app policy |
| `BFR-081` | `GET/POST /api/v1/society/configs`, `GET/POST /transfer/{dealId}/checklist`, `POST /transfer/items/{itemId}/status` | Integrated & Tested | DB + Compiled | Persisted `deals.society_configs` & `deals.society_transfer_items` (`0036`) |
| `BFR-016` | `GET /api/v1/specialist-orders/catalogue`, `POST /`, `GET /my` | Integrated & Tested | Integration + Live Tested | Specialist service catalogue & referral-disclosure-enforced orders |
| `BFR-059` | `POST /api/v1/imports/properties/dry-run`, `POST /execute` | Integrated & Tested | Integration + Live Tested | Admin/Ops batch property import with duplicate check & Draft-only persistence |

## BRD V3.1 Part V — Smart Discovery, Personalization & Immersive Experience (`SD-001`–`SD-035`)
> **DB Note:** SQL scripts `0037`–`0040` are **Executed & Verified** on `jioghar_dev` (`67` tables total), and `POST /api/v1/configuration/property-attributes/seed-v31` has seeded the **22** V3.1 attributes, `DEFAULT_MATCH` policy, and sample POIs. All V3.1 Tier A/B and Admin endpoints are **Live on `http://localhost:5000`**.

| BRD ID | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| `SD-002` | `GET /api/v1/catalogue/attribute-definitions`, `GET/POST/PUT/submit/publish/retire/seed-v31 /api/v1/configuration/property-attributes` | Implemented (Awaiting SQL `0037`) | Unit + Integration (`422` policy) | Dynamic attributes, ETag cache, independent reviewer, sensitive-trait policy rejection |
| `SD-003`, `SD-004` | `PUT /api/v1/listings/{id}/rental-terms`, `PUT /api/v1/listings/{id}/attributes` | Implemented (Awaiting SQL `0038`) | Compiled | Mandatory `If-Match` (`428`/`412`), rental terms, neutral occupancy/pets/smoking |
| `SD-001`, `SD-006`, `SD-007` | `GET /api/v1/catalogue/search/advanced` | Implemented (Awaiting SQL `0038`) | Integration (`400` on `Sell`) | Faceted Buy/Rent search, OR/AND/range/null semantics, bounds, facet counts |
| `SD-005`, `SD-008`–`SD-010` | `GET/POST/PUT/DELETE /api/v1/catalogue/requirement-profiles`, `GET /{id}`, `POST /api/v1/catalogue/matches` | Implemented (Awaiting SQL `0037`–`0038`) | Compiled + ETag/`412` | Multi-profile, `ETag`/`If-Match` `412`, Must/Nice/None, 60% coverage threshold, explainable reasons |
| `SD-011`–`SD-013` | `GET /api/v1/catalogue/compare/smart`, `POST /api/v1/catalogue/cost-estimates` | Implemented | Unit + Integration Tested | Provenance/revision/media compare; rental move-in/recurring without double-count; Purchase EMI incl. `0%` zero-rate + `UnknownFields` |
| `SD-014` | `GET /api/v1/catalogue/listings/{id}/trust` | Implemented (Awaiting SQL `0038`) | Compiled | Public privacy-safe Trust Passport (identity, risk, media, availability recency) |
| `SD-015`, `SD-016`, `SD-029` | `GET/PUT /api/v1/communications/search-alerts`, `POST /insight-event`, `GET /reporting/owner-listings/{id}/insights`, `/reporting/demand` | Implemented (Awaiting SQL `0038`–`0039`) | Compiled | Opt-in alerts, deduped views/saves, cohort suppression (`minCohortSize=10`) |
| `SD-017`–`SD-021` | `POST /listings/{id}/media/upload-session`, `/register`, `GET /api/v1/media/{id}/download`, `POST /tours`, `POST /media/{id}/scan`, `/review`, `POST /tours/{id}/review`, `GET /catalogue/listings/{id}/tour|media|floor-plan` | Implemented (Awaiting SQL `0038`) | Unit + Integration (`422` 2:1 ratio + upload-session) | Scoped upload grant, rejects flat photos as 360, scan-before-approve, safe derivative download, independent reviewer, hotspot validation |
| `SD-022`–`SD-024` | `POST /api/v1/catalogue/parse-search`, `GET /listings/{id}/locality`, `POST /commute-estimates` | Implemented (Awaiting SQL `0038` for POIs) | Unit + Integration Tested | Deterministic Hinglish/English NL parser (`25 hazaar` -> `2,500,000` paise), honest route fallback |
| `SD-025`–`SD-027` | `GET/POST /api/v1/catalogue/shortlists`, `GET /{id}`, `/invite`, `/accept-invite`, `/items`, `DELETE /items/{listingId}`, `/comments`, `DELETE /members/{id}`, `POST /api/v1/visits/plans`, `GET /api/v1/post-possession/move-in-inventory/{dealId}` | Implemented (Awaiting SQL `0038` for shortlists) | Compiled | Scoped expiring invite tokens, Viewer/Editor roles, revocation, multi-visit buffer planner, deal move-in inventory read |
| `SD-030`–`SD-034` | Tier C Approval-Gated Backlog | Tracked (Not Activated) | N/A | Live video visits, AI virtual staging, AR furniture, price intelligence, extended voice/NLU require explicit provider/commercial/privacy approval |

## Admin & Staff Governance Batch (2026-12-31)
> **DB Synced (`0041`–`0042` Executed):** [0041_seed_second_admin_reviewer.sql](file:///c:/Users/sayye/source/repos/jioghar/database/14_seed_data/0041_seed_second_admin_reviewer.sql) (2nd disposable Admin/Reviewer `+919000000010` / `admin2.dev@jioghar.local`) and [0042_catalogue_import_batches.sql](file:///c:/Users/sayye/source/repos/jioghar/database/15_incremental_updates/0042_catalogue_import_batches.sql) (`catalogue.import_batches`) are **Executed & Verified** on `jioghar_dev` (**68** tables, **33** applied migrations).

| BRD / Screen | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| `BFR-056`, `UX-050/054` | `DELETE /api/v1/admin/users/{id}/roles/{role}`, `GET /restrictions`, `POST /restrictions/{id}/lift`, `POST /revoke-sessions`, `GET /audit` | Implemented & Deployed | Integration Tested | Last-admin `409 LAST_ADMIN_PROTECTED`, independent restriction lift, session revocation, filtered/paginated audit |
| `BFR-049`, `UX-052` | `POST /api/v1/admin/privacy/deletion-requests/{id}/decision` | Implemented & Deployed | Compiled | `Administrator`/`LegalReviewer` decision with retention explanation & audit |
| `SD-017`–`021`, `SDUX-014` | `GET /api/v1/media/queue`, `POST /media/{id}/scan`, `/review`, `POST /tours/{id}/review` | Implemented & Deployed | Integration Tested (`200`/`403`/`400`) | Paginated moderation queue with `allowedActions`; `scannerEngine` + `scanReportHash` required; `DocumentReviewer` & `VerificationReviewer` roles |
| `SD-002`, `SD-009` | `GET /api/v1/configuration/property-attributes/{id}/history`, `GET/POST /configuration/match-policies`, `POST /{id}/activate` | Implemented & Deployed | Integration Tested | Attribute revision + audit trail; independent match-policy activation |
| `BFR-059`, `UX-056` | `GET /api/v1/imports/properties/batches`, `GET /batches/{id}`, `POST /dry-run`, `POST /batches/{id}/execute` | Implemented (Awaiting SQL `0042` for batch persistence) | Integration Tested (`dry-run`) | Immutable SHA-256 `ImportBatch`, independent approver (`403` self-approve), `OwnerConsentVerified`, Draft-only import |
| `UX-055/062` | `GET/POST /api/v1/admin/content/pois`, `GET /admin/operations/provider-health`, `/failed-jobs`, `POST /outbox/{id}/retry`, `POST /api/v1/reports/export` | Implemented & Deployed | Integration Tested (`200`/`403`) | Governed POIs with `SourceAttribution`, real DB/storage/webhook/quarantine health, audited job retry, CSRF-protected POST report export |

## BRD V3.2 Part VI — Broker-Free Commercial Launch (`BL-001`–`BL-024`, 2026-12-31)
> **Pending Manual SQL (`0043`–`0046`):** Run `0043_catalogue_v32_assistance_grants.sql`, `0044_crm_v32_intakes_sourcing_referrals.sql`, `0045_configuration_v32_outreach_campaigns.sql`, and `0046_billing_v32_operating_costs.sql` on `jioghar_dev` as `jioghar`.

| BRD ID | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| `BL-001`–`003`, `BL-014` | `GET /api/v1/catalogue/home`, `GET /api/v1/catalogue/share/{listingId}` | Implemented & Deployed | Integration Tested (`200`/`410`) | Search-first public home, active zones, honest empty recovery, `410 Gone` on withdrawn/unpublished share |
| `BL-004`–`007` | `POST/GET /api/v1/listings/{id}/assistance-grants`, `POST /{grantId}/revoke`, `POST/GET /api/v1/crm/owner-intakes/*` (`/my`, `/queue`, `/assign`, `/schedule`, `/outcome`) | Implemented (Awaiting SQL `0043`–`0044`) | Unit + Compiled | Time-limited revocable assistance grants; idempotent owner intake & field scheduling |
| `BL-008`–`010` | `POST/GET /api/v1/crm/sourcing-cases/*` (`/my`, `/queue`, `/assign`, `/match-links`, `/close`), `GET /api/v1/reporting/demand/board` | Implemented (Awaiting SQL `0044` for cases) | Integration Tested (`demand/board`) | Consent-gated Find My Home sourcing; public Live Demand Board with `minCellThreshold=5` suppression |
| `BL-011`–`013`, `BL-015` | `GET/POST /api/v1/configuration/outreach-campaigns`, `POST /{id}/activate`, `GET /api/v1/campaigns/{code}`, `GET/POST /api/v1/crm/referrals/*` (`/my`, `/claim`) | Implemented (Awaiting SQL `0044`–`0045`) | Unit + Integration (self-referral) | Society permission-backed QR campaigns, first-touch attribution, self-referral blocked (`422`), rewards disabled by default |
| `BL-018`–`021` | `GET/POST /api/v1/billing/operating-costs`, `POST /{id}/approve`, `/correct`, `GET /api/v1/reporting/growth`, `/conversion`, `/contribution` | Implemented (Awaiting SQL `0046` for opex) | Unit + Compiled | Independent opex approval, correction history, founder funnel & contribution margin (excl. property funds) |

## Multilingual Support (`en`, `hi-latn`, `mr` — 2026-12-31)
> **Pending Manual SQL (`0047`):** Run [0047_configuration_multilingual_translations.sql](file:///c:/Users/sayye/source/repos/jioghar/database/15_incremental_updates/0047_configuration_multilingual_translations.sql) (`translations_json` on `configuration.property_attribute_definitions`) on `jioghar_dev`, then re-run `POST /api/v1/configuration/property-attributes/seed-v31` to populate Hinglish & Marathi labels.

| Feature | Endpoint | Status | Test Status | Notes |
|---|---|---|---|---|
| User Language Sync | `GET/PUT /api/v1/identity/language`, `PUT /api/v1/identity/profile` | Implemented & Deployed | Integration Tested (`mr`/`en`) | Normalizes `en`, `hi-latn` (Latin Hinglish), `mr` (Devanagari Marathi) with `en` fallback |
| Localized Catalogue | `GET /api/v1/configuration/localization/catalogue?lang=en\|hi-latn\|mr` | Implemented & Deployed | Unit + Integration Tested | Filters, matching reasons, stable error codes, approved service-plan descriptions & notification/SMS/push templates |
| Attribute Labels | `GET /api/v1/catalogue/attribute-definitions?lang=en\|hi-latn\|mr` | Implemented (Awaiting SQL `0047`) | Unit Tested | Resolves localized `DisplayName` with `Accept-Language` fallback and `lang`-scoped `ETag` |

### 31 December 2026 — admin attribute governance continuation
- Source build successful (0 warnings/errors); isolated updated local service `http://127.0.0.1:5099` healthy for the test only. Existing running API on port 5000 was not restarted. No additional SQL was executed or needed for these source changes.
- `GET /api/v1/configuration/property-attributes/{id}` returns full definition, current `version`, `allowedActions` and quoted `ETag: "v{version}"`. List returns same projections. Allowed actions are `edit`/`submit` for own Draft, `publish`/`return` for independent PendingReview reviewer, `retire` for independent reviewer of Published. Missing/stale If-Match 428/412, disallowed actor/state 403, invalid metadata 422, duplicate working version 409. PUT draft and POST submit/return/publish/retire require current revision; review reasons 1–400 chars on return/publish/retire. Publication supersedes prior versions in serializable config transaction. Creation 201 receipt; verify detail before updating UI. Audit history/idempotency/outbox and match-policy scope outstanding; no full acceptance.
- `GET /api/v1/reporting/demand` adds `metric: distinct-profile-owners`, counts distinct profile owners with recorded consent via DB, suppresses below threshold 10. Updated endpoint returned 200 and metric/suppression verified. Positive nonempty eligible cohort, analytics consent and scoped reporting still require tests. Legacy counts must not be displayed as distinct owners.
- Live updated admin smoke: 24 assertions passed. New maker-side lifecycle: 14 assertions passed, including real create/edit/submit readback, 409/428/412, self-decision 403, public invisibility and demand metric. Disposable fixture `69285975-25b5-4f70-8fb6-dafcc78de4d8` (`qa_admin_attr_727e88645eb1`) is nonpublic PendingReview, marked QA do not publish. No seeded definition/customer/deal/payment mutation. Independent reviewer test still requires a distinct approved dev staff account.
- Focused domain tests 4/4; frontend admin contract tests 11/11; Angular staff app/spec strict compilation passed. Existing browser production-build/Playwright restriction and full device journeys still outstanding. See ADMIN_COMPLETION_REPORT.md for pending admin modules and evidence.


## Admin & Commercial Governance Endpoints (Priorities 1–5 — 2026-12-31)
| Area | Endpoint | Auth / Roles | Notes |
|---|---|---|---|
| Priority 1 | `GET /api/v1/admin/customers/{userId}/summary` | `Administrator`, `OperationsManager` | Customer/Owner profile, active roles, owned listings, intakes, sourcing cases, deals count |
| Priority 1 | `POST /api/v1/configuration/masters/{id}/deactivate` | `Administrator`, `OperationsManager` | Deactivates master lookup item with `AuditEvent` |
| Priority 1 | `PUT /api/v1/configuration/service-zones/{code}` | `Administrator`, `OperationsManager` | Updates service zone name, city, enabled flag, IST operating hours |
| Priority 2 | `GET /api/v1/admin/referrals/queue`, `POST /api/v1/admin/referrals/{id}/approve-reward` | `Administrator`, `OperationsManager` | `409` if `commercialPolicyApproved=false`, `403` self-approval |
| Priority 3 | `PUT /api/v1/billing/quotes/plans/{planId}`, `POST /plans/{planId}/approve`, `/retire` | `FinanceUser`, `Administrator` | Effective-dated free/paid package terms, visit allowance, entitlements, cancellation/refund policies |
| Priority 3 | `GET/POST /api/v1/billing/quotes/promos`, `POST /promos/{promoId}/activate` | `FinanceUser`, `Administrator` (`GET` also `OperationsManager`) | Independent approver (`403` self-approval) + usage quota |
| Priority 3 | `POST /api/v1/billing/quotes/{quoteId}/upgrade` | Authenticated | Creates new `ServiceQuote` snapshot while preserving historical accepted quote records |
| Priority 4 | `GET /api/v1/admin/billing/refunds`, `POST /api/v1/admin/billing/refunds/{id}/approve` | `FinanceUser`, `Administrator` | `403` self-approval |

## P0 Runtime Remediation & Staff Directories (2026-12-31 Later Checkpoint)
| Area | Endpoint | Auth / Roles | Notes |
|---|---|---|---|
| Readiness | All V3.2 & Reporting routes | Same as endpoint | Standardized `503 ProblemDetails` (`SCHEMA_MIGRATION_PENDING` / `SCHEMA_PERMISSION_PENDING` for `42P01`/`42703`/`42501`); zero HTTP 500s on unmigrated/ungranted tables |
| Staff Property Directory | `GET /api/v1/listings`, `GET /api/v1/listings/{listingId}/staff-detail` | `Administrator`, `OperationsManager`, `ListingModerator`, `DocumentReviewer`, `LegalReviewer`, `RelationshipManager`, `FieldExecutive` | All-status paginated directory + `allowedActions`, redacts `PrivateUnitNumber` |
| Staff User Directory | `GET /api/v1/admin/users` | `Administrator`, `OperationsManager` | Server-side `role`, `status`, `userKind`, `serviceZoneCode`, `search`, `page`, `pageSize` with PII masking |
| Society & Queues | `GET /api/v1/society/configs`, `GET /api/v1/admin/deals/queue`, `/loans/queue`, `/invoices/queue` | Staff roles | Paginated operational queues |
| Commercial Plans | `GET /api/v1/billing/quotes/plans` (public), `GET /api/v1/billing/quotes/plans/staff` (staff) | Public / `FinanceUser`, `Administrator`, `OperationsManager` | Public returns only active approved non-retired plans; staff sees full lifecycle |
| 360 & Media Security | `GET /api/v1/catalogue/listings/{id}/tour`, `/media`, `/floor-plan`, `POST /api/v1/admin/qa/seed-immersive-fixture/{listingId}` | Anonymous read / `Administrator` (Dev-only QA seed) | Enforces `ListingRevision == listing.Version`, `ScanStatus.Clean && ReviewStatus.Approved`, and same-tour valid hotspots |
| Localization | `GET /api/v1/catalogue/attribute-definitions?intent=Buy&lang=en|hi-latn|mr` | Anonymous | `42703` fallback resolves `en`, `hi-latn`, `mr` labels from `LocalizationCatalog` even before `0047` executes |

## Gap-Audit Management Operations Completed (2026-12-31)
| Module | New Endpoints | Auth / Roles |
|---|---|---|
| Masters & Zones | `PUT /api/v1/configuration/masters/{id}`, `POST /masters/{id}/reactivate`, `GET /service-zones/{code}`, `PUT /service-zones/{code}` (with `pincodes`) | `Administrator`, `OperationsManager` |
| Match Policies & POIs | `PUT /api/v1/configuration/match-policies/{id}`, `POST /match-policies/{id}/retire`, `PUT/DELETE /api/v1/admin/content/pois/{id}` | `Administrator`, `OperationsManager` |
| Society Config | `PUT /api/v1/society/configs/{societyCode}` | `OperationsManager`, `Administrator` |
| Identity & Privacy | `POST /api/v1/admin/users`, `PUT /api/v1/admin/users/{userId}`, `GET /api/v1/admin/privacy/deletion-requests` | `Administrator` (`PUT` also `OperationsManager`, `deletion-requests` also `LegalReviewer`) |
| Tasks & Verification | `GET /api/v1/admin/tasks/my`, `GET /api/v1/admin/verification/identity-queue` | Staff roles / `VerificationReviewer` |
| Acquisition & Commercial | `GET/POST /crm/owner-intakes/{id}/cancel`, `GET /crm/sourcing-cases/{id}`, `PUT/POST /outreach-campaigns/{id}/pause`, `PUT/POST /billing/quotes/promos/{promoId}/retire`, `POST /admin/referrals/{id}/decline`, `POST /billing/operating-costs/{id}/withdraw` | Staff / `FinanceUser` / `OperationsManager` / `Administrator` |
| Transaction & Support Queues | `GET /admin/visits/queue`, `POST /admin/visits/{visitId}/assign-field`, `GET /admin/offers/queue`, `GET /admin/legal/queue`, `GET /admin/rentals/queue`, `POST /admin/rentals/{dealId}/exit`, `GET /admin/specialist-orders/queue`, `POST /support/tickets/{ticketId}/escalate`, `/reopen` | Role-scoped staff |

## 2026-12-31 Final Defect Remediation & Hardening
- **Operating Costs (`POST /api/v1/billing/operating-costs/{id}/withdraw`):** Replaced invalid `Correct(0)` call with `OperatingCostRecord.Withdraw(...)` (`OperatingCostStatus.Withdrawn = 4`, `409` if already `Approved`). `Correct(...)` now clears `ApprovedByUserId` so corrected expenses require independent re-approval; `FounderReportingController.GetRevenueAndContribution` includes only `OperatingCostStatus.Approved`.
- **Owner Intake & Sourcing Scope (`GET /api/v1/crm/owner-intakes/{id}`, `/sourcing-cases/{id}`, `match-links`, `close`, `outcome`):** Details now mask `VerifiedContact`, omit `IdempotencyKey`, enforce non-admin assignment scope, and expose `AllowedActions`. Terminal `OwnerIntake` outcomes (`Withdrawn`, `Duplicate`, `Ineligible`, `Published`) clear `NextAction` & `FollowUpAtUtc`. `LinkSourcingMatches` validates all `listingIds` are `Published` (`422` otherwise); customer `close` restricted to `Withdrawn`/`ClosedUnmatched`.
- **Campaign & Promo Validity (`PUT /api/v1/configuration/outreach-campaigns/{id}`, `/billing/quotes/promos/{promoId}`):** Now persist `EffectiveFromUtc` and `EffectiveToUtc` (`400` if `EffectiveToUtc <= EffectiveFromUtc`).
- **Support, CRM Leads & Specialist Orders:** Added `GET /api/v1/support/tickets/{id}` (full description, resolution notes, allowedActions), `SupportOfficer` role support, `Escalate` SLA tightening, `GET /api/v1/crm/leads/{leadId}` (scoped detail + activities), recipient validation on `contact-release`, and specialist-filtered `GET /api/v1/admin/specialist-orders/queue`.
- **Listings `allowedActions`:** `StaffDirectory` now restricts `pause`/`withdraw` actions on `Published` listings to the primary owner.

## 2027-01-01 CSRF, Requirement Profile, Intake/Sourcing & Offer Hardening
- **CSRF Validation (`CookieCsrfValidationFilter.cs`):** Fixed scheme check to enforce `IAntiforgery.ValidateRequestAsync` on ALL unsafe cookie-authenticated methods (`POST`/`PUT`/`PATCH`/`DELETE`) while exempting `Bearer` mobile callers and unauthenticated OTP endpoints (`400 CSRF_VALIDATION_FAILED` on missing/invalid CSRF).
- **Requirement Profiles (`SmartDiscoveryController.cs`):** `PUT` and `DELETE /api/v1/catalogue/requirement-profiles/{id}` both require `If-Match` (`428` missing, `412` stale), validate budget/area/bedroom bounds, return `ETag` on `POST`/`PUT`, and `DELETE` disables linked `SavedSearchAlerts`.
- **Owner Intakes & Sourcing (`CommercialLaunchController.cs`):** `POST /api/v1/crm/owner-intakes` derives `VerifiedContact` from authenticated `IdentityDbContext` user (`NormalizedMobile`), scopes `Idempotency-Key` by `actor + operation` (`409` on payload mismatch). `POST /api/v1/crm/sourcing-cases` validates `ProfileId` ownership (`403`) and actor-scoped idempotency (`409`).
- **Offers (`OffersController.cs`):** Added `GET /api/v1/offers/{offerId}` (participant-scoped detail with `AllowedActions`).

### CSRF Verification Note (`live-requirement-profile-lifecycle.ps1`)
- Confirmed `Program.cs` CSRF middleware enforces `X-CSRF-TOKEN` + `IAntiforgery.ValidateRequestAsync` on all unsafe cookie-authenticated requests (`POST`/`PUT`/`PATCH`/`DELETE`), returning `400 CSRF_VALIDATION_FAILED` when `X-CSRF-TOKEN` is omitted (verified by `SecurityIntegrationTests.Cookie_Put_RequirementProfile_Without_Csrf_Should_Return_400` and live `Invoke-WebRequest` without `X-CSRF-TOKEN` returning `400`).
- Root cause of `No-CSRF update HTTP 200` in Windows PowerShell 5.1 when running `apps/jioghar-web/tests/live-requirement-profile-lifecycle.ps1`: `Invoke-RestMethod -WebSession $session.cookie -Headers @{ 'X-CSRF-TOKEN' = ... }` in Windows PowerShell 5.1 mutates `$session.cookie.Headers` in-place, so subsequent `-NoCsrf` calls reusing `$session.cookie` still transmit `X-CSRF-TOKEN` on the wire unless `$session.cookie.Headers.Remove('X-CSRF-TOKEN')` is called (or PowerShell 7 / `HttpClient` is used). All 11 other assertions in `live-requirement-profile-lifecycle.ps1` passed.
