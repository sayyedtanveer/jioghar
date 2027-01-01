# JioGhar Admin — management action gap audit (31 December 2026)

This is a new checkpoint against the updated API_HANDOFF.md, ADMIN_BACKEND_COMPLETION.md and canonical OpenAPI (16:41). It supersedes older API-absence claims in the frontend tracker/prompt where explicitly noted below. Local development should expose all applicable implemented management actions to the authorized seeded administrator/staff; no extra frontend-only approval requirement should be invented. Existing server authorization, actual state transitions and validation remain authoritative. Historical financial and audit records use their applicable reversal/retirement/lifecycle actions, not arbitrary deletion.

## Verified live API evidence (localhost:5000)

- `/health/ready`: Healthy. Live Swagger and canonical OpenAPI contain 274 paths, with no canonical path missing from live Swagger; canonical has 301 HTTP operations. This is contract availability, not proof of successful writes.
- Previous 13 protected launch GETs retested with authorized seeded admin cookie and bearer, plus anonymous and BuyerTenant negative checks. Four returned 200; nine returned 503 in both credential modes. All 26 negative requests returned expected 401/403. No 500s in this batch. Owner intake explicitly returned `SCHEMA_PERMISSION_PENDING`.
- New staff directories separately retested with cookie and bearer: listings 200 (9), deals 200 (4), loans 200 (1), invoices 200 (2), society configs 200 (0), staff service plans 200 (1). Service-zone and master GETs also returned 200. Counts are actual returned total/projection, not public-inventory counts. No management writes performed in this audit.

### Existing endpoints blocked at runtime (not missing APIs)

| GET endpoint (prefix `/api/v1`) | Live result |
|---|---|
| `/crm/owner-intakes/queue` | 503, `SCHEMA_PERMISSION_PENDING` |
| `/crm/sourcing-cases/queue` | 503 |
| `/configuration/outreach-campaigns` | 503 |
| `/admin/referrals/queue` | 503 |
| `/billing/quotes/promos` | 503 |
| `/billing/operating-costs` | 503 |
| `/reporting/growth` | 503 |
| `/reporting/conversion` | 503 |
| `/reporting/contribution` | 503 |

Backend report identifies SQL 0043–0048 application-role privilege issue (`42501`) and provides `database/00_prerequisites/0049_grant_jioghar_permissions.sql` for developer execution. Confirm actual migration/privilege status; do not blindly rerun every SQL script. Retest these nine endpoints after the developer completes applicable prerequisites. Frontend did not execute SQL or modify backend.

## Module-by-module management action mapping

Actions listed as API available are present in the current contract; they are not claimed mutation-tested. Route/component inspection shows most pages expose reads/filters only. Existing actions must be wired and verified; missing operations below are backend work, not excuses to delay other UI actions.

| Module | API capabilities already published; frontend implementation required where absent | Missing/incomplete API contract to resolve |
|---|---|---|
| Dashboard / reports / demand insights | Existing metrics, pipeline, SLA, revenue, report export, demand board, growth/conversion/contribution; report UI exists | Runtime 503 for founder reports; confirm actual reporting filters/export result and cohort definition; not generic CRUD |
| My tasks / assignments | CRM lead, owner-intake, sourcing and support assignment commands | Unified personal/team task list, task create/update/complete/reassign with due dates and history, unless represented by existing scoped domain workflow |
| Staff users and roles | `/admin/users` GET with search/filter/paging, detail, grant/revoke role, restrict, lift restriction, revoke sessions; current StaffAccess screen mostly reads | `POST /admin/users` for authorized staff invitation/creation is advertised in backend report but absent from live and canonical; admin profile edit if required; explicit allowed-actions and territory scope |
| Customer / owner management | `/admin/users?userKind=...` and `/admin/customers/{userId}/summary`, existing access actions | Authorized customer/owner profile correction/update and lifecycle management distinct from self-profile; safe intake-linked create/invite if required, audit/history. Do not impersonate customer or bypass consent |
| Published and unpublished property management | **NEW live** `GET /listings` all-status, `/listings/{listingId}/staff-detail`; submit/publish/request-changes/pause/withdraw, revisioned draft and assistance grant commands exist. Frontend still uses published search | Verify staff `allowedActions` for each listing and actor; no new all-status list needed; close any genuine missing staff action or edit/assistance scope, not a generic hard-delete |
| Owner onboarding / demand sourcing | Owner intake queue/assign/schedule/outcome and sourcing queue/assign/match-links/close | Both queues 503; detail/history, reschedule/cancel, scoped filters/paging and explicit linked listing/requirements, allowed transitions if absent |
| Verification / broker-risk & appeals | Identity/co-owner decisions, risk queue/decision/appeal/decision, representative mandate/confirmation/capacity override, correction and publication actions; review page currently has correction action | Staff identity/co-owner/authority review queue and scoped details where existing participant reads insufficient; test all status transitions |
| CRM and leads | Queue, eligible staff, assign, activities, contact-release/revoke and status; assignment already wired | Complete frontend activities/status/contact workflow; verify lead follow-up and next-action scope; no blanket missing-CRM claim |
| Visits / field / keys | Field agenda, confirm, outcome, reschedule, cancel, issue and return custody, listing visits and slots; field outcome already wired | Dedicated all-operations visit directory and explicit field assignment command absent from canonical (confirm approved equivalent); staff-scoped visit detail and schedule/assignment history |
| Offers / deals | **NEW live** `/admin/deals/queue`; offers/counter/accept/reject/withdraw and deal advance/workspace | Staff offers queue/history with scoped action policy; case-scoped staff detail/allowed actions where participant workspace is insufficient; do not authorize staff to impersonate offer participants |
| Document Room / media | Queues, scan, review, download/share/replace/waive, tour review; frontend mostly read-only | Use existing review actions with eligible fixtures; case-scoped review/workbench provenance and preview access where not covered; no fake clean scan |
| Legal / agreement / registration | Deal legal assign/decision, agreement create/approve, external funds record/acknowledge | Staff legal/registration queue/detail, registration scheduling/status/proof commands if not covered by existing agreement/workspace, staff allowed actions |
| Home loan | **NEW live** `/admin/loans/queue`, lenders/checklist, application and deal application read | Staff lender management where BRD requires configurable lenders, application status/assignment/follow-up command and history; no fabricated sanctions |
| Society configuration and transfer / possession | **NEW live** `GET /society/configs`; POST config, checklist generate/read, item status, acknowledge; deal handover/handover-record | Society config edit and deactivate/reactivate absent; staff transfer/handover queue, scheduling and actual workflow history where absent |
| Rental operations / post-possession | Deal rental-renewal and post-possession utility/completion/inventory reads | Staff rental queue, rental exit/deposit claim/settlement management and renewal history: canonical currently does not expose complete lifecycle despite backend report saying completed; scoped post-possession cases as needed |
| Service packages / pricing / visit allowances | **NEW live** `/billing/quotes/plans/staff`, POST/PUT plans, approve/retire, free tier, visit allowance, entitlement/charges JSON, price/tax, payer, effective dates, fee milestone, cancellation/refund fields; frontend reads old public plan API | Typed supported fields for description, geography, durations, multiple milestones, customer categories and detailed entitlements if required; document exact supported JSON structure; preserve historical accepted quotes. No need to recreate base create/update API |
| Promotions/discounts | GET/POST/activate promos; current queue 503 | Edit draft, disable/retire and applicable package/geography/eligibility scope not fully exposed; runtime readiness first |
| Invoices / payments / refunds / disputes | **NEW live** `/admin/invoices/queue`; invoice create, order, receipt, refund, approval, credit note, settlements | Staff invoice detail/status/reconciliation and dedicated disputes assignment/resolution where absent. Use actual provider sandbox and approved commands; no fake payment or direct status override |
| Society Connect / campaigns | GET/POST campaign and activate; public QR lookup; current GET 503 | Edit draft, pause/retire/cancel, assignment/attribution/history as required; no need to recreate current create/activate |
| Owner referrals | Queue and approve reward; current GET 503 | Review/decline/close, reward history and approved commercial policy lifecycle; use actual server rule |
| Operating costs / profitability | GET/POST cost, approve, correct; current GET and founder reports 503 | Confirm draft edit/withdraw and report filters as applicable; use existing correction not direct deletion |
| Support and grievances | Support queue, assign, resolve, customer create | Escalate/reopen, comments/activity/history, grievance-specific status/SLA where not represented in existing support contract |
| Privacy | Deletion requests and decision endpoint | Legal hold/retention management and request history if required; not arbitrary user delete |
| Property attributes | GET/POST, detail, draft edit, submit, publish, return, retire, history; existing maker/checker UI | Existing lifecycle should stay working; confirm localized options, complete history and published-version behavior |
| Property types, amenities, locations, other masters | GET/POST masters, POST deactivate; frontend read only | PUT/PATCH master edit, reactivate, inactive/admin detail/list filter and dependency/readback support; verify category coverage for all required BRD masters |
| Service areas and hours | GET/POST service-zones; PUT by code supports name, city, enabled, opening/closing hours; frontend currently only list/filter/refresh | PUT does not accept pincodes; create request lacks hours; add PIN update, configurable weekly calendar if required, detail/activity and validation. Current create/edit subset should be wired, not delayed until optional improvements |
| Match policies | GET/POST and activate; page currently read only | Draft edit and retire/history/version lifecycle as applicable; correct report's `publish` path to actual `activate` |
| Locality/POI content | GET/POST `/admin/content/pois`; page currently read only | Edit/deactivate and editorial lifecycle/history |
| Company compliance / vault | GET/POST, status, upload, verify, export | Confirm correction/renewal/revocation/effective-dated policy management where applicable; verify existing actions rather than declaring absent |
| Audit logs | GET `/admin/audit`, audited report export | Read-only by design, filter/paging/export and detail; no log update/delete |
| Bulk import | GET batches/detail, POST dry-run, POST batches/{batchId}/execute; current screen validates/dry-runs only | Complete existing actual execute workflow and result readback, not invented CRUD; clarify cancellation and validation handling where necessary |
| Provider integration / job recovery | GET provider-health/failed-jobs, POST outbox retry; frontend reads only | Wire real retry and readback; verify job status/history and applicable filtering |
| Specialist requests | Public catalogue, customer create/my; staff menu exists | Dedicated staff scoped specialist order queue, service catalogue administration and assign/update/complete commands where applicable |

## Backend team's next action (copy this section)

Continue BRD V3.2 without breaking V3.0/V3.1. Read this audit and current API_HANDOFF.md. Do not reimplement the new working staff directories, staff plan list, existing command endpoints or localization preference APIs. First coordinate developer execution of applicable SQL prerequisites/0049 and retest all nine 503 reads. Then fill the genuinely missing/incomplete contracts listed in the right column, prioritizing master/service-zone editable fields, staff/customer/owner lifecycle, society/POI/match/promo/campaign lifecycle, task/visit/offer/legal/loan/transfer/rental/specialist staff queues and workflows, then other operational gaps. Resolve discrepancies between handoff and actual live Swagger (e.g. POST staff users, full rental exit/claim lifecycle). Reuse domain-specific operations, not unsafe generic status-setting. Use actual authorized local test fixtures, including independent reviewer where required by existing business rules, and provide request/response DTOs, role scope, action/state rules, documented errors and persisted readback. Enable real local development test paths; don't add arbitrary front-end-only gates or simulate a successful mutation. Keep production rules and earlier transaction functionality intact. Provide a consolidated exact method/path matrix and update API_HANDOFF/OpenAPI with real deployed evidence. Database scripts are executed manually by developer. No Git or Docker.

## Frontend delivery correction

Do not count an API read, route, menu or disabled button as management completion. Existing create/edit/lifecycle endpoints must get functional forms and actions using real API errors, authorization, persisted readback and E2E tests. Start with service-zones/master/configuration, staff access and society, then property/deal/loan/invoice directories, service plans, review/CRM/support, imports and provider operations; continue acquisition/reporting workflows independently while database readiness is resolved. Use approved existing design kit, no new design system. Local development must not arbitrarily block valid server-supported operations; test with disposable records, never destructively alter existing business or financial records. This audit is not an implementation or E2E acceptance claim.
