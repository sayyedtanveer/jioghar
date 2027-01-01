# JioGhar frontend screen-by-screen acceptance checkpoint — 1 January 2027

Scope: authoritative V3.2 BRD retains V3.0 (86 UX/S/M screen variants), V3.1 (18 SDUX) and V3.2 (10 BLUX): 114 references. Reconciled against existing source/routes, latest 31 Dec 22:15 API_HANDOFF, 22:16 OpenAPI and earlier/live test evidence. Routes and wired clients do not constitute acceptance. This matrix supersedes stale implementation notes in the original 86-row tracker; it does not claim every screen rendered or tested on device. Consumer (C) includes Angular and shared React Native; S = staff/admin; F = field; native M includes Android and iOS. For detailed original trace and route/API evidence see FRONTEND_PROGRESS, ADMIN_FRONTEND_COMPLETION, UI_UX_REDESIGN_PROGRESS, FRONTEND_API_REQUESTS and API_HANDOFF.

Status: Implemented subset means the existing product supports some stated journey; dependency or acceptance conditions are explicitly listed. Awaiting API means a contract/business rule is not sufficient, not necessarily that a URL is absent. Verification is separate from visual approval.


## V3.0 - Core and variants
| Screen | BRD reference / experience | Channel / trace | Status | Remaining evidence / frontend or API gap |
|---|---|---|---|---|
| UX-001 | Discovery landing | BFR-017, BFR-057, BFR-064 | Implemented subset / acceptance pending | Live discovery and approved inventory; collection/empty recovery and visual acceptance. |
| UX-002 | Search results | BFR-017 | Implemented subset / acceptance pending | Advanced search and facet filters wired; verify server-wide totals, all refinement interactions and mobile controls. |
| UX-003 | Map results | BFR-018 | Implemented subset / dependency pending | Approximate location and external map; approved coordinates, provider routing/attribution and privacy. |
| UX-004 | Property detail | BFR-012, BFR-013, BFR-021, BFR-064 | Implemented subset / acceptance pending | Published detail, approved media, visits/enquiry; full live content and media fixture. |
| UX-005 | Gallery / floor plan | BFR-009 | UI / device evidence pending | Gallery, floor plan and panorama guards; approved raster media and device evidence. |
| UX-006 | Saved homes | BFR-019 | API Integrated / tested subset | Synced favorites and scoped shortlist create/detail/add/remove/comment; live cookie/bearer readback; invite and CSRF pending. |
| UX-007 | Property comparison | BFR-019 | Implemented subset / acceptance pending | Comparison and cost estimates; verified eligible true-cost terms and device evidence. |
| UX-008 | Sign in / OTP | BFR-001 | Implemented subset / acceptance pending | Seed OTP cookie/bearer tests; actual delivery, onboarding and device release. |
| UX-009 | Profile / preferences | BFR-001, BFR-003 | Implemented subset / acceptance pending | Language/profile preference; consent/device session tracking. |
| UX-010 | Buyer requirements | BFR-020 | Implemented subset / acceptance pending | Basic requirements, sourcing, saved profile edit/removal and alert preference; 10 live profile lifecycle assertions, CSRF failure and device/visual acceptance pending. |
| UX-011 | Visit request | BFR-025 | Implemented subset / acceptance pending | Real slots/create/cancel previously tested; capacity conflicts and booking device journey. |
| UX-012 | My visits | BFR-025 | API Integrated / tested subset | Own visits plus non-binding planner suggestions; holds, actual capacity, browser/device acceptance pending. |
| UX-013 | Visit detail / feedback | BFR-018, BFR-027 | Implemented subset / acceptance pending | Visit detail, cancel/reschedule; feedback/no-show and device evidence. |
| UX-014 | Offer composer | BFR-028, BFR-039 | Implemented subset / acceptance pending | Offer submission tested previously; version/allowed counter actions and concurrency. |
| UX-015 | Offer thread | BFR-028, BFR-029 | Implemented subset / acceptance pending | Offer thread; server-authoritative next actor and complete negotiation E2E. |
| UX-016 | Buyer deal workspace | BFR-023, BFR-031, BFR-035 | Tested subset | Persisted participant workspace verified; complete transaction gate/actions. |
| UX-017 | Buyer document room | BFR-033 | Implemented subset / acceptance pending | Secure case upload/checklist/review; scoped review, sharing, revocation. |
| UX-018 | Service quote / agreement | BFR-014 | Implemented subset / acceptance pending | Actual quote/agreement read; versioned acceptance, mandate and commercial policy. |
| UX-019 | Service payment / receipt | BFR-042 | Tested subset | Receipt/captured payment read; provider checkout/recovery/refunds. |
| UX-020 | Registration / handover | BFR-036, BFR-038, BFR-039, BFR-082 | Implemented subset / acceptance pending | Possession/society status; registration, authorized acknowledgements and pack. |
| UX-021 | Owner overview | BFR-002 | Implemented subset / acceptance pending | Owner overview and intake tracker; secure own assisted intake creation. |
| UX-022 | Owner properties | BFR-011 | Implemented subset / acceptance pending | Owned listing and staff inventory; publication lifecycle. |
| UX-023 | Listing wizard | BFR-006, BFR-007, BFR-008, BFR-009, BFR-063, BFR-069 | Tested subset | Ten-stage draft/revision and media; verify every stage, cross-device restore, publish. |
| UX-024 | Owner identity / authority | BFR-002, BFR-005, BFR-013 | Implemented subset / acceptance pending | Identity/authority read; co-owner and representative decisions. |
| UX-025 | Listing preview / changes | BFR-010 | Implemented subset / acceptance pending | Preview/revisions/corrections; independent publication/withdrawal fixture. |
| UX-026 | Owner visit decisions | BFR-025, BFR-026, BFR-027 | Implemented subset / acceptance pending | Owner visit decisions; complete allowed workflow and device test. |
| UX-027 | Owner offer decisions | BFR-029 | Implemented subset / acceptance pending | Owner offer record; server last actor/allowed next action. |
| UX-028 | Owner document checklist | BFR-015, BFR-032 | Implemented subset / acceptance pending | Owner case checklist; document requirements and review proof. |
| UX-029 | Upload / replacement | BFR-032 | Implemented subset / acceptance pending | Scope upload/replacement; scanner and secure temporary storage. |
| UX-030 | Sharing consent | BFR-003, BFR-023, BFR-033 | Implemented subset / acceptance pending | Authorized grant viewer; consent and revoke lifecycle. |
| UX-031 | Mandate / service engagement | BFR-015 | Implemented subset / dependency pending | Engagement/mandate version and participant adoption. |
| UX-032 | Staff lead inbox | BFR-021, BFR-022, BFR-044 | Tested subset | CRM assignment/activity/qualification tested; scoped detail, assignment and transitions. |
| UX-033 | Deal pipeline | BFR-031, BFR-044 | Implemented subset / acceptance pending | Pipeline; cohort semantics and deal action scope. |
| UX-034 | Staff deal detail | BFR-031, BFR-035 | Implemented subset / acceptance pending | Scoped workspace; assigned staff role/action evidence. |
| UX-035 | Listing moderation | BFR-008, BFR-010 | Implemented subset / acceptance pending | Moderation and corrections; independent publish fixture. |
| UX-036 | Verification queue | BFR-002, BFR-034 | Implemented subset / acceptance pending | Verification/reviewer queue; assigned evidence decision proof. |
| UX-037 | Review decision / history | BFR-034 | Implemented subset / acceptance pending | Decision/history; stale revision and independent reviewer positive fixture. |
| UX-038 | Advocate workspace | BFR-034 | Implemented subset / acceptance pending | Legal queue and preparation; case review, actual authority and registration. |
| UX-039 | Team task queue | BFR-022, BFR-046 | Implemented subset / acceptance pending | Staff tasks; assignments, deadlines and state/role proof. |
| UX-040 | Visit calendar / dispatch | BFR-025, BFR-045 | Implemented subset / acceptance pending | Field dispatch; calendar capacity and reassignment. |
| UX-041 | Field day agenda | BFR-026, BFR-045 | Tested subset | Assigned agenda cookie/bearer; field browser/device journey. |
| UX-042 | Field visit completion | BFR-026, BFR-027 | Implemented subset / acceptance pending | Field outcome controls; authorized QA visit completion and consent. |
| UX-043 | Finance dashboard | BFR-041, BFR-043 | Implemented subset / acceptance pending | Real finance figures/captures; reconciliation. |
| UX-044 | Refund / dispute case | BFR-043, BFR-048 | Implemented subset / acceptance pending | Refund/dispute metadata; independent provider payout/recovery. |
| UX-045 | Property-fund evidence | BFR-030 | Implemented subset / acceptance pending | External funds projection; evidence and acknowledgements. |
| UX-046 | Support case | BFR-047, BFR-084 | Tested subset | Customer support and assign/resolve/reopen tested; reconcile latest ticket detail/SLA. |
| UX-047 | Trust / abuse review | BFR-005, BFR-048 | Implemented subset / acceptance pending | Trust and broker review; independent decisions/scope/evidence. |
| UX-048 | Notification centre | BFR-024 | Implemented subset / acceptance pending | Inbox and preferences; push delivery/deep links. |
| UX-049 | Reports / metrics | BFR-051, BFR-052 | Implemented subset / acceptance pending | Reports, export and growth; cohort and reporting correctness. |
| UX-050 | Staff / permissions | BFR-004, BFR-056 | Implemented subset / acceptance pending | Directory/account editor/grants; last-admin/session enforcement. |
| UX-051 | Configuration | BFR-054 | Implemented subset / acceptance pending | Masters/zones/attributes; current action/version/approval evidence. |
| UX-052 | Audit / consent records | BFR-050 | Implemented subset / acceptance pending | Consent and audit; resource-filtered export/history. |
| UX-053 | Privacy requests | BFR-049 | Implemented subset / acceptance pending | Deletion initiation/staff queue; reauth/status/retention. |
| UX-054 | Account / case restriction | BFR-048, BFR-056 | Implemented subset / acceptance pending | Restrictions/appeal; revocation/expiry/negative cases. |
| UX-055 | Content and locality publishing | BFR-053 | Implemented subset / acceptance pending | Claims and POI management; editorial version and publishing. |
| UX-056 | Authorized data import | BFR-059 | Tested subset | CSV dry-run positive; commit/rollback fixture. |
| UX-057 | Rental renewal and exit | BFR-040 | Implemented subset / acceptance pending | Rental records and closing; renewal/exit and task transitions. |
| UX-058 | Loan and tax coordination | BFR-037 | Implemented subset / acceptance pending | Loan calculator/catalogue and application tracking; real application lifecycle. |
| UX-059 | Specialist service order | BFR-016 | Implemented subset / acceptance pending | Specialist enquiry; reconcile latest specialist-filtered queue, typed order lifecycle. |
| UX-060 | Co-owner and representative approvals | BFR-006, BFR-072 | Implemented subset / dependency pending | Representative capacity/support; verified owner and co-owner decisions/grants. |
| UX-061 | Keys and original- document custody | BFR-026, BFR-038 | Implemented subset / acceptance pending | Custody actions and customer support; scoped record/acknowledgement. |
| UX-062 | Integration health and retries | BFR-055, BFR-057, BFR-061 | Implemented subset / dependency pending | Health read; real durable outbox retry. |
| S-063 | Company compliance dashboard | BFR-062, BFR-087, BFR-088 | Implemented subset / acceptance pending | Company status/dashboard; compliance expiry/gates. |
| S-064 | Company compliance vault | BFR-062, BFR-086 | Implemented subset / acceptance pending | Vault metadata/export; approval and actual revoke. |
| S-065 | Broker-risk review queue | BFR-065, BFR-067 | Implemented subset / acceptance pending | Broker risk queue; scoped review fixture. |
| S-066 | Risk-factor detail | BFR-065, BFR-066, BFR-067 | Implemented subset / acceptance pending | Factors/appeal metadata; impartial decision and history. |
| S-067 | Appeal submission | BFR-070 | Implemented subset / acceptance pending | Own appeal; own eligible case receipt and status. |
| S-068 | Appeal review | BFR-070 | Implemented subset / acceptance pending | Appeal queue; independent decision. |
| S-069 | Owner-side confirmation | BFR-068, BFR-073 | Implemented subset / dependency pending | Owner-confirm endpoint exists; safe authenticated listing/risk-case binding and revision. |
| S-070 | Representative mandate review | BFR-071 | Implemented subset / dependency pending | Mandate preparation; case review and owner evidence. |
| S-071 | Loan eligibility calculator | BFR-074 | Implemented subset / acceptance pending | Indicative calculator; lender/device proof. |
| S-072 | Lender comparison | BFR-075, BFR-078 | Implemented subset / acceptance pending | Lender comparison; approved effective terms/disclosure. |
| S-073 | Loan document readiness | BFR-076 | Implemented subset / acceptance pending | Lender checklist; scoped application evidence. |
| S-074 | Loan application tracker | BFR-077 | Tested subset | Buyer read/seller denial; application lifecycle. |
| S-075 | Society transfer checklist | BFR-079, BFR-080, BFR-082 | Implemented subset / acceptance pending | Society checklist/flags; signed evidence. |
| S-076 | Society configuration | BFR-081 | Implemented subset / acceptance pending | Config directory/requirements; version, approval and fixture. |
| S-077 | Utility transfer guide | BFR-083 | Implemented subset / acceptance pending | Utility guide; persisted deal-linked utility tasks. |
| S-078 | Completion summary | BFR-085 | Implemented subset / acceptance pending | Closing summary; downloadable approved pack. |
| M-001 | Splash/bootstrap, service/update/offline state | MOB-001/015/018 | UI / device evidence pending | Startup/recovery/version policy; signed device release. |
| M-002 | Permission rationale and denied fallback (camera/photos/notifications) | MOB-008/011 | UI / device evidence pending | Permission rationale; camera/gallery/notification denial tests. |
| M-003 | Native session expiry/recovery and device-session management | MOB-003/005 | Implemented subset / acceptance pending | SecureStore session recovery; actual device roster/revoke. |
| M-004 | Upload recovery and pending queue | MOB-009 | Implemented subset / acceptance pending | Upload history; durable recovery and temp file testing. |
| M-005 | Notification deep-link recovery / expired target | MOB-005/011 | Implemented subset / acceptance pending | Allowlisted deep links; actual device push/open. |
| M-006 | Payment return and pending verification | MOB-014 | Implemented subset / acceptance pending | Real receipt-state read; provider return/recovery. |
| M-007 | Account deletion request / tracking; web companion route | MOB-016 | Implemented subset / acceptance pending | Deletion request; reauth/status/regulatory acceptance. |
| M-008 | App version/update and privacy/permission settings | MOB-018/019 | Implemented subset / acceptance pending | Preferences/version policy; binary store/device tests. |

## V3.1 - Smart Discovery
| Screen | BRD reference / experience | Channel / trace | Status | Remaining evidence / frontend or API gap |
|---|---|---|---|---|
| SDUX-001 | Discovery intent | C | Implemented subset / acceptance pending | Search-first inventory, active zones and owner entry; responsive visual acceptance. |
| SDUX-002 | Advanced results | C | Implemented subset / acceptance pending | Advanced facets/chips/sort; complete global facets and native validation. |
| SDUX-003 | Requirements wizard | C | Implemented subset / acceptance pending | Must/nice and matching; persistence and visual acceptance. |
| SDUX-004 | Requirement profiles | C | Implemented subset / acceptance pending | Profile create/read/edit/remove and independent alert opt-in wired, owner scope and stale PUT tested; CSRF, mandatory DELETE revision, actual delivery and device acceptance pending. |
| SDUX-005 | Match explanation | C | Implemented subset / acceptance pending | Actual matching reasons/unknowns; explicit relaxation and fairness. |
| SDUX-006 | Smart compare | C | Implemented subset / acceptance pending | Comparison; verified true costs and devices. |
| SDUX-007 | Property detail media | C | Implemented subset / acceptance pending | Approved media only; actual photo/video/tour fixture. |
| SDUX-008 | 360 viewer | C | UI / device evidence pending | Native/web panorama renderer guards; real approved image and device evidence. |
| SDUX-009 | Floor plan viewer | C | Implemented subset / acceptance pending | Floor plan; approved plan hotspots, zoom and scale evidence. |
| SDUX-010 | True cost calculator | C | Implemented subset / acceptance pending | True cost/EMI; unknown fields, maintenance and tax semantics. |
| SDUX-011 | Trust Passport | C | Implemented subset / acceptance pending | Trust facts; evidence freshness/expiry. |
| SDUX-012 | Owner dynamic wizard | C | Implemented subset / acceptance pending | Dynamic attributes/media and draft; all variant revision moderation. |
| SDUX-013 | Attribute configuration | S | Implemented subset / acceptance pending | Definition lifecycle; separate maker/checker acceptance. |
| SDUX-014 | Media review | S | Implemented subset / acceptance pending | Media review; real scanner attestation/publish/revoke. |
| SDUX-015 | Locality/commute and text search | C | Implemented subset / acceptance pending | Text interpretation, filtering and POI; routing provider/editorial scope. |
| SDUX-016 | Shared shortlist / visit planner | C | Functionally Tested subset / Awaiting Backend | Consumer web/native screens, 9 live scoped lifecycle/suggestion checks pass; missing-CSRF fails, invitation and archive contracts pending; not accepted. |
| SDUX-017 | Owner/demand insights and alerts | C/S | API Integrated / Functionally Tested subset | Owned listing insight, daily InApp subscription with quiet hours + readback, 9 live checks pass; dispatch and atomic consent synchronization, browser/device acceptance pending. |
| SDUX-018 | Move-in/out and advanced media variants | C/S | Implemented subset / dependency pending | Move-in/out and media; Tier C approval gated. |

## V3.2 - Business Launch
| Screen | BRD reference / experience | Channel / trace | Status | Remaining evidence / frontend or API gap |
|---|---|---|---|---|
| BLUX-001 | Search-first homepage / no-inventory variant | C | Implemented subset / acceptance pending | Search-first landing; founder visual acceptance. |
| BLUX-002 | Owner acquisition landing | C | Implemented subset / dependency pending | Self-service and own intake tracker; OTP-bound assist intake and own cancel pending. |
| BLUX-003 | Owner intake tracker | C | Implemented subset / acceptance pending | Own intake/appointment/linked draft read; cancellation and grant lifecycle pending. |
| BLUX-004 | Find My Home request and sourcing status | C | Tested subset | New source request consent/create/read/withdraw, 12 live checks; update/pause/consent revision pending. |
| BLUX-005 | Live demand board | C/S | Implemented subset / acceptance pending | Public distinct consenting profile board; consumer UI in current batch, multi-cohort positive fixture pending. |
| BLUX-006 | Owner acquisition and demand CRM queues | S/F | Tested subset | Prior live assignment/schedule/match-link/withdraw; verify new scope, case-specific match criteria/tasks. |
| BLUX-007 | Assisted field intake checklist | S/F | Implemented subset / dependency pending | Staff appointment/outcome; assigned field checklist/evidence/handoff. |
| BLUX-008 | Society and campaign management | S | Implemented subset / dependency pending | Campaign admin form; QR expiry/first-party route/consent landing pending. |
| BLUX-009 | Founder growth dashboard | S | Implemented subset / acceptance pending | Growth/opex report; semantic reconciliation and isolated QA ledger. |
| BLUX-010 | Commercial package and referral/promotion status | C/S | Implemented subset / dependency pending | Commercial plan/promotion; referral workflow, applicability and immutable terms. |

## Verified during this checkpoint
- Angular Consumer and React Native strict compilation passed after fixing interrupted changes.
- Live customer acquisition: 12 assertions passed (owned intake scope, cookie/bearer parity, explicit consent, idempotency, persisted sourcing creation, cross-account denial, rejected fake conversion, staff match link and mobile withdrawal). Exact QA case fd27a493-6937-4efd-b1a0-561ef52bf750 ends Withdrawn.
- Customer acquisition shared model tests: 5 passed. No backend source, schema, SQL, canonical contracts or Git modified.
- Existing evidence remains in previous trackers; full current regression and browser/device runs are separate, not inferred.

## Backend handoff corrections
Latest source/handoff reports cost withdrawal and independent correction approval, staff detail scope and masking, terminal next action cleanup, published property validation for sourcing matches, participant close restrictions, campaign/promo date updates, ticket/lead detail, specialist filtering, and owner-only listing pause/withdraw. These are existing routes; verify frontend integration and new live semantics rather than requesting duplicates. Profile GET/PUT/DELETE, shortlists and visit plans are existing contracts, not missing endpoints.
Unresolved server-semantic issues: owner intake verified contact proof / own cancellation; actor-scoped idempotency payload mismatch; sourcing criterion-level eligibility and consent/allowed actions/revision; profile PUT If-Match currently optional and DELETE does not compare revision; campaign attribution and effective dates; document/transaction role, independence and gate checks; real specialist lifecycle; durable outbox retry and provider reconciliation; delivery and device registration. See FRONTEND_API_REQUESTS for detail.

### 1 January 2027 — verified gate results

Consumer and staff Angular app/spec strict compilation each passed (4 checks) before final admin-only commercial changes; focused action/localization tests pass after those changes. Native TypeScript + Jest 80/80; 76 web tests passed on the acquisition and demand baseline; all 55 existing live resale read/denied checks pass. Customer acquisition 12/12, cost withdrawal 6/6 pass. Current localhost:4200 and :4201 both respond with Staff workspace HTML. An isolated consumer :4202 dev serve attempt failed to bundle with esbuild "Cannot read directory ../../../../..: Access is denied"; only the new unsuccessful process was stopped. Existing apps were not restarted. Do not describe strict compile as a production bundle or browser E2E. Developer may start the correctly named existing consumer project from ordinary PowerShell after correcting the duplicate staff port; no security settings need to be disabled.
### 1 January 2027 — commercial governance retest

Campaign draft and inactive-promotion editing now exposes effective-from/to IST values; unchanged minute inputs preserve exact server timestamps including seconds and offset. Reversed windows are rejected; active records are not edit-enabled. Admin operating-cost table and filter now support Withdrawn (canonical enum 4). Only verified Recorded/Corrected records expose explicit unapproved withdrawal; Approved and Withdrawn do not expose it. No bypass of finance role or creator independence. Focused action/localization tests: 30/30 pass. Live disposable operating cost a68f37bb-9a5c-4eac-a75f-c9625123275a, 6/6 assertions, including original exact amount, cookie/bearer readback, buyer denied, recorder self-approval denied and final Withdrawn. No approved financial record modified. Full campaign/promotion positive persisted window test and independent approval after correction remain unaccepted.

### 1 January 2027 — support detail integration

Staff support queue now reads selected GET /support/tickets/{id}; displays actual description and resolution, session-scoped case projection, and intersects returned allowedActions with current support state and staff-role policy. Actions unavailable when queue and selected detail disagree. Consumer Web and native support list show selected own case description/recorded resolution, verify raisedByUserId and discard staff-only actions. Existing create/assign/resolve/reopen lifecycle preserved; no fake conversation timeline. Focused model/permission tests 3/3 and live detail reads 6/6 (staff resolution, owner cookie/bearer parity, only reopening for resolved staff, no customer actions, other owner 403 and anonymous 401). Existing resolved QA record used, no change to customer case.
Remaining support work: server paging (current cap 100), actual conversation/audit/revision history, staff assignment/zone scoping, role-specific operation acceptance, SLA escalation readback, optimistic concurrency and device journeys. Do not request a duplicate ticket detail GET. Latest API already includes it.

### 1 January 2027 - final regression checkpoint
Final strict Angular compilation passed for Consumer app/spec and Staff app/spec (4/4), including the latest demand-board and support detail changes. Native TypeScript passed and Jest completed with 80/80 tests in 13/13 suites. Web contract evidence: 76/76 baseline and 3/3 additional focused support-detail assertions. Live evidence: 55/55 existing resale reads/authorization checks, 12/12 customer acquisition, 6/6 cost withdrawal, and 6/6 support-detail checks. These are API/integration and source-level checks, not full journey/device/visual acceptance. The duplicate Staff server on port 4200 and managed esbuild ancestor-directory permission still block updated Consumer live screenshots/production bundling. Existing servers were not restarted; no backend, SQL, migrations, canonical API contract or Git changes. No new Accepted states.

### 1 January 2027 - requirement profile lifecycle, localization and live NG9 recovery
- Existing consumer profile list has a detail-scoped editor on web + shared Android/iOS: edit name, intent, localities, minimum/maximum budget in exact paise, minimum area/bedrooms, preserve all supported criteria or explicitly replace with current selections, consented daily in-app alert preference, explicit removal. All update requests send current If-Match; both update and remove require actual server read-back (never infer persistence from acknowledgements). Any stale or ambiguous change requires close/refresh. Alert preference persistence is not alert delivery. Backend still does not enforce stale DELETE or mandatory revision.
- Live local seeded QA API: 10/10 lifecycle, consent, cross-account and revision checks passed; disposable c6ac5cd7-c8ad-446b-aba1-ad3d4908d876 removed and absent in detail/list. One security-negative check FAILED: cookie PUT without CSRF returned HTTP 200. Frontend interceptor sends CSRF for all unsafe methods; full security E2E cannot be accepted until backend enforces it. Script live-requirement-profile-lifecycle.ps1 intentionally exits nonzero on this defect.
- NG9 user-reported MasterLookupDto.isActive overlay: model includes optional boolean; governance template now calls typed masterStatus, distinguishes true/false/absent and localizes. Staff strict compile passed. Actual browser reload cleared overlay; Admin > Configuration loaded persisted QA reason code (Inactive) with Add, Edit, Reactivate controls, screenshot observed. User navigated elsewhere afterwards; no restart or app sign-out.
- Added shared three-language resources and connected previously hardcoded requirement/matching/profile edit, governance and operations dashboard labels. No visual redesign or duplicate design kit. Dynamic backend terms, legacy screens, translation validation for every route, product-owner screenshot comparison and device acceptance remain distinct. Latest final strict/regression gate in progress.
- Current backend-ready delta prompt: docs/planning/FRONTEND_REMAINING_BACKEND_PROMPT.md; supersedes earlier stale missing-route claims where backend already corrected. No backend source, SQL, migrations, canonical contract, Docker or Git modifications. Both 4200/4201 still served Staff workspace; no full Consumer browser mutation or device E2E claim.

Final latest regression after governance/dashboard localization: Angular Consumer and Staff app/spec strict compile 4/4 PASS; full web contract suite 83/83 PASS; native TypeScript PASS and 84/84 Jest tests (13/13 suites); 1,417 identical shared translation resources across English/Hinglish/Marathi. Actual admin config rendered without NG9 on browser reload. No production bundle or physical Android/iOS E2E claim. Live profile 10 assertions passed, missing CSRF negative failed; do not mark Accepted.


### 1 January 2027 - owner and negotiation delta (supersedes earlier intake-read-only status)

| Screen / journey | Current frontend | Live acceptance / blocker |
|---|---|---|
| BLUX-002/003 owner start and assisted intake, Web + Android/iOS | UI Ready; actual latest source contract connected; own account contact, active service zone, confirmation/retry, verified readback, 4 contract assertions | Awaiting running API; no customer cancel, no intake-to-listing link |
| Owner listing preview / revisions / corrections / BL publication status, Web + Android/iOS | UI Ready; exact saved revision preflight and readback, current approval/submit, actual G0/G1 scope and document count; 4 contract assertions | Awaiting live QA; no claim that document gate pass equals verified publication |
| Staff owner onboarding and verification / moderation | Existing operational actions preserved; existing gate/queue screens remain | Awaiting Backend: assignment/transition enforcement, immutable linked current revision/evidence and atomic publish contract; independent positive test fixture |
| Buyer/owner offers and negotiated actions, Web + Android/iOS | UI Ready; actual new participant detail read, list/detail agreement and role-specific permitted command, 3 contract assertions | Awaiting live runtime; own counter acceptance remains unavailable |
| Localization | New and updated owner journey strings share existing three-language resources; resource parity test passes | Visual sign-off and broader legacy screen localization still outstanding |
| End-to-end acceptance | Strict Angular app/spec 4/4, web contract 103/103, native TypeScript passed; live scripts added/extended | :5000 unavailable, no new actual persisted owner intake, publication, browser or device acceptance. Product-owner approval remains mandatory. |

Earlier missing-CSRF HTTP 200 observations are inconclusive because PowerShell WebRequestSession retained request headers. Scripts clear the header explicitly now; retest current backend artifact when running.

Final batch regression: React Native Jest 104/104 in 18/18 suites PASS; Angular strict 4/4 and Web 103/103 PASS; 1637 identical English/Hinglish/Marathi locale keys. Live, production bundle, physical-device and visual acceptance still not claimed.
