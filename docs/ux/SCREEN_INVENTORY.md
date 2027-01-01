# JioGhar — Complete 62-Screen Inventory (`UX-001`..`UX-062`)

| UX ID | Screen | BRD Refs | Role(s) | Route | API Prefix |
|---|---|---|---|---|---|
| `UX-001`..`UX-007` | Discovery, Search, Map, Detail, Gallery, Saved, Compare | `BFR-012`, `013`, `017`–`019` | Guest, Buyer, Tenant | `/discover`, `/search`, `/map`, `/property/:id`, `/saved`, `/compare` | `/api/v1/catalogue` |
| `UX-008`..`UX-010` | Sign-in/OTP, Profile/Prefs, Buyer Requirements | `BFR-001`, `003`, `020` | All Consumer | `/auth/sign-in`, `/account/profile`, `/requirements` | `/api/v1/auth`, `/api/v1/identity`, `/api/v1/catalogue` |
| `UX-011`..`UX-013` | Visit Request, My Visits, Visit Detail/Feedback | `BFR-025`–`027` | Buyer, Tenant | `/visits/request`, `/visits`, `/visits/:id` | `/api/v1/visits` |
| `UX-014`..`UX-020` | Offer Composer, Thread, Buyer Deal Workspace, Doc Room, Quote, Payment, Handover | `BFR-014`, `028`–`038`, `042` | Buyer, Tenant | `/offers/new`, `/offers/:id`, `/deals/:id`, `/deals/:id/docs`, `/billing/quotes/:id`, `/billing/pay/:id`, `/deals/:id/handover` | `/api/v1/offers`, `/api/v1/deals`, `/api/v1/documents`, `/api/v1/billing` |
| `UX-021`..`UX-031` | Owner Overview, Properties, Listing Wizard, ID/Authority, Preview, Visit/Offer Decisions, Doc Checklist, Upload, Sharing, Mandate | `BFR-002`, `005`–`015`, `025`–`033`, `DWF-001`–`010` | Owner, Co-owner, Rep | `/owner/overview`, `/owner/properties`, `/owner/list-property`, `/owner/authority`, `/owner/properties/:id/preview`, `/owner/visits`, `/owner/offers`, `/owner/documents`, `/owner/sharing`, `/owner/mandates` | `/api/v1/catalogue`, `/api/v1/verification`, `/api/v1/documents`, `/api/v1/deals` |
| `UX-032`..`UX-042` | Lead Inbox, Deal Pipeline, Staff Deal Detail, Moderation, Verification Queue, Review History, Advocate, Tasks, Visit Dispatch, Field Day, Field Completion | `BFR-021`–`027`, `034`, `044`–`046` | RM, Verifier, Advocate, Field, Ops | `/leads`, `/pipeline`, `/deals/:id`, `/moderation`, `/reviews`, `/reviews/:id`, `/legal`, `/tasks`, `/visits/dispatch`, `/field/today`, `/field/visits/:id` | `/api/v1/crm`, `/api/v1/deals`, `/api/v1/verification`, `/api/v1/visits` |
| `UX-043`..`UX-047` | Finance Dashboard, Refund/Dispute, Property Funds, Support Case, Trust/Abuse | `BFR-030`, `041`–`043`, `047`–`048` | Finance, Support, Trust | `/finance`, `/finance/refunds`, `/deals/:id/funds`, `/support`, `/trust` | `/api/v1/billing`, `/api/v1/support`, `/api/v1/verification` |
| `UX-048`..`UX-056` | Notifications, Reports, Staff/Perms, Config, Audit, Privacy, Restriction, CMS, Import | `BFR-024`, `049`–`056`, `059` | All / Admin | `/notifications`, `/reports`, `/admin/users`, `/admin/config`, `/admin/audit`, `/privacy`, `/restricted`, `/admin/cms`, `/admin/import` | `/api/v1/notifications`, `/api/v1/reporting`, `/api/v1/config`, `/api/v1/identity` |
| `UX-057`..`UX-062` | Rental Renewal/Exit, Loan/Tax, Specialist Order, Co-owner Approvals, Key/Original Custody, Integration Health | `BFR-006`, `016`, `026`, `037`, `040`, `055` | Owner, Tenant, Staff, Specialist | `/rentals/:id/renewal`, `/deals/:id/finance`, `/specialist/orders`, `/approvals`, `/custody`, `/admin/integrations` | `/api/v1/deals`, `/api/v1/billing`, `/api/v1/visits`, `/api/v1/config` |


## BRD v2.0 Additional Screens (`S-063`..`S-078` — Total 78 Production Screens)

| Screen ID | Screen | BRD Refs | Role(s) | Route | API Prefix |
|---|---|---|---|---|---|
| `S-063` | Company compliance dashboard | `BFR-062`, `087`, `088` | Admin | `/admin/compliance` | `/api/v1/company/compliance` |
| `S-064` | Company compliance vault | `BFR-086` | Admin | `/admin/compliance/vault` | `/api/v1/company/compliance` |
| `S-065` | Broker-risk review queue | `BFR-065`–`067` | Verification Reviewer | `/reviews/risk` | `/api/v1/risk` |
| `S-066` | Risk-factor detail | `BFR-065`–`067` | Verification Reviewer | `/reviews/risk/:caseId` | `/api/v1/risk` |
| `S-067` | Appeal submission | `BFR-070` | Suspended User | `/restricted/appeal` | `/api/v1/risk` |
| `S-068` | Appeal review | `BFR-070` | Operations Manager | `/trust/appeals` | `/api/v1/risk` |
| `S-069` | Owner-side confirmation | `BFR-068`, `073` | Owner | `/owner/confirm-representation` | `/api/v1/representative` |
| `S-070` | Representative mandate review | `BFR-071`, `072` | Legal Reviewer | `/legal/mandates` | `/api/v1/representative` |
| `S-071` | Loan eligibility calculator | `BFR-074` | Buyer | `/loans/eligibility` | `/api/v1/loan` |
| `S-072` | Lender comparison | `BFR-075`, `078` | Buyer | `/loans/lenders` | `/api/v1/loan` |
| `S-073` | Loan document readiness | `BFR-076` | Buyer | `/deals/:id/loan/checklist` | `/api/v1/loan` |
| `S-074` | Loan application tracker | `BFR-077` | Buyer | `/deals/:id/loan/tracker` | `/api/v1/loan` |
| `S-075` | Society transfer checklist | `BFR-079`, `080`, `082` | Buyer, Seller | `/deals/:id/society-transfer` | `/api/v1/society/transfer` |
| `S-076` | Society configuration | `BFR-081` | Admin | `/admin/societies` | `/api/v1/society` |
| `S-077` | Utility transfer guide | `BFR-083` | Buyer | `/deals/:id/utilities` | `/api/v1/post-possession` |
| `S-078` | Completion summary | `BFR-085` | Buyer, Seller | `/deals/:id/completion-summary` | `/api/v1/post-possession` |


## BRD V3.0 Native Mobile Supporting Screens (`M-001`..`M-008`)

| Screen ID | Screen / Variant | Trace | Channels |
|---|---|---|---|
| `M-001` | Splash/bootstrap, service/update/offline state | `MOB-001`, `015`, `018` | Android, iOS |
| `M-002` | Permission rationale & denied fallback (camera/photos/notifications) | `MOB-008`, `011` | Android, iOS |
| `M-003` | Native session expiry/recovery & device-session management | `MOB-003`, `005` | Android, iOS |
| `M-004` | Upload recovery & pending queue | `MOB-009` | Android, iOS |
| `M-005` | Notification deep-link recovery / expired target | `MOB-005`, `011` | Android, iOS |
| `M-006` | Payment return & pending verification | `MOB-014` | Android, iOS |
| `M-007` | Account deletion request / tracking; web companion route | `MOB-016` | Android, iOS, Web |
| `M-008` | App version/update & privacy/permission settings | `MOB-018`, `019` | Android, iOS |
