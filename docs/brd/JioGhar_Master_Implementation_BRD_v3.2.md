# JioGhar — Master Implementation BRD V3.2

**Controlling update | 31 December 2026.** Part VI adds broker-free launch, assisted onboarding, demand-led sourcing, society campaigns and commercial operations. Preserve the entire V3.1 baseline below (Parts I–V). Read Part VI first for launch sequencing; no reduction of joint MVP requirements.

---

# JioGhar — Master Implementation BRD v3.1

**Controlling update | 30 December 2026.** V3.1 adds Part V (Smart Discovery, Personalization & Immersive Property Experience). Read Part V for the additive feature specification, release tiers, requirements, data/API contracts and implementation sequence. The complete V3.0 baseline below is retained unchanged. Original business/security/legal requirements and joint release scope remain binding.

---

# JioGhar — Master Implementation BRD v3.0

Direct owners. One accountable team. From discovery to possession.

Version 3.0  |  30 December 2026  |  Consolidated working baseline

| Document control | Decision |
| --- | --- |
| Product name | JioGhar (only approved working product name; public trademark clearance separate) |
| Source baseline | Original v1.0 (96-page PDF) + v2.0 (13-page DOCX addendum), incorporated below |
| Launch scope | Joint MVP: responsive Angular consumer web, React Native Android and iOS, Angular staff web; common API/database |
| Development | Existing JioGhar solution; native Windows development; no Docker prerequisite |
| Status | Sponsor direction consolidated; legal, commercial, provider, device and release approvals still required |

88 baseline BFRs  •  20 document controls  •  65 source document references  •  78 baseline screens  •  10 NFRs  •  51 technical stories referenced  •  25 technical acceptance scenarios  •  20 new mobile requirements

Read Part I first. Parts II and III preserve the full business source content; only the explicit amendments in Part I and v2.0 supersede earlier wording. This is a build specification, not a report of completed implementation or legal compliance.

## Reading guide & requirement precedence

| Part | Contents / use |
| --- | --- |
| I. Controlling v3.0 decisions | MVP release contract; product channels; React Native stack; security; mobile requirements; UX; phased roadmap; validation and agent instructions. |
| II. Incorporated v1.0 baseline | Full source A–J, including BFR-001–061, BAT, DWF, DOC catalogue, screen inventory, architecture, technical acceptance, operational templates and original visual concepts. |
| III. Incorporated v2.0 addendum | Full source K–V including BFR-062–088, additions/amendments, D-051–065, S-063–078 and API additions. |
| IV. Reconciliation & sign-off | Source coverage, acceptance mapping, release blockers and official technical references. |

### Authority rules

- V3.0 Part I governs product naming, Angular web, React Native mobile, joint MVP release, native local development and the detailed technical sequencing. V2.0 explicit amendments govern over v1.0; other baseline business rules remain binding.
- Read original wording in Parts II and III as incorporated source, not a parallel architecture. Old product names, React web, optional mobile packaging, mandatory containers and obsolete tooling suggestions are superseded where specified below. Source file names remain unchanged for traceability.
- Preserve original IDs and acceptance text; add new MOB/MAT IDs instead of renumbering. Where source IDs or requirements overlap, map them to one implementation with multiple traceability links; do not create duplicate functionality.
- Applicable law and approved contracts govern live outcomes. Record unresolved legal/commercial conflicts in a decision log and gate affected live actions; do not guess. P0 and P1 remain in scope; phase sequencing is not permission to omit functionality.
- Companion OpenAPI, CSV, Markdown and prototype files referenced by v1.0 were not supplied here. Reconcile with any actual repository copies; otherwise derive contracts/traceability from incorporated sources and label as engineering-derived. Do not invent missing source contents.

### Explicit changes to prior editions

| Change | Controlling decision |
| --- | --- |
| V3-01 Brand | JioGhar is final working name; retain existing JioGhar.* solution, schemas and Angular workspace. |
| V3-02 Web | Existing Angular consumer and staff apps replace React web baseline. Consumer web remains full customer workflow, with SEO-ready public routes. |
| V3-03 Native apps | One separate React Native + TypeScript + Expo mobile project for Android and iOS. No Angular/Capacitor/WebView wrapper or Flutter. |
| V3-04 Release | Both signed native builds and both web apps are mandatory at MVP; controlled pilot limits geography/volume, not approved baseline functions. |
| V3-05 Local infrastructure | Windows + native PostgreSQL + .NET + Node; no Docker, WSL, Testcontainers or cloud services required locally. PostGIS is an extension, not a container requirement. |
| V3-06 Security | Keep established web cookie/CSRF model; add dedicated standards-based mobile public-client authentication and session revocation; one identity and permission system. |
| V3-07 Delivery | Each vertical slice delivers backend, database, applicable consumer web, native app and staff web with tests; no code-only completion. |

## 1. Product and MVP release contract

MVP means a usable, launchable minimum product across all required channels, not a reduced proof of concept. Deliver the complete approved baseline (including P1) and mobile requirements for the supported launch profiles. Limit initial service geography to approved Mumbai zones, with MMR expansion controlled by staffing and jurisdiction configuration. A phased internal build does not authorize a web-only or Android-only public launch.

| Channel | MVP responsibility |
| --- | --- |
| Consumer web (Angular) | Public search, property details, SEO/share links, sign-in, full owner and buyer/tenant workflows, documents, visits, offers, deal, fees, support and post-possession. PWA remains installable and privacy-safe. |
| Consumer mobile (React Native) | Same customer workflows on Android and iOS; mobile-first UX, camera/gallery, secure document viewing, push notifications, verified links, account recovery and deletion. One app for owner/buyer/tenant/authorized representative, no separate role apps. |
| Staff/Admin web (Angular) | Full CRM, assignment, risk and verification, legal, billing, configuration, reports, support and audit. Mobile-responsive field agenda, visits, custody and handover. No separate staff native app required for MVP. |
| Backend and worker | One common .NET 10 controller API, existing modules, PostgreSQL/PostGIS, provider adapters and transactional outbox. Server authorizes all channels and owns all rules. |

### What cannot be deferred to after MVP

- Owner intake to reviewed publication, buyer discovery and visit, offer negotiation, accepted deal, applicable G0–G6 document review, agreement and registration evidence, service billing, handover, society transfer/acknowledgement, rental renewal/exit and grievance support.
- Company registration/compliance restrictions, broker exclusion and appeal, representative/co-owner approvals, privacy/consent, loan facilitation with approved lender and disclosures, staff operational workflows, reporting and audit.
- Web, Android and iOS cross-channel continuity, secure authentication, error recovery, real data persistence, accessibility, monitoring, backups, store-policy readiness and signed release artifacts.

### Outside scope unless separately approved

Retain v1.0 exclusions: developer inventory aggregation, channel-partner networks, agricultural land/title adjudication, fractional investments, auctions, automatic loan sanction, custody of property consideration, internal wallet and unapproved escrow. No separate native staff app or microservices for MVP. No forced app installation for ordinary web customer journeys.

## 2. Solution architecture and stack

Reuse the reported existing JioGhar repository. Confirm actual code before modifying it; do not scaffold a new backend or replace Angular. Keep one authoritative API contract, one database, one account identity and server-owned business invariants.

| Layer | Selected stack / rule |
| --- | --- |
| API | ASP.NET Core .NET 10 LTS, controller REST, DDD, SOLID, CQRS via existing in-house dispatcher, FluentValidation, DI, Factory where justified, aggregate repositories and thin EF Core Unit of Work. |
| Persistence | PostgreSQL 17.5 reported locally; verify actual version. Npgsql EF Core; module schemas; UUID, integer INR paise, UTC / IST and date-only legal values; PostGIS for spatial requirements. |
| Consumer and staff web | Existing Angular + TypeScript strict, standalone, lazy routes, typed reactive forms, Signals/RxJS, existing UI/design tokens. Angular 19 reported; verify supported Angular/Node pairing and plan tested migration to a supported release before launch. |
| Native mobile | React Native with Expo SDK (stable), TypeScript strict, Expo Router (native navigation), React Native primitives and reusable native design system; one shared Android/iOS codebase. No WebView product shell. |
| Mobile state and forms | TanStack Query for API/cache state; lightweight Context or Zustand for UI/session state only if needed; React Hook Form + Zod for client-side form schemas; server validation remains authoritative. |
| Mobile capabilities | Expo SecureStore (token storage), expo-image, image-picker/camera, document-picker, file-system, notifications, linking, local-authentication optional, react-native-maps or approved compatible adapter; approved SDK-compatible versions. |
| API contract | Versioned OpenAPI; generate or share pure TypeScript DTO/schema helpers for web and native. Separate Angular HttpClient and React Native fetch transport adapters; no Angular service imports in mobile. |
| Quality | xUnit, real PostgreSQL integration, architecture tests, Angular tests and Playwright; Jest/jest-expo + React Native Testing Library; Maestro or Detox for native E2E; device validation on Android and iOS. |
| Build/release | Native Windows Android development with Android Studio/JDK; iOS native build on macOS/Xcode or approved EAS Build macOS runner. Expo development builds; signed AAB and iOS distribution build, TestFlight/Play testing. |
| Operations | Existing .NET Worker, PostgreSQL outbox, Serilog/OpenTelemetry; private file adapter locally, approved private object storage in production; deployment IaC retained, Docker optional for future deployment. |

Version policy: the agent must inspect lockfiles and official support matrices at execution, select a stable Expo SDK with its matching React Native/React/Node/TypeScript versions, pin the exact versions and run expo-doctor. Do not mix independent latest versions, use prerelease dependencies, or upgrade the working Angular application blindly. Record the resolved matrix in an ADR.

### Module and workspace boundaries

Retain Identity, Configuration, Catalogue, TrustAndVerification, CRM, Visits, OffersAndDeals, Documents, ServiceBilling, Communications, Support, Reporting. Map compliance to Configuration/Documents; risk and authority to TrustAndVerification; loans, society and possession to explicit OffersAndDeals/CRM workflows plus Documents and scoped specialist tasks. New bounded contexts require a justified ADR, not duplicated tables.

| Existing / proposed path | Responsibility |
| --- | --- |
| JioGhar.sln; src/JioGhar.Api; src/JioGhar.Worker | Reuse API and worker hosts; common versioned contracts, module registration, health, auth and outbox. |
| src/Modules; src/BuildingBlocks (actual existing path) | Reuse module-owned Domain/Application/Infrastructure/Contracts and SharedKernel; no duplicate dispatchers. |
| apps/jioghar-web | Retain consumer-web, staff-web and existing shared libraries. |
| apps/jioghar-mobile (new) | Expo app with app/ routes, src/features/{auth,discovery,owner,visits,offers,deals,documents,billing,support}, src/shared/{api,auth,ui,storage,platform}, tests, app.config.ts, eas.json. |
| contracts/; packages/ (only if needed) | Canonical OpenAPI; generated platform-neutral DTOs, constants and validated pure helpers. Use separate lockfiles/workspace setup compatible with existing Angular. |
| docs/; tests/; scripts/; infra/ | Persistent traceability, roadmap, security/UX docs, migration scripts, native start scripts and existing IaC. |

### Architecture view

Angular consumer web + Angular staff web + React Native (Android / iOS) → common versioned HTTPS API → 12 module-owned bounded contexts → PostgreSQL + private evidence store. Worker processes outbox, notifications, expiry, reminders and reconciliation. No client connects directly to the database.

## 3. Identity, security and shared API contract

| Area | Implementation rule |
| --- | --- |
| Web sessions | Preserve verified HttpOnly/Secure cookie approach, CSRF protection on unsafe commands, session expiry/revocation and credentialed origin allowlist or same-origin proxy. Staff and customer scopes remain separate. |
| Native sessions | Use existing identity/OTP account store. Add standards-based native public-client authorization (OAuth 2.0 Authorization Code + PKCE/OIDC with approved provider, or reviewed first-party OTP exchange issuing short-lived access token and rotating opaque refresh token); no embedded client secret or password grant. One approved ADR before implementation. |
| Native token handling | Keep access token in memory; refresh/session secret in SecureStore/keychain/keystore; hash refresh token server-side; rotate with reuse detection, revoke family on replay/logout/account restriction, clear on user switch. No AsyncStorage tokens or token in URL/logs. Device biometrics optional local unlock, not identity approval. |
| Authorization | Same resource-based policies for web and native: role, owner/party, assigned staff, zone, purpose, grant, time, state. Native routes/guards do not replace backend checks. Guest/public projections mask exact addresses/contacts. |
| Network | HTTPS in production; use a trusted local certificate and approved dev endpoint/device routing. No cleartext production or TLS bypass. Android emulator/local physical device cannot use host localhost directly; configure permitted LAN or emulator host and scoped firewall. |
| API behavior | Use existing controller routes; versioned contract; idempotency on high-value commands; ETag/If-Match and 412 conflict recovery; structured ProblemDetails safe blocker codes; pagination; cancellation; consistent timestamps. Review existing routes before extending. |
| Privacy | No persistent identity evidence/private document cache, raw token/PII in crash logs, broad device fingerprinting or background tracking. Minimize permissions, disclose risk signals, explicit consent/retention/access rules. Clear account-specific cache on logout/restriction. |
| Notifications | Server event/outbox → notification record → channel adapter; native device registration per user/install, opt-in where required, token rotation/unregister, invalid-token handling, delivery vs read state, no sensitive payload. Deep links reauthorize every request. |
| Payments | Use approved provider for real-world service fees subject to store policy review; payment deep-link/browser return only requests server verification. Webhook signature, idempotency, reconciliation and refunds govern status; no property funds held. |

### Cross-platform contract extensions (proposed, engineering-derived)

Reuse an existing endpoint if equivalent; otherwise add versioned operations for native session authorize/exchange, refresh, revoke/current sessions; push registration/update/unregister; notification list/read/deep-link targets; resumable draft state/version; authorized upload session/status; account-deletion request/status; public app-config/minimum-supported-version. Record final route, auth, DTO, error, idempotency, client support and tests in OpenAPI. These are additional to the baseline API inventory; do not treat 90 as a cap.

## 4. Mobile-specific requirements and acceptance

New requirements MOB-001–020 and MAT-001–020 are additive to the 88 baseline BFRs. All below are joint MVP requirements; optional platform capabilities must degrade safely and never block an unrelated workflow.

#### MOB-001  Cross-platform foundation

One React Native/Expo TypeScript app with Android and iOS builds; pin supported toolchain; dev/stage/prod app configs.

MAT-001: Both platform development builds open, use the same API contract and pass typecheck; no web wrapper.

Priority P0 (joint launch)  |  Phase 0A

#### MOB-002  Customer feature parity

Every applicable baseline customer screen/workflow works on native and consumer web; role-based contexts within one app.

MAT-002: Owner, buyer/tenant and representative actions have equivalent server state and permissions across all three clients.

Priority P0 (joint launch)  |  Phase All

#### MOB-003  Secure native sign-in

OTP/onboarding, short-lived native token flow, secure refresh, revoke, session expiry, account recovery and guest browse.

MAT-003: Expired/replayed OTP and refresh are rejected; logout/restriction revokes access; no tokens in plaintext storage.

Priority P0 (joint launch)  |  Phase 1

#### MOB-004  Cross-device continuity

Server drafts, resource versions and current next action shared across devices; safe conflict/retry.

MAT-004: Start listing on web, resume on Android, approve on iOS; conflict produces reload/review rather than overwrite.

Priority P0 (joint launch)  |  Phase 2

#### MOB-005  Native navigation

Role-aware tabs, stacks, back, safe areas, keyboard, deep links and accessible navigation; preserve intended action after login.

MAT-005: Cold/warm links open authorized exact record; expired/revoked link offers safe recovery; back never drops saved progress.

Priority P0 (joint launch)  |  Phase 0A/1

#### MOB-006  Native property search

Buy/rent, locality, filters, sort, list/map, saved, compare, property details and share; approximate map privacy.

MAT-006: Guest finds approved listing, toggles map/list and shares canonical public URL; hidden listing not returned.

Priority P0 (joint launch)  |  Phase 3

#### MOB-007  Native owner wizard

All ten listing stages, save/resume, conditional steps, document and quote dependencies, preview and asynchronous review.

MAT-007: Owner submits full eligible draft from either OS; incomplete evidence blocks publication, correction can resume.

Priority P0 (joint launch)  |  Phase 2

#### MOB-008  Camera and document picker

Permission-on-use camera/gallery/file picker, multi-page evidence, preview and file constraints; denial fallback.

MAT-008: Denied camera still allows permitted file selection; unsupported file rejected; server quarantine respected.

Priority P0 (joint launch)  |  Phase 2/5

#### MOB-009  Reliable upload

Progress, retry, duplicate prevention, app interruption recovery, server scan and versioned replacement; no permanent private file cache.

MAT-009: Network interruption never reports approval; retry associates same upload safely; abandoned temp copies cleaned.

Priority P0 (joint launch)  |  Phase 2/5

#### MOB-010  Secure evidence viewer

Authorized view/share/redacted download, expiry, audit and secure temporary-file cleanup.

MAT-010: Revoked grant denies new access; app explains downloaded-copy limitations; no private cache accessible after logout.

Priority P0 (joint launch)  |  Phase 5

#### MOB-011  Native push and action centre

Register/unregister install tokens; permission-aware push and in-app notifications, badge/read state and deep links.

MAT-011: Correction/visit/offer notification opens authorized item; denied push still sees inbox; no private data on lock screen.

Priority P0 (joint launch)  |  Phase 4

#### MOB-012  Visit and offer recovery

Book/reschedule/cancel, visit outcomes, offer submit/counter/approve with server slot and concurrency checks.

MAT-012: Concurrent requests cannot double-book or accept incompatible offers; network retry returns canonical result.

Priority P0 (joint launch)  |  Phase 4/5

#### MOB-013  Transaction workspace

Native timeline, G0–G6 blockers, party, due date, tasks, legal/loan/registration, billing, society and handover.

MAT-013: Same deal milestone and blocker on Android, iOS, web and staff; no client-derived completion.

Priority P0 (joint launch)  |  Phase 5–8

#### MOB-014  Native payment recovery

Secure hosted payment or approved SDK, return link, pending/failed/retry receipt view; verified server status only.

MAT-014: Kill app during payment and reopen; canonical invoice remains pending until provider evidence is verified.

Priority P0 (joint launch)  |  Phase 7

#### MOB-015  Offline and network resilience

Cache public/approved non-sensitive data only; indicate stale/offline; recover drafts; no offline authoritative approvals/payments.

MAT-015: Airplane mode cannot mark visit/offer/payment successful; reconnect retrieves actual server result.

Priority P0 (joint launch)  |  Phase 0A–10

#### MOB-016  Privacy and deletion

In-app account deletion request, web deletion route, privacy choices, permission controls and lawful-retention explanation.

MAT-016: User can request deletion from app and web; authorized retention/holds recorded; no unnecessary friction or false deletion confirmation.

Priority P0 (joint launch)  |  Phase 1/9

#### MOB-017  Accessibility and native UX

Screen reader labels, dynamic type, reduced motion, contrast, touch targets, safe area, low-memory and small-screen handling.

MAT-017: TalkBack/VoiceOver critical flows usable; no clipped actions at supported device/font settings.

Priority P0 (joint launch)  |  Phase All

#### MOB-018  Mobile telemetry and updates

Redacted crash/performance signals, app version/build metadata, environment separation, backwards-compatible API and minimum-version policy.

MAT-018: Older supported client works during rollout; incompatible client receives actionable update; no PII in crash logs.

Priority P0 (joint launch)  |  Phase 0A/10

#### MOB-019  Signed release and store compliance

Android AAB and iOS signed distribution build, reviewer access, privacy disclosures, permissions, listing assets, account deletion and current store requirements.

MAT-019: Play internal test and TestFlight installs pass; submission evidence and store approval/readiness recorded; real launch requires approval.

Priority P0 (joint launch)  |  Phase 10

#### MOB-020  Real-device joint release

Run matched critical workflows on supported Android and iOS devices, web desktop/mobile and staff web against one staging backend.

MAT-020: Sale and rental complete end-to-end with negative cases; both native platforms and both web apps pass sign-off before public MVP.

Priority P0 (joint launch)  |  Phase 10

## 5. UX and channel coverage

Use the existing v1.0 design tokens and original visual concepts as visual direction, not final pixel specs. Keep original UX IDs; use platform route aliases for Android/iOS and web. Staff web stays role-scoped and responsive; field staff use a mobile agenda. Do not require the native customer app to perform restricted staff actions.

### Customer navigation and complex journeys

- Guest/buyer tabs: Discover, Saved, Workspace (visits/deals/tasks), Account. Owner context: Overview, Properties, Tasks, Account. Shared notification entry and context switch; role switching never elevates access.
- Owner journey: 1 Sell/Rent → 2 service eligibility/location → 3 property facts → 4 ownership/co-owner/representative → 5 price/availability → 6 authorized media → 7 dynamic documents → 8 quote/mandate → 9 preview + version approval → 10 asynchronous staff verification and publication status. Save/exit, resume, back, validation and correction links on all applicable steps.
- Buyer journey: search/compare → property detail → sign-in only when required → enquiry/qualification → eligible visit → feedback → offer/counter → accepted deal → permitted evidence/legal/loan → agreement/registration → fee milestone → handover/society → support. Rental follows case-specific execution, inventory, renewal/exit.
- Deal workspace always shows state, evidence type, blockers, responsibility, due date, next action, activity and support. Document upload progress → security check → review → correction or approved evidence; separate legal outcome. No fake progress percentage.

### Channel coverage of baseline screens

C = consumer Angular web + Android + iOS; S = authorized staff Angular web; F = field-optimized staff web. C/S means role-appropriate views, not access to the same data. These are delivery mappings, not new permissions. Where an original screen combines staff/customer tasks, split route/variant only as needed while preserving source ID.

| Source ID | Screen | Channels |
| --- | --- | --- |
| UX-001 | Discovery landing | C |
| UX-002 | Search results | C |
| UX-003 | Map results | C |
| UX-004 | Property detail | C |
| UX-005 | Gallery / floor plan | C |
| UX-006 | Saved homes | C |
| UX-007 | Property comparison | C |
| UX-008 | Sign in / OTP | C |
| UX-009 | Profile / preferences | C |
| UX-010 | Buyer requirements | C |
| UX-011 | Visit request | C |
| UX-012 | My visits | C |
| UX-013 | Visit detail / feedback | C |
| UX-014 | Offer composer | C |
| UX-015 | Offer thread | C |
| UX-016 | Buyer deal workspace | C |
| UX-017 | Buyer document room | C |
| UX-018 | Service quote / agreement | C |
| UX-019 | Service payment / receipt | C |
| UX-020 | Registration / handover | C |
| UX-021 | Owner overview | C |
| UX-022 | Owner properties | C |
| UX-023 | Listing wizard | C |
| UX-024 | Owner identity / authority | C |
| UX-025 | Listing preview / changes | C |
| UX-026 | Owner visit decisions | C |
| UX-027 | Owner offer decisions | C |
| UX-028 | Owner document checklist | C |
| UX-029 | Upload / replacement | C |
| UX-030 | Sharing consent | C |
| UX-031 | Mandate / service engagement | C |
| UX-032 | Staff lead inbox | S |
| UX-033 | Deal pipeline | S |
| UX-034 | Staff deal detail | S |
| UX-035 | Listing moderation | S |
| UX-036 | Verification queue | S |
| UX-037 | Review decision / history | S |
| UX-038 | Advocate workspace | S |
| UX-039 | Team task queue | S |
| UX-040 | Visit calendar / dispatch | S |
| UX-041 | Field day agenda | F |
| UX-042 | Field visit completion | F |
| UX-043 | Finance dashboard | S |
| UX-044 | Refund / dispute case | S |
| UX-045 | Property-fund evidence | C/S |
| UX-046 | Support case | C/S |
| UX-047 | Trust / abuse review | S |
| UX-048 | Notification centre | C/S |
| UX-049 | Reports / metrics | S |
| UX-050 | Staff / permissions | S |
| UX-051 | Configuration | S |
| UX-052 | Audit / consent records | S |
| UX-053 | Privacy requests | C/S |
| UX-054 | Account / case restriction | C/S |
| UX-055 | Content and locality publishing | S |
| UX-056 | Authorized data import | S |
| UX-057 | Rental renewal and exit | C/S |
| UX-058 | Loan and tax coordination | C/S |
| UX-059 | Specialist service order | C/S |
| UX-060 | Co-owner and representative approvals | C/S |
| UX-061 | Keys and original- document custody | C/S/F |
| UX-062 | Integration health and retries | S |
| S-063 | Company compliance dashboard | S |
| S-064 | Company compliance vault | S |
| S-065 | Broker-risk review queue | S |
| S-066 | Risk-factor detail | S |
| S-067 | Appeal submission | C |
| S-068 | Appeal review | S |
| S-069 | Owner-side confirmation | C |
| S-070 | Representative mandate review | S |
| S-071 | Loan eligibility calculator | C |
| S-072 | Lender comparison | C |
| S-073 | Loan document readiness | C |
| S-074 | Loan application tracker | C |
| S-075 | Society transfer checklist | C |
| S-076 | Society configuration | S |
| S-077 | Utility transfer guide | C |
| S-078 | Completion summary | C |

### Additional native/supporting screen states

| New UX ID | Screen or variant | Trace |
| --- | --- | --- |
| M-001 | Splash/bootstrap, service/update/offline state | MOB-001/015/018 |
| M-002 | Permission rationale and denied fallback (camera/photos/notifications) | MOB-008/011 |
| M-003 | Native session expiry/recovery and device-session management | MOB-003/005 |
| M-004 | Upload recovery and pending queue | MOB-009 |
| M-005 | Notification deep-link recovery / expired target | MOB-005/011 |
| M-006 | Payment return and pending verification | MOB-014 |
| M-007 | Account deletion request / tracking; web companion route | MOB-016 |
| M-008 | App version/update and privacy/permission settings | MOB-018/019 |

## 6. Phase-wise implementation and dependency gates

This is the controlling delivery sequence. Every slice must implement backend, PostgreSQL migrations, applicable customer web, native Android/iOS shared screens, staff screens, audit and tests. Do not postpone mobile to the final phase. Phase 0 and 1/2 reported partial work is a starting point, not accepted completion. Implement prerequisites (documents/quotes/compliance) before the dependent feature even if their full modules are scheduled later.

### Phase 0 — Foundation remediation

Source work package(s): A

Audit current repo and both sources; secure npm and version matrix; native PostgreSQL credentials, schemas/migrations and real test DB; preserve .NET/Angular shells, audit/CQRS/UoW/outbox.

Exit evidence: API/worker and both web apps run without Docker; actual PostgreSQL tests pass or explicitly blocked; architecture tests.

### Phase 0A — Native mobile foundation

Source work package(s): A

Create separate React Native Expo workspace; shared contracts; native navigation, env config, secure transport/session interfaces, errors, native design system, test harness; Android dev build and iOS development build plan/verification.

Exit evidence: Android and iOS build smoke evidence; navigation, shared contract, network and accessibility smoke; blockers tracked, not marked accepted.

### Phase 1 — Identity, configuration and company compliance

Source work package(s): A/G

OTP, session/CSRF/native token lifecycle, role/resource auth, consents, account deletion foundation, zones/masters/legal profiles, company compliance vault, expiry and content claims.

Exit evidence: Cross-account tests; guest/owner/buyer/staff sign-in; revoke; expired compliance blocks affected quotes and deals; all channels share account.

### Phase 2 — Supply, owner, publication and broker exclusion

Source work package(s): B/G

Property canonical identity, ten-stage wizard, co-owner/POA, G0/G1 document upload/review, service quote/mandate foundation, risk score/appeal and centralized publication gate.

Exit evidence: Owner drafts across channels, valid listing publishes only after all prerequisites; fake owner blocked, legitimate family review and appeal audited.

### Phase 3 — Discovery and buyer requirements

Source work package(s): B

Search/filter/sort/map/list, shareable SEO routes, approved snapshots, details, media, saved/compare, alerts and requirements.

Exit evidence: Guest sees only approved public projections; saved/search state sync; detail URL opens web and app safely; accessible map alternative.

### Phase 4 — CRM, communications and visits

Source work package(s): C

Enquiry dedupe/assignment, SLA, messages, notifications/push, owner/staff availability, booking/hold/reschedule/cancel, field agenda and custody.

Exit evidence: Enquiry to completed visit; concurrent booking rejected by DB/application; notification retries and consent honored.

### Phase 5 — Offers, deals and restricted documents

Source work package(s): D

Versioned sale/rent offers, co-owner approval, reservation, deal workspace, G2+ evidence, redaction/access grants, corrections and legal tasks.

Exit evidence: Concurrent incompatible acceptance blocked; accepted commercial snapshot; expired/revoked access denied; correct next action across channels.

### Phase 6 — Legal, loan, agreement and registration

Source work package(s): D/H

Professional findings, conditional ownership, lender eligibility/comparison/disclosure/checklist/tracking, agreement versions, G3/G4/G5 and authorized registration evidence.

Exit evidence: Loan sanction not completion; material revision reopens affected approvals; blocked and successful registration branches pass.

### Phase 7 — Billing, payments and financial reconciliation

Source work package(s): E

Expand quotes/mandates into invoice milestones, hosted service payment, webhook/receipt/reconciliation/refunds/credit notes, direct-party property payment evidence.

Exit evidence: Correct fee trigger, no custody; duplicate/late webhooks, failure and refund tests; mobile payment interruption recovers.

### Phase 8 — Possession, society, rental lifecycle and last-mile

Source work package(s): D/H

G6, signed handover, inventory/meters/keys, society checklist/config/pending acknowledgement, utilities, closing pack, rental renewal/exit/deposit disputes, post-possession tickets.

Exit evidence: Sale/rent complete only on approved conditions; society status synchronized; completion summary honest; grievances tracked.

### Phase 9 — Admin, governance, support and reporting

Source work package(s): E/F

Full scoped admin, risk/compliance/loan/society config, audit, privacy, retention/deletion, content, exports, SLA and actual-data reporting.

Exit evidence: Role-scoped admin tests; no static counters; privacy request and audit export; field workflow verified.

### Phase 10 — Hardening and joint MVP launch

Source work package(s): F

All NFR/TAT/BAT/MAT, load/security/accessibility, backup/restore, operational training, both web deployables, Android AAB, iOS signed build, real device UAT and store submission.

Exit evidence: Joint release sign-off; one end-to-end sale and rental plus exception cases, real provider/fallback evidence; no critical authorization, money or gate defects.

### Mandatory delivery status model

Not started → In progress → Partially implemented → Implemented / awaiting validation → Tested → Accepted. Use Blocked with exact prerequisite and owner where applicable. Build-only, unit-only, UI-only and database-unverified are not accepted. Independent tasks may continue, but dependent live workflows remain gated. Maintain BFR/DWF/DOC/UX/NFR/TAT/MOB/MAT traceability, implementation paths, contracts, roles, migrations, client evidence and test commands.

## 7. Local development without Docker

- Reuse native Windows PostgreSQL (17.5 reported on localhost:5432). Obtain authorized dev credentials via .NET User Secrets or environment, create dedicated least-privilege app role and jioghar_dev plus isolated jioghar_test. Never reset passwords, weaken pg_hba, expose secrets, or touch unrelated databases.
- Verify PostGIS extension availability. Install matching native extension using approved installer if authorized. Without PostGIS, continue non-spatial modules and a clearly documented lat/lon basic query adapter; isolate spatial migrations; advanced spatial acceptance remains blocked until real PostGIS tests pass.
- Use actual PostgreSQL integration tests, not EF InMemory/SQLite substitutes; protect test reset from non-test DB. Generate/review migrations where possible before credentials arrive. Docker, Docker Desktop, WSL, Kubernetes and Testcontainers are not required for local development.
- Run .NET API and worker natively; Angular consumer/staff via existing workspace scripts, consistent dev HTTPS/proxy/CORS. React Native via Expo development builds, Android Studio emulator or physical phone, secure reachable dev API. iOS requires macOS/Xcode or approved EAS cloud build; Windows alone cannot produce local iOS release or simulator validation.
- Use local private filesystem evidence adapter and development-only OTP, notifications/payment test adapters as appropriate. Never report simulated provider success as live. No additional paid services or cloud provisioning without approval. Preserve existing Docker/Bicep files as optional deployment infrastructure.

### Suggested runbook (inspect actual paths first)

Root: dotnet build JioGhar.sln; dotnet test JioGhar.sln; dotnet run --project src/JioGhar.Api; dotnet run --project src/JioGhar.Worker. Angular workspace: npx ng serve consumer-web --port 4200; npx ng serve staff-web --port 4201. Mobile workspace: npm ci; npx expo-doctor; npx expo start --dev-client; npx expo run:android. iOS build/submit via approved macOS or EAS profiles only. Add PowerShell setup/start/migrate/test/health scripts using existing conventions; log blockers without secrets.

### Repository checkpoint from execution reports (not independently verified)

Existing foundation reported: 20 .NET projects, 12 modules, in-house CQRS, shared audit/ProblemDetails/outbox, initial Configuration/Identity/CompanyCompliance and Catalogue/TrustAndVerification; Angular consumer and staff build, partial four-step listing wizard and risk queue. Last reported tests: 12 unit, 2 architecture, 1 health integration; PostgreSQL credentials/PostGIS and Angular/native E2E not verified. Inspect repository, correct phase statuses, complete missing Phase 1–2 gates and continue dependency-ready work. This BRD does not certify implementation.

## 8. Release engineering, UAT and sign-off

| Gate | Mandatory evidence |
| --- | --- |
| Source coverage | All 88 BFRs, 20 DWF controls, 65 document references (deduped implementations with mapping), 78 source screens, 10 NFRs, all available technical story/acceptance IDs and 20 MOB/MAT requirements tracked; all applicable P0/P1 accepted. |
| API and persistence | Canonical OpenAPI checked against controllers and web/native clients; migrations applied on real dev/test/staging DB; concurrency/authorization/idempotency/rollback verified; no fake provider success. |
| Customer journeys | Owner to reviewed publication, buyer search/visit/offer, legal and registration evidence, correct service fee, handover and society; rental to renewal/exit; exception route and post-possession grievance. Same backend across web, Android and iOS. |
| Negative paths | Rejected evidence, missing co-owner/owner confirmation, risk false positive and appeal, unavailable property, conflicting visit/offer, expired share, session revoke, stale version, duplicate/late webhook, payment cancellation/refund, compliance expiry, network interruption and retry. |
| Web quality | Consumer desktop/mobile + staff desktop/field responsive testing, 320–1440px representative widths, accessibility keyboard/screen reader, SEO public routes, noindex private routes, valid canonical URLs and privacy-safe PWA cache. |
| Android | Signed AAB; Play test track; target API/permissions/SDK/Data safety current-policy verification; device test incl. back, rotation, low memory, upload, notification, deep links, payment, deletion. |
| iOS | Signed distribution build, TestFlight; actual iPhone test, VoiceOver, safe areas, camera/files, permission denial, notifications, universal links, payment, account deletion; current Xcode/SDK/privacy requirements verified. |
| Store compliance | Real developer accounts, app identifiers approved, signing keys controlled, privacy policy and support/deletion URL, screenshots/metadata, reviewer instructions/test account isolated from live data, current payment/UGC moderation policy checks. Store approval is external; do not claim it before evidence. |
| Production operations | Approved regulatory profile, legal/commercial configs, lender/provider credentials or authorized manual routes, service team/SLAs, monitoring, backups and tested restore, incident and rollback plans. No demo data in production. |
| Joint launch | Sponsor, product/UX, architecture, QA/security, operations and legal/finance sign-off; both web and both native channels accepted and distribution approved for public release. No web-only MVP substitution. |

### MVP store readiness vs actual public release

A signed app installed via internal testing is release-candidate evidence, not app-store publication. EAS cloud use, Apple/Google developer account enrollment, signing/distribution and store submission may incur fees and require user authorization. Development can proceed locally and with approved build access; no unauthorized paid account or production deployment. Track store review status and blockers. Launch only after the agreed joint public distribution gate passes.

## 9. Development agent operating instructions

Use existing AGENTS.md and seven persistent role instructions; add one React Native Mobile Engineer instruction file (eighth role). Where native Codex delegation is available, use supported configuration; otherwise execute role responsibilities directly and report that distinction. Do not duplicate working code or introduce parallel frameworks.

| Role | Required ownership |
| --- | --- |
| Solution Architect | Reconcile sources, module ownership, ADRs, dependency/gates, cross-platform contracts. |
| .NET Backend | Domain/handlers/controllers/auth/transactions; central G0–G6 and business rules. |
| Angular Frontend | Existing consumer/staff web; all applicable screens, SEO/PWA, responsive UI, typed clients. |
| React Native Mobile (new) | One Expo app, secure native auth, native capabilities, responsive native UX, Android/iOS test and build. |
| Database Engineer | EF mappings/migrations, native PostgreSQL/PostGIS, isolation, constraints and backup. |
| QA/Security | Traceability-driven tests on real DB, web and native, security/privacy and negative journeys. |
| DevOps | Native dev scripts, CI matrices, signed release artifacts, secrets, environment gates and runbooks. |
| UX Architect | Cross-channel IA, ten-stage wizard, action-oriented workspaces, accessibility and real-device UX. |

### Execution loop

Read this entire master BRD and its incorporated sections before coding. Inspect repository and tracker, reconcile actual existing work, record decisions. For each slice: confirm IDs and UX → domain + DB + migration → CQRS + controller + auth + contract → consumer web + native + staff as applicable → real API integration → tests and fixes → evidence → next dependency-ready slice. Keep external integrations blocked if credentials/approvals unavailable; continue independent work. No repeated planning-only output, no re-scaffolding or destructive changes. Do not stop at Phase 1 or after mobile skeleton.

Persist IMPLEMENTATION_PROGRESS.md, REQUIREMENT_TRACEABILITY.md, SCREEN_INVENTORY.md, IMPLEMENTATION_ROADMAP.md, API contract, migration inventory, test evidence, DECISION_LOG.md and RISK_REGISTER.md. Every report lists actual commands/results, each client coverage, migrations, tested vs untested, blockers and exact next task. Resume from checkpoint after execution limits. Do not claim acceptance based on builds or placeholder UI.

Execution directive: Update AGENTS.md to use this V3.0 master as the controlling source; preserve earlier source files as historical evidence. Continue from existing JioGhar code, remediate Phase 0–2 gaps, start the React Native foundation immediately, and deliver all remaining dependency-ready phases across web and mobile.

## Part II — Incorporated original v1.0 baseline

Source: OwnerBridge_Implementation_BRD(1).pdf, 96 pages, 29 December 2026. All original functional, document, UX and technical material below remains in scope subject to Part I and v2.0 amendments. Source page locators refer to the supplied PDF, not current Word page numbers. Historical brand text is normalized to JioGhar; original visual boards retain their original artwork. Old stack/release statements are superseded by Part I.

V1.0 source page 1 / 96

V3.0 precedence: use Part I for final name, Angular web, React Native mobile, joint MVP, native development and current agent execution; historical source wording below is retained for traceability.

JioGhar Implementation BRD

Mumbai property service Business requirements, document workflows and UI/UX design

Prepared for Tanveer Version 1.0. 29 December 2026.

Owner listings. One accountable team. Clear steps to completion.

Complete build specification for a company-managed sale and rental service, with owner authority controls, required documents, customer journeys, staff operations and transaction closure.

This package specifies the product to build. The interactive HTML and interface boards use fictional data; they are not a deployed or certified production system. JioGhar is a working name subject to brand clearance.

#### Scope at a glance

61 business requirements; 20 document controls; 50 document types; 62 production screens; 10 non-functional targets; 51 technical delivery stories; 61 core API operations.

#### Navigation

A. Business model and operating workflows

B. Business requirements and acceptance catalogue

C. Required-document workflow and controls

D. Detailed catalogue of 50 document types

E. UI/UX design and 62-screen inventory

F. Visual interface concepts

G. Architecture and technical implementation

H. Operational record templates

I. Developer handoff and validation record

J. Implementation start instructions

Start with A for the business model, C and D for paperwork, and E and F for the proposed experience. Engineering should use B, G, I and J with the companion CSV and OpenAPI files.

V1.0 source page 2 / 96

V3.0 precedence: use Part I for final name, Angular web, React Native mobile, joint MVP, native development and current agent execution; historical source wording below is retained for traceability.

### A. Business model and operating workflows

#### 1. Product decision and document control

Build a Mumbai property platform in which owners list their own properties and one accountable company manages the transaction. The company is the service operator and, where applicable, the real estate agent. Independent brokers cannot register to list properties, receive leads, or represent an undisclosed seller. A buyer or tenant can discover a property, request a visit, submit an offer, review permitted documents, and follow the transaction to possession. An owner can approve the listing, manage availability, approve offers, supply documents, and track the same deal.

JioGhar is a working product name, not a cleared trademark. The sponsor is Tanveer. This is version 1.0, dated 29 December 2026, with India Standard Time used for business operations. The specification contains the business requirements, document workflow, proposed UI/UX, implementation design, API contract, acceptance criteria, and delivery gates. The interactive HTML is a design prototype using fictional data. The specification and prototype are not a deployed production system.

How to use this package. Read sections 1 to 7 for the operating model, the BFR catalogue for product behavior, the document workflow for transaction gates, the UX specification for screen design, and the technical appendix for implementation. Use the CSV backlog and traceability matrix to create development tickets. The OpenAPI file covers the core integration contract; the endpoint catalogue and requirement records define the wider implementation scope. No module may be called complete solely because a screen has been built.

Requirement precedence. An explicit business rule in this BRD governs over illustrative prototype behavior. Detailed document gates govern over generic CRM stage changes. Server authorization governs over UI visibility. Applicable law and signed transaction terms govern legal and commercial outcomes. The prototype demonstrates selected journeys; screens not demonstrated remain in scope when listed in the screen inventory. A conflict must be logged and resolved through a versioned change request, never silently guessed by a developer.

Definition of complete. A production release includes working customer and staff journeys, persistent data, authorization, real provider integrations or a documented staff-operated fallback, document review, invoice reconciliation, automated critical-path tests, accessibility review, monitoring, backups and a tested restore. A credential placeholder, dummy payment success, static dashboard number or developer-only mock is not production completion.

#### 2. OwnersLane reference and original product direction

OwnersLane's public website describes owner listings, identity verification, search, contact privacy, listing insights, service managers for visits, and agreement assistance. It offers self- listing and managed-service plans for rentals and sales. These publicly described capabilities are

Source link: https://www.ownerslane.com/

V1.0 source page 3 / 96

V3.0 precedence: use Part I for final name, Angular web, React Native mobile, joint MVP, native development and current agent execution; historical source wording below is retained for traceability.

the functional reference; its private app behavior and operational performance were not independently audited.

JioGhar adopts a managed-service operating model. Owner self-entry is an assisted intake route into that service. The proposed experience adds a shared transaction workspace, explicit document gates, separate verification labels, a visible next action, and integrated operations queues. These are original design proposals, not claims that a competitor lacks them. The new UI uses original layouts, illustrations, copy and design tokens; no competitor branding or proprietary assets are reused.

The customer promise is: Owner listings. One accountable team. Clear steps to completion. Marketing must explain that the platform company provides the service and may charge a disclosed fee. Use “no third-party broker listings” only where enforcement supports it. Do not promise that a paid listing, an identity check, an AI score or a document badge guarantees title or eliminates fraud.

#### 3. Scope, assumptions and release boundaries

##### 3.1 Complete release baseline

The baseline includes residential resale and rental, and supported completed office/shop transactions where an approved commercial checklist is configured. It includes owner and buyer/tenant accounts; company-assisted listing; identity and authority checks; property marketing; search and shortlists; enquiries and communication; staff assignment; visits; offers; document collection and review; legal and finance coordination; agreement and registration tracking; service-fee collection; possession handover; complaints; administration; reporting; and audit.

Mumbai is the initial enabled service region. Localities, pincodes and service zones are configurable. MMR locations such as Thane and Navi Mumbai can be enabled independently after staffing and jurisdiction profiles are ready; a Mumbai configuration must not automatically apply to them. The customer experience is a responsive web application and installable PWA. Operations is optimized for desktop, and field work for mobile. Native Android/iOS app-store binaries are a separate packaging deliverable if commissioned; the PWA and all baseline workflows must work without them.

Transactions involving co-owners, a representative, inheritance, an existing mortgage, corporate ownership, an NRI participant or restricted housing are supported through conditional review routes. Support means the application can collect the case, identify the applicable checklist, assign specialists and hold or proceed on recorded decisions. It does not mean every such transaction will be accepted by the business or legally eligible to proceed.

The following are outside this product baseline: developer inventory aggregation and channel- partner networks; agricultural land and title adjudication; fractional ownership or investment products; property auctions; automatic loan sanction; custody of sale consideration; an internal

V1.0 source page 4 / 96

wallet; and unapproved escrow. A rejected or unsupported intake must retain a reason and offer an appropriate closure or staff follow-up, not fabricate a supported route.

##### 3.2 Concrete proposed defaults

| Decision | Baseline proposal | How a change is controlled |
| --- | --- | --- |
| Operating model | Company-managed service; no external broker accounts | Sponsor-approved policy version |
| Fee payer | Owner pays the quoted service fee; buyer/tenant discovery and ordinary visits are free | Signed quote states any change before commitment |
| Pricing | Flat fee per defined service scope, amount configured by finance | Effective-dated plan and approved quote; no competitor price hard- coded |
| Sale fee milestone | Registered conveyance evidence reviewed under the applicable transaction profile | Contract version and finance sign- off |
| Rental fee milestone | Required agreement execution and registration evidence reviewed under the applicable profile | Contract version and finance sign- off |
| Property funds | Direct participant/bank transfer; application records evidence and acknowledgements | Licensed arrangement required before adding custody |
| Customer contact | In-app communication and company coordination; explicit, scoped consent for contact disclosure | Consent is logged and revocable for future access |
| Publication | Identity, authority, publication checklist and owner approval required | Verification reviewer controls the gate |
| Public address | Locality and approximate map location; flat number hidden | Exact details disclosed only for an approved purpose |
| Listing freshness | Availability reconfirmation every 14 days; reminder on day 12; pause on expiry | Configurable policy; changes do not rewrite historical evidence |
| Operating hours | 09:00 to 19:00 IST, configurable seven-day calendar | Service zones and staff calendars determine real slots |
| Standard service target | First response within 4 business hours; document review within 2 business days | SLA dashboard and escalation; this is a target, not an advertised guarantee |

Each fee quote stores payer, amount, currency, tax treatment, inclusions, exclusions, fee trigger, expiry and cancellation/refund terms. Amounts shown in the prototype are fictional examples.

V1.0 source page 5 / 96

The production system must not accept a paid service until a real fee plan, tax configuration and contract template have been approved. This is deployment configuration, not a reason to leave the fee module unimplemented.

##### 3.3 Outcomes and measurement

Measure owner-intake completion; median time from complete intake to publication; percentage of live listings with current availability; qualified enquiries per active listing; completed visits per confirmed visit; offers per completed visit; registered transactions per accepted offer; median days at each deal stage; first-pass document acceptance; unresolved critical document issues; collected service revenue; refund rate; and verified complaint resolution time. Report numerator, denominator, filters and sample size for each rate. Pilot thresholds must be set from observed data; this BRD does not invent revenue forecasts or claim market demand has been validated.

#### 4. Roles, responsibilities and access boundaries

| Role | Responsibility | Main access boundary |
| --- | --- | --- |
| Guest | Browse public inventory and service information | No personal contacts or document vault |
| Owner/co-owner | Submit authority evidence, approve listing and deal terms | Own properties and authorized deals only |
| Buyer/tenant | Save requirements, enquire, visit, offer and provide required documents | Own enquiries and permitted deal material |
| Authorized representative | Perform only explicitly delegated actions | Property, purpose and expiry in a reviewed mandate |
| Relationship manager | Qualify leads and coordinate assigned deals | Assigned service zones, properties and deals |
| Field executive | Conduct visits, capture authorized notes and handover evidence | Assigned visits; minimum necessary address/contact access |
| Verification reviewer | Check identity, authority and publication evidence | Assigned review queue; cannot approve own submission |
| Legal reviewer | Assess transaction documents and legal conditions | Assigned case; reasoned decisions and source evidence |
| Finance user | Issue invoices, reconcile payments and process approved refunds | Service accounting plus approved transaction evidence |
| Support/grievance officer | Resolve tickets and coordinate rights requests | Scoped case access; sensitive content masked by default |
| Operations manager | Assign work, review exceptions and oversee | Branch/service-zone scope; no |

V1.0 source page 6 / 96

| Role | Responsibility | Main access boundary |
| --- | --- | --- |
|  | service quality | automatic legal sign-off |
| Administrator | Manage configuration and access | Audited actions; financial/legal decisions remain separate |
| Specialist provider | Complete an assigned legal, tax or loan task | Time-bound, purpose-specific access; no broker lead resale |

A person may hold customer roles simultaneously, but permissions remain resource-specific. Staff cannot impersonate an owner to approve a quote or sale. Assisted entry records both the staff actor and the actual owner approval. Access to a case is revoked when the assignment ends; lawful retained records remain protected. Legal or lending professionals are specialist service providers, not a disguised external broker marketplace.

#### 5. End-to-end operating workflows

##### 5.1 Owner intake to published listing

1. Owner registers, verifies the contact channel, selects sell or rent and supplies the service

location.

2. The system checks geography and property category, then collects the minimum property

and ownership-intake details. An unsupported route is explained immediately.

3. The owner identifies all owners and any representative. The checklist engine creates the

initial required-document set. Staff can assist with an audit trail and an explicit owner authorization.

4. Identity review, authority review, duplicate checks and publication review run as distinct

tasks. Missing, unreadable or contradictory evidence creates a return request with a reason.

5. A service quote and mandate are approved. Property particulars, asking price, media, privacy

settings and viewing availability are prepared.

6. The owner approves the actual listing version. A reviewer passes the publication gate. Search

indexes only the approved snapshot and records the verification dates.

7. A relationship manager receives the assignment. Availability refresh, enquiry handling and

service tasks start. Significant changes create a new approval version; they cannot silently change an already accepted deal.

##### 5.2 Buyer discovery to offer

1. Buyer searches within the enabled area, sees total cost components and the exact meaning of

each verification label, then saves or compares properties.

V1.0 source page 7 / 96

2. Buyer creates an enquiry with an intent, timeline and contact preference. The system links

duplicate enquiries to one lead while preserving channel history.

3. The relationship manager qualifies the requirement without collecting unnecessary financial

or identity documents. Identity checks are requested at the relevant disclosure or visit stage.

4. Buyer selects an available visit slot. Owner access, staff availability and property availability

are revalidated before confirmation.

5. The visit is conducted and an outcome is recorded. Buyer receives a next action: ask a

question, request permitted documents, make an offer or close the enquiry.

6. Offer terms are versioned. The owner can accept conditionally, reject or counter; required co-

owner approvals are collected. The company cannot accept an offer on behalf of an owner without a legally valid, reviewed authority.

7. Conditional acceptance creates the deal workspace and reservation policy. It does not transfer

title, release property money or represent completed legal due diligence.

##### 5.3 Accepted sale to possession

The deal workspace fixes the accepted commercial version, participants, property and checklist profile. A legal reviewer requests and reviews the appropriate evidence; a financing or tax task is added only when relevant. The parties approve the latest agreement version. An execution and registration readiness check ensures unresolved mandatory conditions cannot be skipped. Registration details and evidence are recorded through an authorized external process or verified manual upload. Property funds move through the agreed participant/bank route; the system records payment acknowledgements separately from company invoices. Possession follows a signed handover checklist covering keys, meters, inventory, outstanding items and acceptance. Completion is recorded only when the applicable handover conditions pass; accounting can remain in a separately visible pending state.

##### 5.4 Rental to renewal or exit

Rent, security deposit, tenure, escalation, lock-in, notice, maintenance responsibility and permitted use are explicit offer fields. The legal profile determines the agreement and registration steps. Tenant information submission is a jurisdiction-specific task; it is not labelled “police NOC”. Move-in records inventory and meter readings, with both parties able to record exceptions. Reminders can support expiry, renewal or exit. The application records deposit- return claims and acknowledgements without holding the deposit. Renewal is a new approved terms version with any required fresh documents and registration tasks.

##### 5.5 Required-document journey

The detailed document appendix defines G0 intake, G1 publication, G2 offer-to-due-diligence and restricted disclosure, G3 agreement readiness, G4 execution/registration readiness, G5 registration evidence and handover readiness, and G6 completion/archive eligibility. At each gate the user sees what is required now, what is conditional, who must provide it, who will

V1.0 source page 8 / 96

review it, and which action is blocked. Uploading a file is not the same as approval. Replacing an approved document creates a new version and reopens only the affected reviews. A reviewer cannot mark an unavailable document as received to advance a deal.

#### 6. Commercial and operational policies

##### 6.1 A single accountable company

Every listing has an owner or reviewed legal authority, one service mandate and a named company relationship manager. The operator cannot sell owner contact data or forward leads to independent brokers. Owner-paid advertising or external promotional channels require permission and approved listing content; the company must not scrape or repost someone else's listing as its own inventory. External professionals are engaged for an explicit task with scope, fee, data access and responsibility disclosed.

If both sides ever pay for a service, each party must see that arrangement and any conflict disclosures before signing. The baseline implementation supports separate quotes but enables owner-paid plans only. Staff incentives cannot change the displayed offer order, hide a better offer, or bypass a review gate. Offers are recorded chronologically and shown with consistent criteria.

##### 6.2 Cancellation, refunds and disputes

Owners can withdraw before a deal reaches a contractually constrained stage. The system explains the current consequences using the signed plan version and routes a constrained withdrawal for review. Buyer or tenant withdrawal records the reason and notifies the relevant people. A property token or deposit dispute is tracked separately from a company service-fee refund. Do not promise automatic recovery of money transferred directly between parties.

Service cancellations before the fee trigger create no success-fee invoice under the baseline proposal. Separately accepted paid add-on work can have its own disclosed earned-fee rule. Duplicate gateway charges are refunded after reconciliation. Other refunds require an amount, reason, governing terms, reviewer and approval history. A disputed invoice is never deleted to improve revenue figures; adjustments use traceable credit notes or reversals.

##### 6.3 Brokerage exclusion and fraud handling

Owner declarations, authority evidence, repeated-contact patterns, duplicate-property matches and staff investigation support broker exclusion. Automated signals create a review case, not a definitive accusation. Multiple legitimate family properties or a disclosed corporate owner must have a review route. Suspended users can respond to the reason and appeal. Evidence of impersonation or a disputed title pauses the relevant listing and freezes affected transaction steps while preserving a lawful record.

V1.0 source page 9 / 96

##### 6.4 Privacy, legal profiles and regulatory configuration

MeitY's DPDP Rules publication includes rules, a corrigendum and a phased enforcement timeline. Product privacy controls must be implemented from the outset, while counsel records the provisions and effective dates applicable to launch. A single “DPDP compliant” checkbox is insufficient evidence.

Keep transaction identity checks, owner authority checks, title review and agent-registration applicability separate. The business must determine which transactions require which registration and professional involvement. The Income Tax Department's current Form 141 guidance demonstrates why tax forms and legal section numbers must be effective-dated configuration rather than legacy constants in code. The application coordinates approved tax steps; it does not autonomously select a tax treatment for an NRI or other complex case.

The operator's regulatory profile must record legal entity, relevant agent registration, validity, permitted geography, staff competency requirements where applicable and supporting evidence. MahaRERA's official agent-related order discusses section 9 registration in relation to promoter transactions and associated project records. Counsel must classify each supported transaction and record any applicable operating restriction. Do not implement either a blanket claim that all resales require the same registration or a blanket resale exemption. A legally required expired registration blocks affected marketing or facilitation until resolved.

The Mumbai Police tenant-information page distinguishes tenant information from a police NOC and limits that online service to the relevant commissionerate. The document workflow must use the correct authority, current local procedure and submission evidence for the property location.

##### 6.5 Required service documents and business templates

The product must version and store the approved service terms, listing mandate, privacy notice, consent notices, fee quotation, cancellation/refund policy, grievance procedure, document- sharing authorization, viewing consent, offer summary, legal-review instruction, execution checklist, handover record and specialist engagement terms. The implementation pack includes template field requirements and task checklists. Transaction agreements and powers of attorney must be professionally drafted and approved for the actual case; a generic auto-generated text is not treated as a valid conveyance instrument.

#### 7. Delivery plan, rollout and commercial decisions

##### 7.1 Build order with completion evidence

| Work package | Deliverable | Exit evidence |
| --- | --- | --- |
| A. Foundation | Identity, scoped roles, consent, configuration, audit, environments | Cross-account access tests; deployment and restore rehearsal |
| B. Supply and discovery | Intake, document G0/G1, review, publish, search, shortlists | Owner can submit and publish a reviewed property; buyer can |

Source link: https://mumbaipolice.gov.in/TenantForm?ps_id=2

Source link: https://maharera.maharashtra.gov.in/sites/default/files/Orders_and_circulars/121.pdf

Source link: https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/form-141-faqs

Source link: https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025

V1.0 source page 10 / 96

| Work package | Deliverable | Exit evidence |
| --- | --- | --- |
|  |  | discover it |
| C. Service operations | Leads, assignment, communication and visit scheduling | End-to-end enquiry and completed visit with notifications |
| D. Transaction and documents | Offers, deal state, G2-G5, legal tasks, registration and handover | Sale and rental scenarios pass with blocked and successful branches |
| E. Revenue and support | Quotes, invoices, gateway, refunds, reconciliation, complaints | Duplicate webhook, failure, refund and invoice reporting scenarios pass |
| F. Launch hardening | UX/accessibility, reporting, monitoring, runbooks and training | Agreed load, recovery, security and user acceptance gates passed |

These are sequencing groups, not permission to omit a module from the complete baseline. A pilot may restrict geography and user count while keeping the full supported transaction journey usable. Dates and budget require the team's capacity, provider onboarding times and specialist availability; no delivery guarantee is implied by an unestimated feature list.

##### 7.2 Launch configuration register

Before live paid transactions, the sponsor supplies the legal company name and registrations where applicable; service zones; support contacts and hours; actual fee amounts and tax treatment; approved contract and privacy versions; payment, messaging and identity-provider accounts; professional review arrangements; retention schedule; incident contacts; and refund approval limits. These values are configuration and operational inputs. Development can proceed using clearly segregated test profiles; no production record may inherit a dummy company identity or test payment key.

##### 7.3 Acceptance of the complete product

Business acceptance requires an owner, a buyer/tenant, a relationship manager, a verification reviewer, a legal reviewer, a finance user and a support user to complete representative tasks with their own scoped accounts. At least one resale and one rental must be exercised from intake to handover in a controlled test environment, plus an exception route involving co-ownership or a mortgage. Test a rejected document, expired consent, unavailable property, conflicting visit, competing offers, late webhook, cancelled transaction, refund and restricted user. The release decision is documented with unresolved defects and owners. Critical authorization, money- accounting or mandatory-gate defects block launch.

Import the handoff into a tracked backlog, preserve requirement IDs and attach acceptance evidence. AI-generated code must pass the same release gates as other code.

V1.0 source page 11 / 96

### B. Business requirements and acceptance catalogue

Every item below belongs to the complete baseline. P0 is a critical delivery dependency; P1 may be built later in the sequence but is not silently removed from the agreed product. API route groups are implementation pointers, not a substitute for the API contract. Detailed document and technical requirements supplement these business requirements.

#### Accounts and trust

##### BFR-001. Account and role onboarding

Guests may browse; an account is required to save, enquire or request a visit. Use verified mobile or email with resend limits, expiry, recovery and an adult contracting-party declaration. One person may be an owner and a buyer with separate workspace context.

Acceptance BAT-001: A valid verification creates one account; an expired code fails without creating an account; changing workspace does not expose another person's records.

Implementation links: Account setup; Profile. Data: User; ContactVerification; RoleMembership. Priority: P0.

##### BFR-002. Identity review

Collect identity evidence only when the relevant gate requires it. Support an approved provider and a documented manual route. Store the verification result, method, reference, reviewer and date; avoid mandatory raw Aadhaar storage. Provider failure leaves a pending state.

Acceptance BAT-002: A provider timeout creates a retry or manual task; a successful identity check cannot set property authority or legal-review status.

Implementation links: Identity check; Review queue. Data: IdentityCase; VerificationAttempt. Priority: P0.

##### BFR-003. Consent and preferences

Capture separately versioned service terms, privacy acknowledgement, optional marketing choices and document/contact sharing grants. Show purpose, recipient, duration and withdrawal action. Marketing is optional and must not be bundled into a required visit consent.

Acceptance BAT-003: Declining marketing preserves enquiry ability; revoking a sharing grant blocks subsequent access and creates an audit event.

Implementation links: Consent settings; Share dialog. Data: ConsentRecord; AccessGrant. Priority: P0.

V1.0 source page 12 / 96

##### BFR-004. Resource-scoped permissions

Authorize every read, write, export and download by role plus ownership, assignment, branch or explicit grant. Staff role changes require an audited approval and active-session revocation as appropriate. UI hiding is not authorization.

Acceptance BAT-004: A buyer requesting another deal ID receives a denied/not-found response; a field executive cannot download an identity document.

Implementation links: Staff access; All workspaces. Data: RoleMembership; Assignment; AuditEvent. Priority: P0.

##### BFR-005. Broker exclusion with appeal

Do not offer a broker onboarding role. Require owner or legally reviewed representative authority. Repeated listings, reused contact details and duplication create review signals, not automatic proof of brokerage. Record a reason and appeal channel for suspension.

Acceptance BAT-005: A legitimate co-owner can resolve an authority question; a rejected undisclosed intermediary cannot publish through staff-assisted entry.

Implementation links: Authority intake; Fraud review. Data: AuthorityCase; RiskSignal; Appeal. Priority: P0.

##### BFR-006. Co-owner and representative approval

Capture all known title holders and share details where relevant, plus representative scope and expiry. Require the applicable approvals for publication, document sharing and accepted terms. A representative cannot receive permissions beyond the reviewed mandate.

Acceptance BAT-006: A missing required co-owner approval blocks the gated action; expiry of a POA or mandate reopens the authority review.

Implementation links: Owner parties; Approval request. Data: PropertyParty; Mandate; Approval. Priority: P0.

#### Property intake and supply

##### BFR-007. Service eligibility and intake

Check transaction type, property category, pincode, service zone and specialist conditions before requesting a large document pack. Support assisted entry with operator identity and later owner approval. Unsupported cases receive a clear recorded outcome.

Acceptance BAT-007: An unserved pincode produces an intake or callback outcome rather than a fake live listing; staff cannot approve on the owner's behalf.

Implementation links: List property; Service availability. Data: Intake; ServiceZone; Property. Priority: P0.

V1.0 source page 13 / 96

##### BFR-008. Property identity and duplicates

Maintain a canonical property separately from marketing listings. Capture structured address, building/society, unit, geo coordinates, type and tenure hints. Use exact and fuzzy duplicate candidates with manual resolution; never silently merge owners or documents.

Acceptance BAT-008: Two owners submitting the same unit enter a duplicate/authority review; two distinct units in one building remain separate properties.

Implementation links: Property details; Duplicate review. Data: Property; Address; DuplicateCase. Priority: P0.

##### BFR-009. Listing form and media

Provide saved drafts and conditional fields for sale/rent and property type. Capture asking amount, carpet area and declared measurement basis, rooms, floor, lift, parking, furnishing, condition, occupancy, availability and recurring charges. Validate media, remove unnecessary location metadata, and record photo authorization.

Acceptance BAT-009: A draft survives logout; missing carpet-area basis is flagged; public photos containing identity papers cannot be approved.

Implementation links: Listing wizard; Media manager. Data: Listing; ListingVersion; MediaAsset. Priority: P0.

##### BFR-010. Publication moderation and owner approval

Publication requires an approved listing version, valid authority, applicable G1 checklist, accepted service terms and owner approval. Material changes to price, ownership, address or disclosure require a new review according to policy. Keep the old published snapshot until the new version passes.

Acceptance BAT-010: Changing a listing price cannot overwrite an accepted offer; a reviewer sees exactly which version the owner approved before publishing.

Implementation links: Listing review; Owner preview. Data: PublicationReview; ListingVersion; Approval. Priority: P0.

##### BFR-011. Listing lifecycle and availability

Support draft, submitted, changes requested, approved, live, paused, reserved, completed, withdrawn and archived states using the implementation state map. Reconfirm availability every configured interval. Pause expired or disputed inventory; restore only after current approvals.

Acceptance BAT-011: An availability expiry removes the listing from active search; a previously saved property shows its new unavailable state without a dead link.

Implementation links: My listings; Availability prompt. Data: Listing; AvailabilityConfirmation. Priority: P0.

V1.0 source page 14 / 96

##### BFR-012. Property costs and disclosures

Display asking price or rent separately from deposit, maintenance, parking, service fees and estimated statutory/third-party costs. Mark estimates with date and basis. Record known occupancy, mortgage, restrictions and unresolved information as declared or reviewed, not inferred facts.

Acceptance BAT-012: The buyer sees which costs are recurring, refundable, estimated or payable to the operator; missing statutory estimates display 'confirm with reviewer'.

Implementation links: Property details; Cost breakdown. Data: CostComponent; PropertyDisclosure. Priority: P0.

##### BFR-013. Verification badge semantics

Show independent identity, authority-document, visit and transaction legal-review states with dates and scope. Missing or expired evidence removes or downgrades the appropriate badge. Never use 'clear title guaranteed' or a single all-purpose verified tick.

Acceptance BAT-013: A passed identity check displays no ownership badge; replacing an authority document suspends its approval until reviewed.

Implementation links: Listing badges; Verification details. Data: VerificationSummary; DocumentReview. Priority: P0.

#### Commercial plans and mandates

##### BFR-014. Versioned plans and fee quotes

Finance configures a flat-fee plan with scope, payer, tax treatment, due milestone, validity and cancellation terms. A quote snapshots that plan; the customer accepts the exact version. Default payer is owner and ordinary buyer/tenant discovery and visits are free.

Acceptance BAT-014: A later plan-price change does not alter an accepted quote; an expired quote requires a new acceptance before paid work starts.

Implementation links: Plans; Quote review. Data: PlanVersion; FeeQuote; QuoteAcceptance. Priority: P0.

##### BFR-015. Service mandate and representation

Store the approved mandate, property, service scope, term, fee basis and permitted company actions. Any exclusivity is explicit and off by default. Record signatures/acceptances through the legally appropriate mechanism and allow a copy to be downloaded.

Acceptance BAT-015: A non-exclusive mandate is not shown as exclusive; an expired mandate prevents new marketing until renewed or reviewed.

Implementation links: Service agreement; Owner documents. Data: MandateVersion; SignatureRecord. Priority: P0.

V1.0 source page 15 / 96

##### BFR-016. Specialist and marketing add-ons

A separately priced photography, legal, tax or financing-coordination service needs a clear scope, provider, fee and customer acceptance. Only authorized staff or approved specialist providers access the minimum required case data. Disclose any referral arrangement.

Acceptance BAT-016: Declining an optional service does not trigger a charge; a specialist sees only its task documents and loses access on expiry.

Implementation links: Service add-ons; Provider assignment. Data: ServiceOrder; ProviderAssignment. Priority: P1.

#### Discovery and matching

##### BFR-017. Search, filters and sorting

Support sale/rent, locality, map area, budget, property type, bedrooms, carpet area, furnishing, availability and meaningful verification filters. Use deterministic sort choices, pagination, clear active filters and a useful empty state. Show only live authorized snapshots.

Acceptance BAT-017: Combining filters produces the same count as returned results; unavailable or unapproved listings never appear as live search results.

Implementation links: Search; Filter sheet. Data: ListingSearchProjection; SearchRequest. Priority: P0.

##### BFR-018. Location privacy and maps

Show an approximate pin and neighborhood on public pages. Reveal exact unit/access instructions only to authorized parties for a confirmed task and allowed time window. Geocoding and map failure must leave a usable address-based list.

Acceptance BAT-018: A guest cannot obtain the exact unit from API responses or map payloads; a map outage still allows search and visit requests.

Implementation links: Map search; Visit directions. Data: AddressDisclosure; AccessGrant. Priority: P0.

##### BFR-019. Shortlists, comparison and alerts

Allow users to save listings, compare up to three supported properties and save a search. Compare area basis, full cost, availability and verification scope consistently. Notify opted-in users of matching new or materially changed live listings without repeated spam.

Acceptance BAT-019: A saved property that is withdrawn displays that status; disabling alerts stops new marketing deliveries without deleting the saved search.

Implementation links: Saved homes; Compare; Saved searches. Data: Favorite; SavedSearch; AlertSubscription. Priority: P1.

V1.0 source page 16 / 96

##### BFR-020. Explainable requirement matching

Store budget, areas, property criteria, move timeline and must-have preferences. Rank compatible active inventory using declared criteria; show reasons and unmet preferences. Weights are configurable and exclude sensitive or discriminatory attributes.

Acceptance BAT-020: A property outside a hard maximum budget is excluded unless the buyer explicitly allows an expanded search; match reasons reflect actual inputs.

Implementation links: Buyer requirements; Suggested homes. Data: BuyerRequirement; MatchResult. Priority: P1.

#### Leads and communication

##### BFR-021. Enquiry and lead creation

Create one lead per buyer-property intent within a configured deduplication window; preserve each channel event. Capture intent, timeline, requirements, source consent and contact preference. A user receives an enquiry reference and visible status.

Acceptance BAT-021: Repeated taps create one lead, not multiple staff tasks; two different properties create distinct linked leads.

Implementation links: Enquiry form; Lead workspace. Data: Lead; EnquiryEvent. Priority: P0.

##### BFR-022. Lead assignment and service levels

Assign by zone, workload and staff availability, with a named owner and due time. Support manual reassignment, leave cover, an unassigned queue and escalations. Keep stage history and loss reasons; a lead cannot disappear when a staff account is disabled.

Acceptance BAT-022: An unavailable employee receives no new lead; reassignment transfers open tasks while preserving the history and customer thread.

Implementation links: CRM inbox; Assignment. Data: LeadAssignment; Task; SLAClock. Priority: P0.

##### BFR-023. Communication and contact disclosure

Provide a property/deal conversation with participant permissions, attachments subject to scanning, messages, delivery state and reporting. Show company identity clearly. Contact sharing requires an eligible purpose and explicit grant; record who saw what.

Acceptance BAT-023: Revoked access prevents later thread attachments from loading; a contact request denied by the owner does not reveal the number in an API payload.

Implementation links: Messages; Contact approval. Data: Conversation; Message; ContactGrant. Priority: P0.

V1.0 source page 17 / 96

##### BFR-024. Notifications and delivery fallback

Generate transactional notifications from recorded events with channel preferences, deduplication, retries and delivery receipts. Use approved WhatsApp/SMS/email templates and channel permissions. Failed delivery creates an alternative channel or staff task without marking the task completed.

Acceptance BAT-024: A retry does not send the same visit confirmation twice; an opt-out stops marketing; failed delivery remains visible to staff.

Implementation links: Notification settings; Delivery log. Data: Notification; DeliveryAttempt; TemplateVersion. Priority: P0.

#### Visits and field operations

##### BFR-025. Visit slots and booking

Combine owner access windows, staff calendars, property state, travel buffer and booking capacity. Create a short-lived hold and confirm atomically. Support cancellation, reschedule and reminders with reason codes. Require renewed consent for changed material arrangements.

Acceptance BAT-025: Two users cannot acquire the same single-capacity slot; a withdrawn listing blocks confirmation even if a slot was displayed earlier.

Implementation links: Visit calendar; Booking. Data: Visit; SlotHold; StaffCalendar. Priority: P0.

##### BFR-026. Visit conduct and safety

Show an assigned staff profile, meeting instructions and escalation contact. Record check-in/out and attendance with explicit location consent if location is used. Key custody must have issue/return events. Do not continuously track the customer.

Acceptance BAT-026: Only the assigned executive can record the visit outcome; a missed key return creates an unresolved task that survives visit completion.

Implementation links: Field day; Visit detail; Key register. Data: VisitAttendance; KeyCustody; Incident. Priority: P0.

##### BFR-027. Visit outcomes and feedback

Record completed, buyer no-show, owner unavailable, staff cancellation and rescheduled outcomes distinctly. Collect optional feedback and next action; staff cannot invent attendance. Let customers raise a discrepancy and keep correction history.

Acceptance BAT-027: A cancelled visit does not count as completed in reports; a corrected outcome records both original and revised values.

Implementation links: Visit feedback; My visits. Data: VisitOutcome; Feedback; Correction. Priority: P0.

V1.0 source page 18 / 96

#### Offers and negotiation

##### BFR-028. Versioned offer terms

Capture sale price or rental terms, validity, conditions, intended dates, funding status and participant identities. Submission requires acknowledgement that the offer is conditional and not a completed transfer. Staff can draft but the actual party must approve submission.

Acceptance BAT-028: An owner sees the exact conditions with the offer amount; editing a submitted offer creates a new version rather than overwriting the old one.

Implementation links: Offer composer; Offer inbox. Data: Offer; OfferVersion; Approval. Priority: P0.

##### BFR-029. Counters and competing acceptance

Support reject, withdraw, expire, counter and conditional acceptance with required co-owner approvals. Serialize accepted-deal reservation for the property and scope. A counter invalidates previous acceptance of superseded terms. Notify other interested parties without disclosing identities or private offers.

Acceptance BAT-029: Two simultaneous acceptance requests produce at most one active reserved deal; accepting an expired offer fails with an actionable conflict.

Implementation links: Offer comparison; Counter dialog. Data: OfferVersion; Reservation; Deal. Priority: P0.

##### BFR-030. Property-money evidence

Record agreed token/deposit or sale payment milestones, payer/payee, bank/provider references, amount, date and independent acknowledgement. Property money is not platform service revenue. Never collect it into an operator wallet or infer payment from a screenshot alone.

Acceptance BAT-030: A buyer upload remains unconfirmed until the appropriate acknowledgement/review; it cannot mark a company invoice paid.

Implementation links: Transaction payments; Evidence review. Data: PropertyPaymentEvidence; Acknowledgement. Priority: P0.

#### Deal management

##### BFR-031. Shared deal workspace

Create one workspace with the accepted commercial snapshot, checklist profile, participants, tasks, blockers and next action. Show actual dates and responsible people. Progress reflects passed gates, not an editable percentage slider.

Acceptance BAT-031: If a mandatory document is rejected, the corresponding blocked next step appears to both parties with an appropriate non-sensitive reason.

V1.0 source page 19 / 96

Implementation links: Deal timeline; Next actions. Data: Deal; GateEvaluation; Task. Priority: P0.

##### BFR-032. Required-document engine

Instantiate a versioned checklist using transaction type, jurisdiction, owner structure, financing and exception flags. Track required, conditional, optional and not-applicable items; only authorized review can decide a conditional item is not applicable. Enforce all detailed DWF rules.

Acceptance BAT-032: A co-owner added after intake creates the relevant items and invalidates affected approvals; unaffected accepted versions remain traceable.

Implementation links: Document center; Checklist builder. Data: ChecklistTemplateVersion; ChecklistInstance; ChecklistItem. Priority: P0.

##### BFR-033. Secure document sharing

Separate original, sanitized/redacted and approved-to-share versions. Require grant, purpose, recipient and expiry; log preview and download. No title papers or personal IDs are public. Explain that revocation stops future access but cannot retrieve an already downloaded copy.

Acceptance BAT-033: An expired grant denies an old link; a reviewer cannot accidentally share an identity document through a 'share all' control.

Implementation links: Document sharing; Access history. Data: DocumentVersion; Redaction; AccessGrant; AccessEvent. Priority: P0.

##### BFR-034. Professional review and exceptions

Assign legal and conditional specialist reviews with findings, blockers, evidence versions and a decision. Identity review is not title clearance. Mortgage, inheritance, POA, company, NRI and restricted-housing cases follow their approved profiles; uncertain cases stay on hold.

Acceptance BAT-034: A generic admin status change cannot clear a legal blocker; a new adverse document reopens the affected review and alerts the participants.

Implementation links: Legal case; Exception queue. Data: LegalReview; Finding; ExceptionCase. Priority: P0.

##### BFR-035. Agreement versions and approvals

Generate or upload a draft from the applicable approved template with prefilled factual data. Record author, revision, change summary and party approval for the exact version. Electronic acceptance is used only for documents where the approved legal process permits it.

Acceptance BAT-035: Changing a material agreement clause invalidates earlier version approvals; a draft watermark remains until the execution route is completed.

V1.0 source page 20 / 96

Implementation links: Agreement review; Version compare. Data: Agreement; AgreementVersion; PartyApproval. Priority: P0.

##### BFR-036. Registration and execution tracking

Collect applicable government appointments, fee references, witnesses and registration evidence through an authorized process. Distinguish prepared, submitted, executed, registered and evidence reviewed. The application cannot represent a website confirmation as legal transfer without the required evidence.

Acceptance BAT-036: An appointment reference alone cannot mark a sale registered; an unsuccessful registration returns the deal to a visible correction task.

Implementation links: Registration checklist; Execution tracker. Data: ExecutionTask; RegistrationRecord; EvidenceReview. Priority: P0.

##### BFR-037. Finance and loan coordination

Capture financing intent, lender contact consent, application milestones and conditions. Only the lender determines loan approval. Tax and statutory charges use an effective-dated, professional- approved schedule; complex cases create a specialist task.

Acceptance BAT-037: A loan application cannot display sanctioned until verified lender evidence is recorded; missing tax configuration blocks a definitive tax quote.

Implementation links: Finance checklist; Loan tracker. Data: FinancingCase; TaxInstruction; CostEstimate. Priority: P1.

##### BFR-038. Possession and completion

Record possession date, keys, meter readings, inventory, outstanding items and party acknowledgements. Handover conditions must be satisfied or carry an explicitly permitted signed exception. Transaction complete and company invoice settled are separate statuses.

Acceptance BAT-038: Handover with an unresolved mandatory key or possession condition stays pending; an unpaid service invoice remains visible after lawful possession.

Implementation links: Handover checklist; Closing summary. Data: Handover; InventoryItem; CompletionRecord. Priority: P0.

#### Rental management

##### BFR-039. Rental terms and move-in

Use typed fields for rent, deposit, maintenance, tenure, escalation, lock-in, notice, use restrictions and occupants as appropriate. Create the rental-specific agreement and local submission tasks, then document inventory and readings at move-in.

V1.0 source page 21 / 96

Acceptance BAT-039: Rental terms cannot be stored only in free text; moving the start date refreshes dependent tasks and requests affected approvals.

Implementation links: Rental offer; Move-in. Data: RentalTerms; RentalChecklist; OccupancyRecord. Priority: P0.

##### BFR-040. Renewal, notice and exit

Track agreement expiry and configured reminders. Renewal creates a new term version and applicable fresh legal tasks. Exit tracks notice, inspection, keys, dues and deposit claims/acknowledgements; the platform does not hold or automatically adjudicate the deposit.

Acceptance BAT-040: A disputed deduction is shown as disputed rather than silently subtracted; a renewal does not overwrite the original agreement.

Implementation links: Rental dashboard; Renewal; Move-out. Data: RenewalCase; Notice; ExitChecklist; DepositClaim. Priority: P1.

#### Company finance

##### BFR-041. Invoice eligibility and issue

Issue the operator's invoice only after the agreed fee milestone is evidenced and reviewed. Snapshot seller entity, payer, quote, tax configuration and due date. Preserve immutable issued numbers; use credit notes for corrections. Offer acceptance alone is not the default billing trigger.

Acceptance BAT-041: A sale offer acceptance cannot generate a success-fee invoice; registration evidence approval creates at most one eligible invoice for that quote.

Implementation links: Invoices; Billing review. Data: Invoice; InvoiceLine; TaxSnapshot. Priority: P0.

##### BFR-042. Gateway service-fee payment

Create a payment order server-side for the outstanding operator invoice. Use provider-hosted payment collection. Confirm status through authenticated server verification/webhooks, with event deduplication and idempotency. Do not store card credentials.

Acceptance BAT-042: A browser success redirect without confirmed payment does not mark paid; duplicate webhooks create one ledger receipt.

Implementation links: Pay invoice; Payment status. Data: PaymentOrder; PaymentAttempt; Receipt; WebhookEvent. Priority: P0.

##### BFR-043. Refunds, reconciliation and accounting

Reconcile gateway charges, refunds, settlement amounts and fees against invoices. Use approval thresholds and reasoned refunds; support partial refund/credit note without losing the original. Export approved records to accounting and isolate property money from company revenue.

V1.0 source page 22 / 96

Acceptance BAT-043: A refund webhook updates refund status once; a gateway mismatch enters the reconciliation queue and cannot silently alter revenue.

Implementation links: Reconciliation; Refund request; Finance report. Data: Refund; CreditNote; Settlement; ReconciliationItem. Priority: P0.

#### Operations and workforce

##### BFR-044. CRM work queues

Provide list and board views for leads and deals with filters by zone, owner, stage, blocker and SLA. Show a single responsible staff member and an auditable activity history. Dragging a card invokes the same server gates as other clients.

Acceptance BAT-044: A drag to registration-ready fails with a blocker summary when G4 is not satisfied; a saved filter retains the chosen queue context.

Implementation links: Operations pipeline; Team queues. Data: LeadProjection; DealProjection; SavedView. Priority: P0.

##### BFR-045. Field calendar and capacity

Maintain staff availability, leave, capacity, travel buffer and assigned service zones. Supervisors may reassign visits with customer notification; task changes retain the original assignee history. Route suggestions are assistance, not a guaranteed travel time.

Acceptance BAT-045: A staff absence creates reassignment tasks for confirmed visits; a blocked day cannot be booked through an API bypass.

Implementation links: Team calendar; Field day. Data: StaffCalendar; CapacityRule; AssignmentHistory. Priority: P1.

##### BFR-046. Tasks, approvals and SLA clocks

Tasks have type, owner, due date, business calendar, dependency and outcome evidence. SLA clocks distinguish waiting on customer, waiting on provider and internal delay. Escalation never auto-approves a document or financial action.

Acceptance BAT-046: A holiday-aware due date is calculated consistently; an overdue mandatory task escalates and remains unresolved until evidence is accepted.

Implementation links: Tasks; Approval inbox; SLA dashboard. Data: Task; Dependency; SLAClock; Escalation. Priority: P0.

V1.0 source page 23 / 96

#### Support and governance

##### BFR-047. Support and complaints

Create tickets linked to a listing, visit, payment or deal. Capture category, severity, owner, attachments, response target and resolution acknowledgement. Separate a service complaint from a formal privacy or legal dispute; prohibit public exposure of case documents.

Acceptance BAT-047: A complaint raised from a payment page includes the correct invoice without requiring re-entry; closed tickets can be reopened with history.

Implementation links: Help center; Support inbox. Data: SupportTicket; TicketEvent; Resolution. Priority: P0.

##### BFR-048. Disputes, holds and appeals

Apply a scoped hold for authority disputes, suspected impersonation, payment disagreement or legal instructions. State which actions are blocked and who can release the hold. Preserve evidence, allow a response and record an authorized outcome.

Acceptance BAT-048: A held property cannot accept a new offer; releasing a hold requires the designated reviewer and reason, not a general admin override.

Implementation links: Dispute case; Hold dialog; Appeals. Data: Dispute; Hold; AppealDecision. Priority: P0.

##### BFR-049. Privacy rights and retention

Offer access/correction/deletion/consent-withdrawal requests with identity checks and policy- based handling. Document categories have purpose, retention trigger, retention duration, legal- hold handling and deletion evidence. Remove unneeded test or abandoned-intake data on the approved schedule.

Acceptance BAT-049: Deleting an account revokes access immediately while records under lawful retention remain restricted; retention expiry removes originals and derived previews under the same policy.

Implementation links: Privacy requests; Retention console. Data: RightsRequest; RetentionPolicy; LegalHold; DeletionJob. Priority: P0.

##### BFR-050. Security events and audit

Record actor, action, resource/version, time, reason, request correlation and permitted change details. Protect audit history from ordinary edits; exclude document contents, secrets and full payment credentials. Investigate suspicious downloads, role changes and bulk exports.

Acceptance BAT-050: A finance user cannot edit an audit event; a bulk document access incident can be traced without exposing the documents in logs.

V1.0 source page 24 / 96

Implementation links: Audit explorer; Security queue. Data: AuditEvent; SecurityIncident. Priority: P0.

#### Reporting and administration

##### BFR-051. Business dashboards and metric definitions

Provide supply, lead, visit, conversion, stage-age, document, revenue, refund, staff workload and complaints views. Define numerator, denominator, event date, timezone and exclusions. Counts come from actual transaction events and respect role scope.

Acceptance BAT-051: Cancelled visits are excluded from completed-visit conversion; revenue reports separate billed, collected, refunded and net service amounts.

Implementation links: Executive dashboard; Reports. Data: MetricDefinition; ReportingProjection. Priority: P0.

##### BFR-052. Exports and scheduled reports

Support scoped CSV/PDF exports with date range, filters, generation time and data dictionary. Apply masking, access expiry, watermarking where relevant, and audit download. A scheduled report rechecks recipient permissions each time.

Acceptance BAT-052: A former manager does not receive a scheduled export after role removal; exported totals match the same filtered dashboard period.

Implementation links: Report builder; Export history. Data: ExportJob; ReportSchedule; DownloadGrant. Priority: P1.

##### BFR-053. Content, help and search visibility

Manage public service pages, locality explanations, FAQs, terms and contact information through versioned content with preview and publication approval. Public listing SEO uses only allowed data; withdrawn inventory becomes unavailable or redirects appropriately.

Acceptance BAT-053: An unpublished policy draft is not public; identity documents cannot be indexed; expired listings do not advertise live availability.

Implementation links: CMS; Help; Public pages. Data: ContentPage; ContentVersion; Publication. Priority: P1.

##### BFR-054. Master data and policy configuration

Manage areas, categories, amenities, checklist templates, plans, taxes, business calendars, statuses, reasons, SLA rules and provider templates. Use effective dates, preview/diff, authorization and audit. Configuration must not corrupt historical transactions.

Acceptance BAT-054: Changing a checklist template affects new instances; a migration of active deals is explicit and records newly required reviews.

V1.0 source page 25 / 96

Implementation links: Configuration; Policy versions. Data: ConfigurationVersion; PolicyRule; MigrationDecision. Priority: P0.

##### BFR-055. Provider integrations and fallback

Use adapter boundaries for identity, maps, messaging, payment, signing and storage. Record provider reference, request outcome and health. Retry safe requests, quarantine ambiguous results and create staff tasks when a manual route is allowed. No unauthorised scraping of government systems.

Acceptance BAT-055: A provider outage leaves a clear pending status; manual review requires uploaded evidence and reviewer identity rather than fake API success.

Implementation links: Integration health; Exception queue. Data: ProviderAttempt; RetryJob; ManualVerification. Priority: P0.

##### BFR-056. Account restriction and operational recovery

Restrict new actions without corrupting ongoing deals. Revoke sessions and sharing grants as appropriate; reassign work and preserve the customer's route to support. Allow restoration only after review, with a history of the restriction.

Acceptance BAT-056: Disabling a staff account preserves assigned task records and generates reassignment work; a restored user does not recover expired grants.

Implementation links: User administration; Recovery queue. Data: AccountRestriction; SessionRevocation; RecoveryCase. Priority: P0.

#### Experience and launch

##### BFR-057. Accessible responsive experience

Deliver keyboard operation, readable contrast, persistent labels, descriptive errors, logical focus and accessible dialogs. Use mobile-friendly layouts and touch targets. Status is conveyed through text/icons as well as color. Target WCAG 2.2 AA with measured testing.

Acceptance BAT-057: All critical journeys are operable using keyboard and screen reader; 390- pixel layouts have no horizontal scroll for ordinary forms.

Implementation links: All customer and staff screens. Data: UI preferences; ValidationError. Priority: P0.

##### BFR-058. Language, money and time

Use English at launch with externalized strings and a path to Hindi/Marathi content. Display INR in Indian grouping and label carpet-area units. Store timestamps consistently, show IST, and distinguish a date-only legal milestone from an instant.

V1.0 source page 26 / 96

Acceptance BAT-058: A booking shown to buyer, owner and staff resolves to the same IST slot; a date-only possession date does not shift through timezone conversion.

Implementation links: Profile; Booking; Cost components. Data: LocalePreference; Money; DateValue. Priority: P0.

##### BFR-059. Data import and migration

Provide restricted imports for authorized owner/property records with source permission, mapping, preview, validation and duplicate review. Dry-run first; apply transactionally in bounded batches; publish nothing automatically. Preserve row-level results and an undo strategy where safe.

Acceptance BAT-059: An import with duplicate unit records reports the conflict and does not overwrite an existing owner or document; retries do not duplicate accepted rows.

Implementation links: Import wizard; Import results. Data: ImportJob; ImportRow; Provenance. Priority: P1.

##### BFR-060. Resilience and user recovery

Make high-value commands retry-safe. Preserve non-sensitive drafts across a recoverable session; do not cache identity papers or private vault files in an offline PWA. Show pending, failed and retryable states without claiming success prematurely.

Acceptance BAT-060: A network loss during offer submission returns the existing offer on safe retry; offline mode cannot reveal cached private documents.

Implementation links: Offline banner; Retry state; Drafts. Data: IdempotencyRecord; Draft; Job. Priority: P0.

##### BFR-061. Production release and training

Provide environment separation, migrations, monitoring, alert routing, backup/restore, runbooks, staff training and test evidence. Use fictional seed data in demos and segregated provider test accounts. Remove test-data paths from live onboarding.

Acceptance BAT-061: A restore rehearsal recovers a complete test deal with document links and payment references; production blocks test-mode payments and demo users.

Implementation links: Admin health; Training workspace. Data: ReleaseEvidence; Runbook; EnvironmentConfig. Priority: P0.

V1.0 source page 27 / 96

### C. Required-document workflow and controls

JioGhar is a working product name. This chapter specifies original product requirements for a company-operated Mumbai property service. Its checklist is an operational baseline, not a claim that every document is legally mandatory in every transaction. The assigned advocate determines property-specific legal requirements; the assigned chartered accountant determines tax requirements. Once a requirement is marked legally applicable, staff cannot waive it to accelerate a deal.

#### 1. Evidence model and customer promise

The product must distinguish four different checks. A person can pass one and fail another.

| Check | What the system records | Customer-facing wording |
| --- | --- | --- |
| Identity check | Identity provider or authorized reviewer result, method, date, minimum reference and person matched | Identity checked on [date] |
| Ownership evidence check | Submitted acquisition/authority evidence matched to the named property and claimant; unresolved exceptions | Ownership documents reviewed; scope and date available |
| Legal review | Named advocate's transaction-specific review, evidence versions, assumptions, queries and conclusion | Legal review completed for this deal, or Legal review pending |
| Registration/completion check | Official evidence, execution details, consideration acknowledgement and handover evidence separately recorded | Registration evidence checked; handover pending/completed |

A phone OTP, Aadhaar result, property-tax receipt, society membership, listing approval, or Index II reference alone must never set a universal "clear title", "guaranteed owner", "legally safe" or "fraud-free" badge. Public badges link to the precise check performed and show its date. Identity documents remain private. An attorney holder is described as an authorized representative of the named owner, not silently displayed as the owner.

Registration and ownership review are separate workstreams. The Transfer of Property Act distinguishes a contract for sale from the transfer of ownership; a contract for sale does not itself create an interest in the property. The registration legislation also specifies instruments requiring registration. Therefore an accepted offer, token receipt, electronic signature, or "paid" status must not mark a sale completed. See sources S-D01 and S-D02.

#### 2. Checklist generation and ownership of work

Create a versioned ChecklistTemplate by jurisdiction, transaction type, property class and ownership circumstances. Instantiate an immutable snapshot when a listing enters Verification;

V1.0 source page 28 / 96

create the deal-specific checklist when an offer becomes OfferAgreed. Reuse previously accepted evidence by reference when its version, subject, permitted purpose and review freshness remain valid. Do not duplicate raw identity files across deals.

The intake questionnaire collects transaction type; locality and authority jurisdiction; residential/commercial use; single/joint/company ownership; acquisition route; mortgage; existing occupants; inheritance; representative/POA; owner residence for FEMA and tax review; MHADA/SRA/other allotment or leasehold status; redevelopment; material disputes; and known missing documents. An "I do not know" answer creates a reviewer task rather than an invented default. An owner must be able to save a draft without uploading every eventual closing document.

Each requirement stores document type, relevant person/property/deal, purpose, applicability reason, required stage, uploader, reviewer role, evidence alternatives, acceptance criteria, due date, confidentiality, retention policy, version and blocker code. Defaults are marked OperationalRequired, LegallyApplicable, ConditionalPendingDecision, Optional or NotApplicable. Optional evidence cannot make a mandatory gate pass. Only an assigned legal reviewer can decide legal applicability; the business verifier decides ordinary operational applicability.

An assisted upload by staff records both the staff member and the person who supplied the file, the authorization reference and subsequent owner confirmation. Staff cannot create an authorization in the owner's name. Relationship managers can request and explain documents; they cannot approve their own uploads or issue a legal opinion. Authorized advocates, CA/tax specialists and finance reviewers have separate scopes. An external professional can receive a time-limited case assignment without receiving a broker listing account or access to the whole customer database.

#### 3. Stage gates

These names align with the technical transaction model. Additional statuses such as OnHold, Cancelled and Disputed preserve the current stage and blocking reason.

| Gate | Required state and evidence | Result when incomplete |
| --- | --- | --- |
| G0: Draft to Verification | Intake answers, uploader authority, purpose notice and initial owner identity submission | Draft remains editable; request the missing item |
| G1: Verification to Published | Identity check; current owner/representative evidence; company service mandate; required co-owner authorizations; material disclosures; listing content approved; restricted-tenure eligibility cleared where flagged | Listing is not public; display item- level blockers and assigned reviewer |
| G2: OfferAgreed to DueDiligence | Buyer identity; all relevant parties linked; immutable accepted offer; fee/service terms | Offer acknowledgement can exist, but agreement preparation and |

V1.0 source page 29 / 96

| Gate | Required state and evidence | Result when incomplete |
| --- | --- | --- |
|  | accepted; privacy and document-sharing permissions; checklist branches resolved | financial requests requiring clearance remain blocked |
| G3: DueDiligence to AgreementReady | Advocate review and query closure; applicable chain/title, building, society, authority, mortgage, succession/POA/entity and tax/finance prerequisites; all parties approve the current commercial version | Show unresolved queries, owner of each action and next review date |
| G4: AgreementReady to RegistrationPending | Approved current legal draft; required execution formalities; parties/witness arrangements; stamp/registration assessment; payment schedule; applicable lender/authority permissions | A tentative appointment may be held; "ready for registration" remains unavailable |
| G5: RegistrationPending to HandoverPending | Official registration completion evidence reviewed; executed version matched to approved deal; applicable payment, tax and lender evidence reconciled to the scheduled milestone | A submission acknowledgement alone shows "Submitted, awaiting registration confirmation" |
| G6: HandoverPending to Closed and archive eligibility | Contractual completion payments acknowledged; keys/inventory/meters/possession records accepted; original-document custody recorded; unresolved issues assigned; closing checklist signed | Transaction stays pending or disputed; the company fee invoice can have its own separate payment status |

The exact stage at which a mortgage is released or a lender disburses can depend on the approved completion sequence. The advocate and lender must record that sequence rather than demand logically impossible evidence before its triggering event. A conditional legal conclusion can permit only the explicitly named next step; it cannot satisfy a later unresolved condition. Authority approval, unresolved identity/ownership conflict, mandatory registration and legal execution requirements are hard blockers for the relevant stage.

An admin may correct data, request reassignment or record a documented applicability decision. There is no "skip all checks" button. A non-legal operational exception requires the accountable manager, a reason, supporting evidence, expiry and a second approver; it appears in the audit and closing report. A "Not applicable" decision is not a waiver: it must explain why that requirement does not apply to this deal.

#### 4. Required-document catalogue

The companion document_checklists.csv is the importable 50-item catalogue. It defines individual stages, owners, reviewers, visibility and checks. The following groups make it easy to discuss with operations.

V1.0 source page 30 / 96

| Document IDs | Group | Default use |
| --- | --- | --- |
| DOC-001 to DOC-004 | Owner identity, tax details, service mandate and co-owner authorization | Identity and authority before publishing; tax details when needed for the transaction |
| DOC-005 to DOC-016 | Acquisition record, registration reference, title chain, society, dues, building/land and authority evidence | Basic acquisition evidence before publishing; detailed records before AgreementReady according to property type |
| DOC-017 to DOC-027 | Mortgage, POA, inheritance, company and non-resident branches | Triggered by intake answers and advocate/CA findings |
| DOC-028 to DOC-035 | Buyer identity, financing, existing occupancy, disclosures, accepted offer, legal review and query closure | Counterparty and transaction readiness |
| DOC-036 to DOC-040 | Sale draft, executed instrument, registration, tax and consideration evidence | Agreement, registration and completion milestones |
| DOC-041 to DOC-047 | Rental terms, occupant details, draft/registered agreement, fees, tenant information and society move-in | Rental transaction and move-in readiness |
| DOC-048 to DOC-050 | Handover, company fee evidence and original-document register | Completion and future retrieval |

Identity evidence accepts approved lawful alternatives appropriate to the transaction and service provider. Do not make uploading unmasked Aadhaar the only path. Where an approved Aadhaar verification method is used, collect consent and retain the minimum permissible verification result. UIDAI describes masked Aadhaar as hiding the first eight digits; that is an available privacy measure, not authority for unrestricted collection. No biometric collection or raw Aadhaar authentication is implemented directly by the platform. See S-D06.

Old records with inconsistent spellings, flat numbers, areas or surnames create a MaterialMismatch query. The reviewer distinguishes an explainable name change from an unexplained ownership change and requests supporting evidence. OCR extraction is a suggestion for review; it does not overwrite the declared owner or mark a document accepted. A scan of an original and an official certified copy must have different evidence-source labels.

#### 5. Sale/resale workflow

1. Intake and mandate. Owner or authorized staff creates the property, lists every owner and

declares mortgage, occupants, tenure restrictions and disputes. The owner approves the publication and services mandate. Co-owners receive their own controlled authorization

V1.0 source page 31 / 96

requests. Default company policy requires every necessary owner's authorization before public marketing.

2. Listing verification. A verifier matches identity, claimed ownership, address and acquisition

evidence. A field visit records factual property observations. It does not certify title. A restricted tenure or unresolved authority question routes to the legal queue before publication. The owner sees exactly what is missing and can request help obtaining a copy.

3. Offer and document room. The selected buyer completes required identity checks and

approves the current offer version. Seller sharing consent opens only the relevant document pack to named recipients. A competing buyer has a separate access grant; access to one property never unlocks another.

4. Legal and financial review. The advocate requests the property-specific chain, society,

building and land records; records searches actually performed; asks queries; and issues a scoped conclusion. Mortgage, inheritance, representation and authority branches attach additional requirements. The CA/tax specialist records the applicable rule version and payment-related deadlines. A lender's sanction and valuation remain lender decisions.

5. Agreement preparation. Counsel-approved templates are populated from the accepted offer

snapshot. Parties review price, inclusions, payment timing, possession, conditions, charges and responsibilities. Commercial changes create an amendment and invalidate affected legal or finance approvals. The platform must never produce an apparent final legal instrument from unapproved AI text.

6. Execution and registration coordination. Staff coordinates the applicable official process,

parties, witnesses, appointment, stamp/fee payment and original papers. The app stores evidence and progress. It does not claim an unapproved government registration API or replace required government procedures with an app signature.

7. Payment and handover. Property consideration goes through the parties' agreed bank/lender

route. A buyer's proof and a seller/lender's acknowledgement are recorded separately; a screenshot alone is not bank settlement confirmation. Staff records originals handed to the buyer/lender, possession, keys, meters, inventory and pending post-closing tasks. Both parties acknowledge the handover record; a disagreement opens a dispute rather than silently closes the deal.

The default owner-paid company service fee becomes due only after reviewed registered conveyance evidence for a sale, or after the applicable rental agreement execution and registration evidence has been reviewed. Offer acceptance alone does not trigger that fee. Physical handover, financial settlement of the company invoice and archive eligibility remain separate statuses. The platform's own brokerage/service invoice is distinct from property consideration, stamp duty, registration charges, society charges, tax withholding and professional fees. Every line has payee, who pays, estimated/confirmed state, due milestone and supporting evidence. There is no default custody of buyer deposits in the platform's own account.

V1.0 source page 32 / 96

#### 6. Rental / leave-and-licence workflow

The Maharashtra Rent Control Act's section 55 requires agreements within its applicable scope to be in writing and registered, with registration responsibility on the landlord. The product must evaluate scope and exemptions rather than assume that an 11-month label removes registration. Official IGR guidance describes a government e-registration route for leave-and-licence agreements; current eligibility and process must be checked when the case is prepared. See S- D03 and S-D04.

Start with the same landlord authority and listing checks. After tenant selection, collect only the identity, occupancy, references and financial information needed for the agreed purpose; there is no blanket upload of full bank statements to every landlord. Store all adult parties and authorized occupants as appropriate, without inventing agreement parties from household counts.

The rental term sheet includes rent, refundable deposit, term, start/end dates, increment, permitted use, maintenance responsibility, utilities, inventory, notice, lock-in if agreed, deposit return process and service fees. Counsel-approved drafting then runs through party review, applicable stamp/registration assessment, official submission/execution and registered-copy verification. The tenant and owner see separate states for deposit acknowledged, agreement registered, society move-in processed and possession handed over. A renewal creates a new version or transaction and re-evaluates formalities; changing dates on the old PDF is prohibited.

Mumbai Police's published tenant-information page expressly states that a police NOC is not required to rent a flat/house and offers ways to submit tenant information. The product label must therefore be Tenant information submission, not Police NOC or Police clearance. Jurisdiction and current local orders determine the applicable information task; a past time- limited order must not be treated as permanently current. The app links to the authorized process and records a submission acknowledgement where required; it does not bypass owner OTP or captcha. See S-D05.

Move-in evidence covers inventory condition, photos agreed by the parties, key count, meter readings, outstanding defects and deposit receipt. A future move-out checklist reuses the baseline inventory, captures proposed deductions with evidence, both parties' responses and refund acknowledgement. The service cannot unilaterally declare a tenant liable or debit money without the applicable authorization.

#### 7. Conditional routes and exception handling

| Circumstance | Required additional workflow |
| --- | --- |
| Joint ownership | Link all relevant owners, shares where established and required authorizations; verify who must execute. One person's app OTP cannot approve another's sale. A deceased or unavailable owner triggers legal routing. |
| Power of attorney | Identify principal and attorney separately; obtain the relevant instrument and authenticity/execution evidence; advocate checks scope, current |

V1.0 source page 33 / 96

| Circumstance | Required additional workflow |
| --- | --- |
|  | validity, property coverage, revocation concerns and required formalities. Recheck authority at execution. |
| Inherited property | Obtain death and succession-related evidence; advocate decides the applicable will/probate/letters of administration/heirship/release or other route. A society nomination or a generic heirship upload is not automatically complete title proof. Minor beneficiaries require a specialist decision. |
| Mortgaged property | Obtain lender statement and custody information; document payoff, consent, discharge and release sequence with lender involvement. Listing may disclose an existing mortgage; completion cannot conceal an unresolved charge. |
| Company or other entity owner | Verify entity identity and signatory authority; review constitutional/board or other authorization appropriate to that entity. The individual's phone/KYC is insufficient to establish corporate authority. |
| NRI/OCI or other overseas party | Separate nationality, FEMA residence, tax residence and representative authority fields. Qualified advisors confirm eligibility, banking/payment and tax route. Apply current rules; nationality alone does not select withholding. RBI guidance distinguishes permitted property classes, modes and circumstances. See S-D09. |
| MHADA allotment / tenancy rights | Collect allotment/tenure and current authority records; determine the actual interest being transferred and present permissions/eligibility. MHADA publishes a distinct transfer-of-tenancy-rights checklist; do not treat it as an ordinary freehold flat transfer or reuse its historic fees without checking. See S-D07. |
| SRA / rehabilitation unit | Require current scheme/allotment details and a legal eligibility/permission decision before publication. Authority service catalogues show distinct SRA and housing transfer services. Do not hard- code one lock-in period for all units. See S-D08. |
| Leasehold / authority land | Collect lease or grant terms and required lessor/authority consents, charges and residual term. Display tenure accurately. Relevant permission conditions become gate requirements. |
| Redevelopment / proposed replacement flat | Record the existing right, agreement and project stage. Obtain applicable redevelopment, entitlement, consent and authority evidence; distinguish existing possession from promised replacement. Route to specialist review; never label an unbuilt entitlement ready-to-move. |
| Missing original / conflicting claims / suspected alteration | Freeze affected gates, request alternative official evidence and independent review; preserve versions and reasons. Do not tell staff to solve a missing original by uploading an indemnity automatically. |

V1.0 source page 34 / 96

These routes are handled in the full product with specialist queues, document requests and conditional gates. Availability of specialist services and authority permissions is a real operational prerequisite; a configured UI cannot manufacture clearance.

#### 8. File lifecycle, review and sharing

The upload lifecycle is Missing -> Uploading -> ScanPending -> ReviewPending. A failed scan produces Quarantined; unreadable or incomplete evidence produces NeedsCorrection; a review can produce Accepted or Rejected. A corrected submission creates a new immutable version. Historical accepted versions remain readable to authorized reviewers but cannot silently satisfy an affected gate after the owner replaces or disputes their contents. The requirement shows RecheckRequired until a reviewer accepts the current candidate or explicitly establishes which version remains authoritative.

Document content expiry and review freshness are different fields. A sale deed does not receive an invented annual expiry, while a time-limited approval does. Re-review can be triggered by changed owner, property identity, deal terms, new adverse information, expiration or a configured freshness interval. Proposed operational defaults are a 90-day listing-evidence recheck and a 30-day pre-completion refresh for time-sensitive dues/loan statements, subject to reviewer adjustment and actual issuer validity. These defaults are not legal expiry periods.

Accept PDF, JPEG and PNG up to 20 MB per file by default; support resumable mobile uploads and multiple pages. Server-side checks validate declared and actual type, size and malware results. Encrypted/password-protected files get clear guidance and cannot be considered scanned or reviewed until safely processed under approved controls. Do not send document passwords in ordinary chat or keep them in logs. Uploaded documents are private object-store assets, never public website media.

For each review, save reviewer identity, role, time, scope, checklist version, exact document versions, checks performed, discrepancies, outcome, reason and next action. Original-seen, official-source checked and scan-only are distinct evidence grades. Automated OCR may flag a name/area/date mismatch; a human resolves it. Decision edits create a new review event, not an overwritten history.

Sharing is a recipient-, purpose-, version- and time-specific grant. Default buyer viewing is a redacted property pack after owner consent and counterparty verification. Sensitive IDs, PAN, bank account details, signatures and third-party personal data are excluded unless a specific legitimate requirement and approved scope justify access. Legal professionals and lenders receive their own grants. Watermark permitted views with recipient, deal and time. Disable anonymous/public links and bulk exports by sales staff.

The authenticated document viewer checks permission on each request. Backend delivery uses very short-lived storage URLs only after authorization; default maximum 60 seconds. Revocation immediately blocks new access and invalidates the application session/grant; an already-issued storage URL may remain usable until its short expiry. Watermarks and view-only

V1.0 source page 35 / 96

controls cannot prevent screenshots or recall copies already downloaded. Explain that limitation in the sharing screen. Do not promise technical prevention of all copying.

Lost deals, reassignment, revoked consent and account suspension automatically remove grants no longer justified. Closing generates a recipient-specific completion pack; it never includes the other party's unnecessary identity or internal fraud notes. Logs record who requested, viewed, downloaded, changed or exported evidence without copying its content into analytics.

#### 9. Privacy, retention, incident and dispute operations

Every document class has a purpose, permitted roles and an effective-dated retention rule with legal basis reviewed by the business's privacy/legal owner. The production release requires approved values rather than an invented universal number of years. Security audit and transaction records may need different retention from abandoned drafts or raw identity evidence. Development and demos use synthetic data only.

The scheduler finds expired retention items, checks legal hold, deletes active objects and derivatives, removes search/OCR text, records deletion evidence and manages backup expiry according to the approved policy. A request to erase personal data is tracked with scope, response due date and decision; where retention is required, the response explains the reason and remaining retention. Restoring a backup must replay deletion tombstones and access revocations before serving users.

A dispute places the relevant evidence on a scoped legal hold and removes unnecessary counterparty access. Legal hold is a documented authorized decision, not a reason to retain all customer documents forever. Suspected leakage triggers access revocation, incident triage, evidence preservation and the organization's legally reviewed notification process. Support can see a safe reason/status and the responsible reviewer without access to every original document.

An owner or buyer can contest a rejection, provide corrected evidence and ask for a second reviewer. Appeals retain the original decision, have a separate task and cannot be decided by the same person who issued the challenged decision where a second reviewer is available. A complaint about ownership immediately escalates to the trust/legal queue and can pause publication pending investigation.

#### 10. Tasks, communications and service levels

Proposed internal operating hours are 09:00-19:00 Asia/Kolkata, seven days per week, excluding configured holidays. The following are operating targets, not promises that government, lender or lawyer actions finish within the same period.

| Event | Target and next action |
| --- | --- |
| Clean upload ready for basic review | Assign in 15 minutes; initial review within two business days |
| Malware check delayed or | Keep inaccessible; technical alert after 15 minutes; offer retry without |

V1.0 source page 36 / 96

| Event | Target and next action |
| --- | --- |
| unavailable | duplicate requirement |
| Correction requested | Notify uploader immediately with specific pages/fields and safe explanation; one reminder after two business days |
| Legal pack complete | Assign advocate within one business day; display advisor-agreed estimate for review |
| Mandatory item due soon | Reminder two business days before due date and on due date; escalate one business day overdue |
| Serious ownership or privacy complaint | Immediately pause affected access/workflow; trust lead triage target within four working hours |
| Appeal | Acknowledge within one business day; target second review within three business days unless external evidence is awaited |

Notifications contain a task description and authenticated deep link, not identity numbers or document attachments. WhatsApp/email reminders require the relevant communication permissions and templates. The in-app task remains authoritative if an external channel fails. Deduplicate reminders by requirement version and event; record delivery attempts and route repeatedly failing communications to the relationship manager.

#### 11. UI requirements and operational forms

The Documents tab starts with the next required action, not a folder tree: "2 items needed before your property can go live" or "Agreement preparation is waiting for the lender's consent". Each card shows purpose, who supplies it, who reviews it, due date, stage blocked, status, last update and privacy. Use explicit text and icons alongside colour. Separate Needed now, In review, Completed and Needed later. Count accepted current applicable requirements, not merely uploaded files.

Example for a jointly owned mortgaged sale: owner identity is accepted; acquisition deed is accepted; second owner's authorization is missing; lender statement is requested for later legal review. The first two do not allow publication while required authorization is missing. The user opens the authorization card, sends a named co-owner invitation, sees acceptance, submits for verification and receives a clearly scoped listing-evidence badge. After an offer is agreed, the legal pack expands with lender discharge planning and buyer financing documents. A correction to the deed creates a recheck banner and invalidates dependent clearance.

Buyer view shows which property documents are available, what has been reviewed and which questions are open; it never exposes the owner's raw ID in the public listing. Reviewer view provides side-by-side declared/extracted values, secure page preview, evidence source, versions, structured checklist and Accept/Request correction/Reject actions with required reasons. On

V1.0 source page 37 / 96

mobile, upload provides camera/file options, page order, rotation preview, progress, retry and save-and-return. File transformations must preserve the submitted original and identify the display derivative.

The product includes these editable operational record templates. They are not pre-approved sale deeds, POAs or legal agreements.

| Template | Required fields |
| --- | --- |
| Document request | Case ID, person, document type, purpose, acceptable alternatives, deadline, upload link, reviewer, confidentiality and blocked milestone |
| Owner disclosure | Named owners, acquisition route, mortgage/occupancy/tenure/dispute declarations, known defects, missing records, declaration version and owner acknowledgement |
| Review record | Requirement and document versions, checks performed, source verification, findings, outcome, conditions, reviewer and date |
| Legal query | Query ID, description, relevant evidence/page, owner, requested resolution, severity, blocking stage, due date and closure decision |
| Authority/registration tracker | Authority, process, applicant/authorized submitter, reference, submission date, fees/payee, appointments, current status, issued result and verifier |
| Payment evidence | Payer/payee, purpose, due milestone, amount/currency, reference/date, proof, recipient acknowledgement, mismatch resolution; separate company fees |
| Handover record | Parties, property, date, possession condition, keys/access devices, inventory, meter readings, photos, originals transferred, unresolved items, signatures/acknowledgements |
| Original-document custody | Document, original/certified copy/scan, previous holder, recipient, purpose, transferred date, return obligation, acknowledgement and reconciliation |

#### 12. Testable requirements and acceptance scenarios

| Requirement | Acceptance test |
| --- | --- |
| DWF-001: Generate versioned conditional checklists | DWA-001: Joint-owner + mortgage answers create co-owner and lender requirements; single-owner cash purchase omits lender items with a recorded applicability decision. |
| DWF-002: Separate identity, ownership and legal checks | DWA-002: Passing identity leaves ownership and legal status unchanged; public card cannot display title clearance from identity alone. |

V1.0 source page 38 / 96

| Requirement | Acceptance test |
| --- | --- |
| DWF-003: Enforce owner authority before publication | DWA-003: Staff-uploaded mandate without owner confirmation fails G1; an authorized owner confirmation passes that item only. |
| DWF-004: Protect upload processing | DWA-004: A malicious or unscanned file cannot be viewed, shared, indexed or accepted; scanner outage does not fail open. |
| DWF-005: Preserve document versions | DWA-005: Replacement creates version 2 and marks affected gate for recheck; version 1 and its historical review remain auditable. |
| DWF-006: Prevent self-approval | DWA-006: The uploading verifier cannot approve the same evidence; API rejects the action even if the browser control is changed. |
| DWF-007: Enforce stage- specific gates server-side | DWA-007: Direct request to AgreementReady with an open critical title query returns the blocking requirement and leaves state unchanged. |
| DWF-008: Control sharing precisely | DWA-008: Buyer A's grant cannot read Buyer B's case or an ungranted document version; an expired grant fails even through a saved link. |
| DWF-009: Revoke and minimize access | DWA-009: Closing a lost lead removes its grants; new fetches fail immediately and any previously issued URL expires within its configured maximum. |
| DWF-010: Recheck expiry and changes | DWA-010: Expired authority consent or a changed owner makes the affected gate stale and alerts the assigned reviewer. |
| DWF-011: Treat rental registration as its own process | DWA-011: A signed but unregistered applicable licence remains RegistrationPending; a verified registered copy advances only after other required gate items pass. |
| DWF-012: Use correct tenant- information language | DWA-012: Mumbai rental flow requests applicable tenant-information acknowledgement and never labels the task a mandatory police NOC. |
| DWF-013: Use effective-dated tax evidence | DWA-013: Rules select by transaction/payment date, payer/payee category and residence; changing a rule does not rewrite the historical calculation. |
| DWF-014: Verify government evidence | DWA-014: A submission receipt is distinguishable from completed registration; inconsistent property or parties trigger a query. |
| DWF-015: Reconcile payments | DWA-015: Buyer upload alone shows Proof submitted; confirmed receipt requires authorized recipient/lender acknowledgement or approved verification. |
| DWF-016: Respect retention and legal hold | DWA-016: Eligible expired files and derivatives are deleted; scoped held evidence is retained with reason; restored backups replay deletion/access tombstones. |

V1.0 source page 39 / 96

| Requirement | Acceptance test |
| --- | --- |
| DWF-017: Provide corrections and appeals | DWA-017: User can correct a rejected file without losing history; appeal routes to a separate reviewer and preserves original outcome. |
| DWF-018: Maintain consent and audit | DWA-018: Every viewing/export and sharing change logs actor, purpose, object/version and time without raw document content in logs. |
| DWF-019: Produce appropriate completion packs | DWA-019: Owner, buyer and lender exports include only their granted evidence; internal risk notes and unnecessary identity documents are excluded. |
| DWF-020: Protect assisted operations | DWA-020: RM reassignment revokes old case access; an external advocate can see assigned documents but cannot list properties or export other cases. |

#### 13. Source register and interpretation boundaries

Sources were checked on 29 December 2026. Their role is to support the short regulatory observations above; workflow design, service targets and catalogue rules are proposed product decisions. Official pages can change. Legal/tax owners must approve the effective production policy and recheck authoritative sources when circumstances change.

• S-D01: India Code, Transfer of Property Act 1882, section 54. Open source . Supports the

distinction between a contract for sale and ownership transfer. Some India Code URLs redirect during direct opening; the official indexed extract was available.

• S-D02: India Code, Registration Act 1908, section 17. Open source . Supports compulsory

registration categories. Deal-specific applicability and Maharashtra procedure require legal review; the URL may redirect to the India Code home page.

• S-D03: Maharashtra Law and Judiciary Department, Maharashtra Rent Control Act 1999,

official text as on 7 March 2025, sections 2, 3 and 55. Open source . Official PDF: Open source . Supports scope/exemptions and written/registered agreement obligations.

• S-D04: Maharashtra Registration and Stamps Department, SARATHI English guidance, e-

registration chapter. Open source . Supports the existence of a government leave-and-licence e-registration route. This is older guidance; do not copy its software/browser/device instructions as a current integration contract.

• S-D05: Mumbai Police, Tenant Information. Open source . Supports the distinction between

information submission and a police NOC, and the page's stated territorial scope. Current time-bound orders require separate verification.

• S-D06: UIDAI, Aadhaar Online Services. Open source . Supports the definition of masked

Aadhaar. It does not by itself approve the platform as an Aadhaar authentication entity or justify retaining unmasked identity documents.

Source link: https://www.uidai.gov.in/en/aadhaar-online-services

Source link: https://mumbaipolice.gov.in/TenantForm?ps_id=2

Source link: https://grievanceigr.maharashtra.gov.in/pdf/SARATHI_Eng.pdf

Source link: https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/09/202509291118283885.pdf

Source link: https://lj.maharashtra.gov.in/en/document/the-maharashtra-rent-control-act-1999-text-as-on-7th-march-2025-2/

Source link: https://www.indiacode.nic.in/bitstream/123456789/13236/1/the_registration_act%2C_1908.pdf

Source link: https://www.indiacode.nic.in/bitstream/123456789/14037/1/transfer_of_property_act8_(1).pdf

V1.0 source page 40 / 96

• S-D07: MHADA, Transfer of Tenements and linked document checklist. Open source and

Open source . Supports a distinct authority/tenancy-transfer document process. The linked checklist includes historic amounts; no fees or universal eligibility rule are adopted from it.

• S-D08: Maharashtra Aaple Sarkar, notified public services catalogue. Open source . Shows

separate MHADA and SRA transfer, permissions and related services. A catalogue does not establish eligibility for an individual property.

• S-D09: Reserve Bank of India, Purchase of Immovable Property FAQs, updated 6 April

2023, Part II. Open source . Supports routing non-resident eligibility, banking and repatriation questions to a specialist; the FAQ itself refers transactions to applicable rules and directions.

• S-D10: Income Tax Department, Form 141 FAQs. Open source . The current page describes

the Income-tax Act 2025, consolidated Form 141 and Schedule E from 1 October 2026 for specified non-resident property transactions. It also distinguishes eligible payer categories and indicates that rates depend on the transaction. Therefore legacy form names and tax rates must not be hard-coded. The application stores the applicable tax-rule version, advisor decision, filing reference and evidence without pretending to perform authorized tax filing automatically.

Source link: https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/form-141-faqs

Source link: https://rbi.org.in/SCRIPTs/FAQView.aspx?Id=117

Source link: https://aaplesarkar.mahaonline.gov.in/en/CommonForm/CitizenServices_RTS

Source link: https://www.mhada.gov.in/sites/default/files/documents-req.-for-tot.pdf

Source link: https://www.mhada.gov.in/en/e-mitra/transfer-of-tenements-(tot)

V1.0 source page 41 / 96

### D. Detailed catalogue of 50 document types

This catalogue is a configurable operational baseline. Required means required for the stated gate when its applicability condition is met; it does not assert that every document is a universal statutory requirement. Legal and specialist reviewers approve conditional applicability and acceptable alternatives. Every row is available separately in document_checklists.csv for import.

#### DOC-001. Owner identity evidence / verification result

Transaction and condition: Sale; Rental. Operational required for every owner or authorized claimant.

Required stage and gate: Verification before Published; G1.

Responsibility: Upload - Each owner / lawful provider. Review - Identity verifier distinct from uploader.

Validation: Person match; lawful method; minimum retained data; no Aadhaar-only path. Recheck - Actual issuer expiry plus relevant identity change.

Buyer visibility: Never public; identity status only.

#### DOC-002. Owner PAN or applicable tax identifier

Transaction and condition: Sale; Rental. When required by advisor-approved transaction or tax process; not compulsory for browsing.

Required stage and gate: DueDiligence before tax or execution milestone; G3 or specified tax milestone.

Responsibility: Upload - Owner. Review - Tax specialist / authorized verifier.

Validation: Name and identifier matched; avoid repeated raw copies. Recheck - On correction or tax identity change.

Buyer visibility: Restricted to tax/legal purpose; masked otherwise.

#### DOC-003. Company service mandate and publication authorization

Transaction and condition: Sale; Rental. Operational required for company-managed listing.

Required stage and gate: Verification before Published; G1.

Responsibility: Upload - Owner; company records acceptance. Review - Operations verifier distinct from creator.

Validation: Property; owners; services; fee trigger; term; publication permission; version acceptance. Recheck - Mandate expiry or material change.

Buyer visibility: Service scope and fee terms to party; signature restricted.

V1.0 source page 42 / 96

#### DOC-004. Co-owner authorizations and execution-party assessment

Transaction and condition: Sale; Rental. Joint ownership or other required rights holders.

Required stage and gate: Verification; recheck before execution; G1; G4.

Responsibility: Upload - Each required co-owner / authorized representative. Review - Verifier; advocate for authority and execution.

Validation: All necessary persons linked; individual approvals; shares if established. Recheck - Owner change; revocation; accepted terms change.

Buyer visibility: Relevant parties only; identity data masked.

#### DOC-005. Current registered acquisition / entitlement instrument

Transaction and condition: Sale; Rental. Operational ownership evidence required; alternative route decided by advocate.

Required stage and gate: Verification before Published; G1; G3.

Responsibility: Upload - Owner. Review - Ownership verifier; advocate for legal review.

Validation: Property and claimant match; source and original/certified/scan grade. Recheck - No invented expiry; new claim or changed property triggers review.

Buyer visibility: Redacted property pack after G2 consent.

#### DOC-006. Index II / official registration reference or record

Transaction and condition: Sale; Rental. Where applicable to acquisition record; not standalone title guarantee.

Required stage and gate: Verification or DueDiligence as assigned; G3.

Responsibility: Upload - Owner / authorized source. Review - Ownership verifier / advocate.

Validation: Reference matches instrument; parties; property; registration details. Recheck - Recheck discrepancy or newer instrument.

Buyer visibility: Redacted property-related record after G2.

#### DOC-007. Previous title-chain instruments

Transaction and condition: Sale; Rental. Advocate determines chain and period appropriate to case.

Required stage and gate: DueDiligence before AgreementReady; G3.

Responsibility: Upload - Owner / authorized copy service. Review - Advocate.

Validation: Continuity and gaps reviewed; originals/copies identified. Recheck - New evidence or claim; review freshness.

V1.0 source page 43 / 96

Buyer visibility: Authorized property pack; personal data redacted.

#### DOC-008. Society share certificate / membership records

Transaction and condition: Sale; Rental. Where cooperative society or comparable body exists.

Required stage and gate: DueDiligence; G3.

Responsibility: Upload - Owner / society through authorized request. Review - Advocate / verifier.

Validation: Property/person match; status; not sole ownership proof. Recheck - Membership change; fresh confirmation as required.

Buyer visibility: Redacted relevant pages after G2.

#### DOC-009. Society maintenance dues / clearance statement

Transaction and condition: Sale; Rental. Where society charges or transfer requirements apply.

Required stage and gate: DueDiligence; refreshed for completion; G3; G5.

Responsibility: Upload - Owner / society. Review - Operations verifier; legal reviewer if disputed.

Validation: Period; outstanding sums; disputes; payer responsibility. Recheck - Proposed refresh 30 days; issuer validity controls.

Buyer visibility: Amounts relevant to counterparty; account data minimized.

#### DOC-010. Municipal property tax record and recent payment evidence

Transaction and condition: Sale; Rental. Property-specific legal or completion checklist.

Required stage and gate: DueDiligence; G3; G5.

Responsibility: Upload - Owner / authorized source. Review - Verifier / advocate.

Validation: Property identifier; billed period; arrears; name is not title proof. Recheck - Latest available cycle; refresh before completion if due.

Buyer visibility: Redacted property pack.

#### DOC-011. Utility bills and outstanding balances

Transaction and condition: Sale; Rental. For address/dues and handover allocation as relevant.

Required stage and gate: DueDiligence; HandoverPending; G5; G6.

Responsibility: Upload - Owner / occupant with authority. Review - Operations reviewer.

Validation: Meter/property match; latest bill; allocation agreed. Recheck - Latest cycle; read meters at handover.

V1.0 source page 44 / 96

Buyer visibility: Relevant balance and meter details; unrelated data hidden.

#### DOC-012. Occupancy / completion approvals and status

Transaction and condition: Sale; Rental. As applicable to building and lawful use; missing evidence needs legal finding.

Required stage and gate: DueDiligence; earlier if restriction known; G3.

Responsibility: Upload - Owner / society / competent source. Review - Advocate; qualified technical reviewer if needed.

Validation: Issuing authority; building coverage; conditions and exceptions. Recheck - New approval; changed use; adverse notice.

Buyer visibility: Property-related approval after consent.

#### DOC-013. Approved plans / lawful-use evidence

Transaction and condition: Sale; Rental. Building/unit/use review requires it.

Required stage and gate: DueDiligence; G3.

Responsibility: Upload - Owner / society / authority source. Review - Advocate / technical professional.

Validation: Area/use/unit correspondence; deviations recorded. Recheck - Material alteration or use change.

Buyer visibility: Relevant property extract after consent.

#### DOC-014. Property card / land record / tenure evidence

Transaction and condition: Sale; Rental. Applicable urban/other land record selected by advocate; 7/12 not automatic for every flat.

Required stage and gate: DueDiligence; G3.

Responsibility: Upload - Owner / authorized official source. Review - Advocate.

Validation: Survey/CTS identifier; tenure; rights/entries; consistency. Recheck - Current official extract when review requires.

Buyer visibility: Relevant extract with unnecessary personal data redacted.

#### DOC-015. Conveyance / deemed conveyance / land lease or grant

Transaction and condition: Sale; Rental. As relevant to society land ownership or leasehold interest.

Required stage and gate: DueDiligence; G3.

Responsibility: Upload - Owner / society / lessor. Review - Advocate.

V1.0 source page 45 / 96

Validation: Interest being sold; lease term; conditions; society rights. Recheck - Amendment; expiry; new authority condition.

Buyer visibility: Scoped property pack after G2.

#### DOC-016. Authority transfer / sale / letting permission and eligibility evidence

Transaction and condition: Sale; Rental. MHADA; SRA; leasehold; other authority-restricted cases.

Required stage and gate: Before Published if eligibility unresolved; execution gate as required; G1; G3; G4.

Responsibility: Upload - Owner / authorized applicant. Review - Advocate; independent evidence verifier.

Validation: Applicable scheme and current rule; actual permission; conditions; validity. Recheck - Authority validity; rule change; party change.

Buyer visibility: Outcome and relevant conditions; sensitive eligibility data restricted.

#### DOC-017. Current mortgage / outstanding loan statement

Transaction and condition: Sale; Rental. Mortgage or lender charge disclosed or discovered.

Required stage and gate: DueDiligence; G3; agreed completion sequence.

Responsibility: Upload - Owner / lender via authorized route. Review - Finance reviewer / advocate.

Validation: Lender; account reference; outstanding amount; original custody. Recheck - Proposed refresh 30 days or lender validity.

Buyer visibility: Relevant payoff figures to permitted parties; bank data restricted.

#### DOC-018. Lender consent and approved payoff/discharge sequence

Transaction and condition: Sale; Rental. Existing mortgage or lender restriction affects transaction.

Required stage and gate: DueDiligence before AgreementReady; G3; G4.

Responsibility: Upload - Owner / lender. Review - Advocate; finance reviewer.

Validation: Who pays whom; conditions; discharge timing; original release. Recheck - Lender expiry; amount/party or sequence change.

Buyer visibility: Assigned parties/lender only.

V1.0 source page 46 / 96

#### DOC-019. Loan closure / release evidence and original-document acknowledgement

Transaction and condition: Sale. Mortgage discharge required by approved completion plan.

Required stage and gate: RegistrationPending or HandoverPending per sequence; G5 or G6 per approved sequence.

Responsibility: Upload - Lender / owner. Review - Advocate; finance reviewer.

Validation: Payoff matched; actual release and custody documented; distinguish promise from result. Recheck - At completion; reopen if discrepancy.

Buyer visibility: Relevant parties and lender only.

#### DOC-020. Power of attorney and required execution/authentication evidence

Transaction and condition: Sale; Rental. Representative claims authority.

Required stage and gate: Verification before Published; recheck at execution; G1; G4.

Responsibility: Upload - Principal / attorney. Review - Advocate.

Validation: Principal; attorney; property; authorized acts; formalities; validity/revocation concerns. Recheck - At execution; expiry; revocation; changed circumstances.

Buyer visibility: Scope relevant to buyer; identifiers and signatures restricted.

#### DOC-021. Representative identity and principal linkage

Transaction and condition: Sale; Rental. POA; company or other representation.

Required stage and gate: Verification; G1; G4.

Responsibility: Upload - Representative / provider. Review - Identity verifier; advocate for authority.

Validation: Identity matched separately from ownership and delegated powers. Recheck - Identity/authority change.

Buyer visibility: Identity status only; restricted evidence.

#### DOC-022. Death certificate

Transaction and condition: Sale; Rental. Deceased owner or succession route.

Required stage and gate: Verification specialist routing / DueDiligence; G1; G3.

Responsibility: Upload - Claimant / authorized source. Review - Advocate / verifier.

Validation: Person and official record consistency. Recheck - No arbitrary expiry; corrected record creates version.

V1.0 source page 47 / 96

Buyer visibility: Relevant legal recipients only.

#### DOC-023. Succession / will / probate / administration / release evidence as applicable

Transaction and condition: Sale; Rental. Inheritance or deceased rights holder; exact instrument selected by advocate.

Required stage and gate: Specialist review before publishing unresolved claim; DueDiligence; G1; G3; G4.

Responsibility: Upload - Heirs / representative / competent source. Review - Advocate.

Validation: Applicable succession route; all required rights holders; orders/conditions; minor issues. Recheck - New claim; order; revocation or amendment.

Buyer visibility: Named legal recipients; sensitive family data restricted.

#### DOC-024. Entity registration and governing identity evidence

Transaction and condition: Sale; Rental. Company; LLP; trust; partnership or other entity party.

Required stage and gate: Verification / DueDiligence; G1; G3.

Responsibility: Upload - Authorized signatory. Review - Verifier; advocate.

Validation: Legal entity identity; current existence; required governing documents. Recheck - Entity/status change; fresh search when required.

Buyer visibility: Relevant company facts; private records restricted.

#### DOC-025. Board / partner / trustee resolution or signatory authorization

Transaction and condition: Sale; Rental. Entity owns or acquires property.

Required stage and gate: Verification for marketing authority; execution for transaction authority; G1; G4.

Responsibility: Upload - Authorized entity representative. Review - Advocate; verifier distinct from uploader.

Validation: Scope; entity; property; authorized act; signer powers; validity. Recheck - Resolution amendment; signatory change; expiry.

Buyer visibility: Relevant authority extract to deal parties.

#### DOC-026. Residency / nationality / tax-status evidence

Transaction and condition: Sale; Rental. Overseas or tax/FEMA status affects transaction.

Required stage and gate: DueDiligence; G3; specified tax milestone.

V1.0 source page 48 / 96

Responsibility: Upload - Relevant owner / buyer. Review - Tax specialist; advocate / authorized bank for scope.

Validation: Separate FEMA residence; tax residence; citizenship; relevant dates. Recheck - Transaction date and material residence change.

Buyer visibility: Restricted specialist access.

#### DOC-027. FEMA / banking / tax specialist decision and required approvals

Transaction and condition: Sale; Rental. NRI/OCI/foreign or cross-border branch applies.

Required stage and gate: DueDiligence before execution/payment requiring clearance; G3; G4; payment milestone.

Responsibility: Upload - Assigned advisor / authorized bank; party provides evidence. Review - Advocate; CA; authorized bank within role.

Validation: Eligibility; permitted payment route; required approvals; current rules; conditions. Recheck - Rule; party; payment-route or transaction change.

Buyer visibility: Scoped decision and conditions to relevant parties.

#### DOC-028. Buyer / tenant identity verification evidence

Transaction and condition: Sale; Rental. Selected counterparty entering restricted disclosure or transaction.

Required stage and gate: OfferAgreed before DueDiligence / disclosure; G2.

Responsibility: Upload - Buyer / tenant / provider. Review - Identity verifier distinct from uploader.

Validation: Correct person; lawful alternatives; minimum data. Recheck - Actual expiry; material identity change.

Buyer visibility: Identity status to owner; raw evidence restricted.

#### DOC-029. Buyer / tenant tax identifier where needed

Transaction and condition: Sale; Rental. Tax; finance or registration process requires it.

Required stage and gate: DueDiligence / relevant statutory process; G3 or required tax milestone.

Responsibility: Upload - Buyer / tenant. Review - Tax specialist / authorized verifier.

Validation: Match party; applicable requirements; correct tax identity. Recheck - On change or correction.

Buyer visibility: Restricted finance/legal use.

V1.0 source page 49 / 96

#### DOC-030. Buyer finance / loan sanction and conditions

Transaction and condition: Sale. Financed acquisition or documented financing condition.

Required stage and gate: DueDiligence; before agreed completion deadline; G3; G5 per deal condition.

Responsibility: Upload - Buyer / lender. Review - Finance coordinator; lender decides approval.

Validation: Lender reference; validity; conditions; disbursement schedule. Recheck - Sanction expiry; price/borrower/property change.

Buyer visibility: Status/conditions relevant to seller; detailed finances restricted.

#### DOC-031. Existing tenancy / occupancy / vacation arrangement

Transaction and condition: Sale; Rental. Property occupied; possession or letting rights affected.

Required stage and gate: Verification disclosure; DueDiligence; G1 disclosure; G3; G5.

Responsibility: Upload - Owner / occupant through authorized route. Review - Advocate; operations reviewer.

Validation: Who occupies; legal basis; expiry; surrender/vacation evidence when required. Recheck - Occupancy or terms change; before possession.

Buyer visibility: Relevant terms and possession commitment; occupant IDs restricted.

#### DOC-032. Material property and ownership disclosures

Transaction and condition: Sale; Rental. Operational required for every listing.

Required stage and gate: Verification before Published; reconfirm before agreement; G1; G3.

Responsibility: Upload - Owner. Review - Verifier; advocate for material legal issues.

Validation: Mortgage; defects; tenure; disputes; occupancy; known missing evidence; owner acknowledgement. Recheck - Any material change; before accepted final terms.

Buyer visibility: Relevant disclosures to buyer/tenant.

#### DOC-033. Accepted offer / commercial terms snapshot

Transaction and condition: Sale; Rental. Operational required before deal due diligence.

Required stage and gate: OfferAgreed; G2; G3.

Responsibility: Upload - Buyer and owner individually accept. Review - Relationship manager confirms version consistency.

Validation: Price/rent; conditions; dates; fee disclosures; no implied conveyance. Recheck - Every amendment creates new version and reapproval.

V1.0 source page 50 / 96

Buyer visibility: All relevant deal parties.

#### DOC-034. Advocate due-diligence memo and scoped conclusion

Transaction and condition: Sale; Rental. Operational legal gate for managed transaction; depth adapted to case.

Required stage and gate: DueDiligence before AgreementReady; G3.

Responsibility: Upload - Assigned advocate. Review - Authorized legal lead or assigned advocate within policy.

Validation: Evidence versions; searches performed; assumptions; queries; conditions; decision. Recheck - Material change; adverse information; evidence update.

Buyer visibility: Client-authorized summary/full report as scope permits.

#### DOC-035. Legal query resolutions / supporting evidence

Transaction and condition: Sale; Rental. Any open legal question or condition.

Required stage and gate: DueDiligence and subsequent conditional milestone; G3; later gate if conditional.

Responsibility: Upload - Assigned party / authority / advisor. Review - Advocate who closes query; second reviewer for appeal.

Validation: Specific query resolved; evidence linked; condition and stage identified. Recheck - New evidence or change reopens affected query.

Buyer visibility: Relevant issue summary and permitted evidence.

#### DOC-036. Approved sale agreement / conveyance draft

Transaction and condition: Sale. Every sale; legal instrument selected by counsel.

Required stage and gate: AgreementReady before execution; G4.

Responsibility: Upload - Assigned advocate; parties approve. Review - Advocate and each required party.

Validation: Current offer version; correct parties/property; payment/possession terms; conditions. Recheck - Any material amendment requires renewed approvals.

Buyer visibility: Deal parties and authorized lender/legal recipients.

#### DOC-037. Executed sale / conveyance instrument and applicable stamp evidence

Transaction and condition: Sale. Required execution route determined by counsel.

Required stage and gate: RegistrationPending; G5.

V1.0 source page 51 / 96

Responsibility: Upload - Parties / authorized official process. Review - Advocate / registration coordinator.

Validation: Execution matches approved draft; applicable stamping/formalities; no AI-only final document. Recheck - Executed amendment/correction recorded separately.

Buyer visibility: Relevant parties; sensitive execution details protected.

#### DOC-038. Completed registration evidence / registered copy and official reference

Transaction and condition: Sale. Where required for sale transaction.

Required stage and gate: RegistrationPending before HandoverPending; G5; sale servicefee trigger.

Responsibility: Upload - Owner / buyer / authorized official source. Review - Independent registration evidence reviewer.

Validation: Completion not mere submission; party/property/instrument match; official reference. Recheck - Corrected registration or adverse discrepancy.

Buyer visibility: Deal parties; appropriate closing pack.

#### DOC-039. Applicable tax assessment; withholding filing; payment and certificate evidence

Transaction and condition: Sale; Rental. Advisor decides applicable tax/withholding and dates.

Required stage and gate: Before relevant payment; filing/closure milestone per approved schedule; Relevant payment gate; G6 for items then due.

Responsibility: Upload - Liable payer / CA with authority. Review - Tax specialist; finance reviewer.

Validation: Effective-dated law/form; residence/category; amount; filing/reference; exceptions. Recheck - Rule/date/party/amount change; correction workflow.

Buyer visibility: Relevant taxpayer and legally needed recipient only.

#### DOC-040. Property consideration / deposit / rent evidence and recipient acknowledgement

Transaction and condition: Sale; Rental. Every contractual payment tracked by company.

Required stage and gate: According to approved payment schedule; G5; G6 according to contract.

Responsibility: Upload - Payer uploads proof; recipient/lender acknowledges. Review - Finance reviewer; dispute escalation.

V1.0 source page 52 / 96

Validation: Amount; purpose; milestone; payer/payee; proof distinct from confirmed receipt. Recheck - Payment reversal; discrepancy; revised schedule.

Buyer visibility: Own transaction entries; bank details minimized.

#### DOC-041. Rental terms and deposit arrangement

Transaction and condition: Rental. Every managed rental.

Required stage and gate: OfferAgreed; G2; G3.

Responsibility: Upload - Owner and tenant. Review - Relationship manager; legal reviewer.

Validation: Rent; deposit; dates; increments; notice; maintenance; refund arrangement; fees. Recheck - Material amendment needs both approvals.

Buyer visibility: Both parties.

#### DOC-042. Occupant / required reference details and purpose consent

Transaction and condition: Rental. Only where justified by agreement; local process or agreed verification.

Required stage and gate: DueDiligence before move-in process; G3 or applicable move-in task.

Responsibility: Upload - Tenant / relevant person. Review - Authorized operations reviewer.

Validation: Correct occupant vs agreement-party roles; purpose; minimal third-party data. Recheck - Occupants or relevant details change.

Buyer visibility: Landlord receives only necessary approved subset.

#### DOC-043. Approved leave-and-licence / rental agreement draft

Transaction and condition: Rental. Every rental; appropriate instrument and scope decided by counsel.

Required stage and gate: AgreementReady; G4.

Responsibility: Upload - Assigned advocate; parties approve. Review - Legal reviewer and required parties.

Validation: Current agreed terms; premises/use; responsibilities; process applicability. Recheck - Any material amendment requires review.

Buyer visibility: Agreement parties only.

#### DOC-044. Executed and registered rental agreement / official completion evidence

Transaction and condition: Rental. Registration where legally applicable; alternate lawful route explicitly decided.

V1.0 source page 53 / 96

Required stage and gate: RegistrationPending before HandoverPending; G5; rental servicefee trigger.

Responsibility: Upload - Owner / tenant / authorized registration process. Review - Registration reviewer; legal scope as needed.

Validation: Actual registered result where required; execution matched; conditions satisfied. Recheck - Renewal/amendment creates new applicable process.

Buyer visibility: Agreement parties; necessary approved authorities.

#### DOC-045. Rental stamp / registration fee assessment and receipts

Transaction and condition: Rental. Applicable agreement process.

Required stage and gate: AgreementReady to RegistrationPending; G4; G5 as process requires.

Responsibility: Upload - Liable party / authorized process. Review - Finance reviewer / registration coordinator.

Validation: Assessment basis; payee; receipt/reference; linked agreement. Recheck - Terms/date change may require reassessment.

Buyer visibility: Parties who pay and authorized reviewers.

#### DOC-046. Tenant information submission acknowledgement

Transaction and condition: Rental. Applicable jurisdiction/current rule; never labelled police NOC.

Required stage and gate: Before/at move-in according to applicable rule; Applicable G5 or move-in milestone.

Responsibility: Upload - Owner / authorized submitter with party data consent. Review - Operations reviewer.

Validation: Jurisdiction; actual submission; reference; current order applicability. Recheck - New tenancy; changed occupant; jurisdiction rule.

Buyer visibility: Owner/tenant relevant receipt; personal data restricted.

#### DOC-047. Society / building move-in and access process evidence

Transaction and condition: Sale; Rental. Where applicable and lawful; distinguish society procedure from legal title proof.

Required stage and gate: HandoverPending; G5; G6 as applicable.

Responsibility: Upload - Owner / buyer / tenant / society. Review - Operations reviewer; advocate if disputed.

Validation: Required lawful forms/fees; access arrangements; restrictions escalated. Recheck - Move-in date or party change.

V1.0 source page 54 / 96

Buyer visibility: Relevant party-specific forms.

#### DOC-048. Possession / handover inventory; keys; meter readings and acknowledgements

Transaction and condition: Sale; Rental. Operational required for managed completion.

Required stage and gate: HandoverPending before Closed; G6.

Responsibility: Upload - Owner and buyer/tenant; staff records observations. Review - Both parties acknowledge; operations reviews.

Validation: Property/date; agreed condition; inventory; original evidence; unresolved items. Recheck - Amendment or dispute creates version; rental move-out reuses baseline.

Buyer visibility: Each party's completion pack.

#### DOC-049. Company service invoice; receipt / credit note and reconciliation

Transaction and condition: Sale; Rental. Every charged company service; separate from property money.

Required stage and gate: Due at defined registration milestone; finance closure tracked separately; Financial closure and G6 archive policy; not premature ownership transfer.

Responsibility: Upload - Company finance / gateway. Review - Finance approver distinct from preparer where required.

Validation: Versioned accepted plan; tax policy; fee milestone; payment/refund references. Recheck - Adjustment via credit note; never delete settled history.

Buyer visibility: Billed party and authorized finance; no public exposure.

#### DOC-050. Original-document custody register and closing pack acknowledgements

Transaction and condition: Sale; Rental. Originals handled or closing pack delivered.

Required stage and gate: HandoverPending / Closed; G6.

Responsibility: Upload - Person handing over and receiving; staff logs. Review - Operations lead; recipient acknowledges.

Validation: Original/certified/scan distinction; holder; transfer; return obligation; signed receipt. Recheck - Transfer/return/replacement; retention policy.

Buyer visibility: Each recipient receives only authorized pack.

V1.0 source page 55 / 96

### E. UI/UX design and 62-screen inventory

Version 1.0. Prepared 29 December 2026. JioGhar is a working product name, subject to brand approval and clearance.

#### 1. Product experience and design intent

The interface serves an owner-authorized property marketplace and the company's managed transaction service. Owners retain control of listing authority, material listing changes, indicative offer decisions and document-sharing permissions. The company's employees coordinate the work. External brokers do not have a listing or lead-distribution workspace.

The proposed message is “Owner listings. One accountable team.” A buyer must understand the home, the status of the evidence, the service fee and the next action without interpreting internal CRM terminology. An owner must know what is required, why it is required and who will review it. A staff member must see the assigned task and the conditions that prevent a deal from advancing.

OwnersLane is a functional reference for direct-owner discovery and managed assistance. This design uses original visual composition, information architecture, components and microcopy. “Better” is an experience objective to validate with users, not an established comparison of conversion, speed or usability.

##### Proposed improvements to validate

• Separate identity checks, listing-authority review, advocate review and registration evidence.

Explain each badge when selected.

• Display a named next action, responsible person, due time and blocking reason on every

active transaction.

• Present fees with payer, service scope, tax treatment, due milestone and cancellation/refund

terms before commitment.

• Show a checklist generated for the particular ownership and transaction situation, rather than

asking every owner for every document.

• Keep the same transaction history available across customer and staff workspaces, with

appropriate visibility restrictions.

• Make core flows usable on a phone, including replacing an unreadable document and

approving a visit.

#### 2. Deliverables and coverage

OwnerBridge_UI_Prototype.html is an offline, self-contained interactive design demonstration. It uses fictional people, property details, prices, dates and concept building illustrations. It has no live identity verification, payment, messaging, registry, file-upload or production authentication connection. Its workspace switcher exists for design review only.

V1.0 source page 56 / 96

The prototype covers discovery, filters, shortlists, property detail, visit requests, buyer workspace, offers, owner overview, a condensed listing wizard, document requests/replacements, staff review, consent, a transaction pipeline, tasks, sample reports and representative loading/error/access states. It intentionally represents a subset of production screen variants. The inventory below defines the remaining implementation scope; prototype coverage does not remove a requirement from the BRD.

Use the BRD and technical contract as the source of truth for data, legal profiles, authorization, service pricing and stage gates. Where a prototype interaction is shortened, implement the complete server-validated workflow. In particular, a demo approval must not become permission to bypass evidence review, staff capacity, financial reconciliation or legal execution requirements.

#### 3. Information architecture

The public and customer application shares one account and allows a customer to be both owner and buyer or tenant. Changing customer context does not grant staff privileges. Staff access is a separate authenticated application area with assigned permissions and object scope.

| Workspace | Primary navigation | Persistent context |
| --- | --- | --- |
| Public / buyer / tenant | Discover, Saved homes, My workspace, Visits | Transaction type, locality, active deal, notifications |
| Owner / authorized representative | Overview, My properties, Documents, Offers and visits | Property, ownership capacity, mandate, open tasks |
| Relationship manager / coordinator | Pipeline, Leads, Visits, Team queue | Assignment, locality, due tasks and blocked stages |
| Verification / legal | Assigned reviews, Checklists, Decisions | Evidence version, permitted purpose and role |
| Field staff | Today, Assigned visits, Tasks | Approved meeting details, visit status, connectivity |
| Finance / support / administrator | Role-specific work queues | Case or invoice context; no unrestricted document visibility |

Desktop customer navigation sits in the top bar. Mobile uses four primary destinations and contextual overflow. Staff desktop uses a persistent navigation rail and work area; field mobile uses an agenda. A global property/deal selector appears only when multiple records exist. Breadcrumbs identify the object rather than displaying internal database keys as the main label.

V1.0 source page 57 / 96

##### Production screen inventory

“Demo” means a screen or condensed interaction exists in the HTML. “Build” means specified production work without a complete interactive representation. All entries remain in implementation scope unless the master BRD explicitly assigns a later release.

| ID | Screen | Main responsibility | Coverage |
| --- | --- | --- | --- |
| UX-001 | Discovery landing | Choose buy/rent and begin a locality search | Demo |
| UX-002 | Search results | Filter, sort, inspect availability and shortlist | Demo |
| UX-003 | Map results | Approximate locality pins, synchronized accessible list | Build |
| UX-004 | Property detail | Facts, media, evidence status, fees and next actions | Demo |
| UX-005 | Gallery / floor plan | View owner-authorized media with captions and provenance | Condensed demo |
| UX-006 | Saved homes | Maintain and revisit a shortlist | Demo |
| UX-007 | Property comparison | Compare up to three homes using consistent attributes | Build |
| UX-008 | Sign in / OTP | Verify contact, recover safely, show resend limits | Build |
| UX-009 | Profile / preferences | Contact details, language, accessibility and channel choices | Build |
| UX-010 | Buyer requirements | Budget, location, readiness, financing and move timing | Build |
| UX-011 | Visit request | Select eligible date/time, attendees and accommodation needs | Demo |
| UX-012 | My visits | Requested, confirmed, rescheduled, completed and cancelled visits | Demo |
| UX-013 | Visit detail / feedback | Meeting access, coordinator, cancellation and feedback | Condensed demo |
| UX-014 | Offer composer | Amount, conditions, validity and acknowledgement | Demo |
| UX-015 | Offer thread | Versioned counteroffers and explicit decisions | Condensed demo |
| UX-016 | Buyer deal workspace | Milestones, tasks, messages, evidence and next decision | Demo |
| UX-017 | Buyer document room | Reviewed, permitted copies and access explanations | Demo |

V1.0 source page 58 / 96

| ID | Screen | Main responsibility | Coverage |
| --- | --- | --- | --- |
| UX-018 | Service quote / agreement | Payer, scope, milestones, tax and cancellation acceptance | Condensed demo |
| UX-019 | Service payment / receipt | Gateway handoff, status recovery, invoice and refunds | Build |
| UX-020 | Registration / handover | Appointments, required evidence, checklist and acknowledgements | Condensed demo |
| UX-021 | Owner overview | Portfolio status, pending requests and next actions | Demo |
| UX-022 | Owner properties | Drafts, active/paused/expired listings and availability | Demo |
| UX-023 | Listing wizard | Facts, media, ownership capacity, documents and authorization | Condensed demo |
| UX-024 | Owner identity / authority | Separate verification steps and conditional evidence | Build |
| UX-025 | Listing preview / changes | Approve publication and material revisions | Condensed demo |
| UX-026 | Owner visit decisions | Accept, propose another slot or decline with context | Condensed demo |
| UX-027 | Owner offer decisions | Review proposed terms, counter or record a decision | Condensed demo |
| UX-028 | Owner document checklist | Requirement reason, due date, version and reviewer | Demo |
| UX-029 | Upload / replacement | Capture permitted evidence, progress, scan and resubmission | Simulated demo |
| UX-030 | Sharing consent | Named recipient, purpose, copies, expiry and revocation | Demo |
| UX-031 | Mandate / service engagement | Owner approvals, scope, expiry and termination | Build |
| UX-032 | Staff lead inbox | Deduplicate, qualify, assign and capture contact consent | Build |
| UX-033 | Deal pipeline | Stage, blockers, owner, aging and linked actions | Demo |
| UX-034 | Staff deal detail | Parties, requirements, evidence, tasks and activity audit | Condensed demo |

V1.0 source page 59 / 96

| ID | Screen | Main responsibility | Coverage |
| --- | --- | --- | --- |
| UX-035 | Listing moderation | Evidence, content, duplicates, publication and reasoned rejection | Build |
| UX-036 | Verification queue | Purpose-scoped document review and correction request | Demo |
| UX-037 | Review decision / history | Compare versions and record a specific outcome | Demo |
| UX-038 | Advocate workspace | Legal findings, conditions, professional decision and re-review | Build |
| UX-039 | Team task queue | Due tasks, dependencies, assignment and escalation | Demo |
| UX-040 | Visit calendar / dispatch | Owner slot, staff capacity, travel buffer and conflicts | Build |
| UX-041 | Field day agenda | Assigned visits, secure meeting access and route handoff | Build |
| UX-042 | Field visit completion | Check-in evidence, outcome, notes and exceptions | Build |
| UX-043 | Finance dashboard | Service invoices, receipts, credits and reconciliation | Build |
| UX-044 | Refund / dispute case | Policy version, evidence, approvals and status | Build |
| UX-045 | Property-fund evidence | Record external transfer evidence and party acknowledgement | Build |
| UX-046 | Support case | Category, priority, communications, assignment and closure | Condensed demo |
| UX-047 | Trust / abuse review | Reports, restrictions, appeal and corrective action | Build |
| UX-048 | Notification centre | Delivery status, preferences, reminders and deep links | Build |
| UX-049 | Reports / metrics | Cohort, definitions, date range, drilldown and scoped export | Condensed demo |
| UX-050 | Staff / permissions | Role grants, locality/team scope and access revocation | Build |
| UX-051 | Configuration | Plans, fees, service areas, checklists, SLA and legal profiles | Build |
| UX-052 | Audit / consent records | Search authorized audit records without exposing | Build |

V1.0 source page 60 / 96

| ID | Screen | Main responsibility | Coverage |
| --- | --- | --- | --- |
|  |  | raw secrets |  |
| UX-053 | Privacy requests | Access, correction, deletion request, status and lawful holds | Build |
| UX-054 | Account / case restriction | Explain unavailable actions and available appeal/help | Condensed demo |
| UX-055 | Content and locality publishing | Preview and approve public help, policies, locality content and listing metadata | Build |
| UX-056 | Authorized data import | Source authorization, mapping, dry-run, duplicates and row-level results | Build |
| UX-057 | Rental renewal and exit | Notice, new terms, inventory comparison, dues and deposit disagreement | Build |
| UX-058 | Loan and tax coordination | Specialist-approved conditions, lender milestones and effective-dated tax evidence | Build |
| UX-059 | Specialist service order | Scope, optional fee acceptance, provider assignment and restricted evidence access | Build |
| UX-060 | Co-owner and representative approvals | Separate parties, mandate scope, invitations, expiry and approval history | Build |
| UX-061 | Keys and original- document custody | Issued/returned items, named recipient, purpose and unresolved custody tasks | Build |
| UX-062 | Integration health and retries | Pending provider work, failed delivery, reconciliation and controlled queue replay | Build |

#### 4. Visual design system

The proposed direction is calm, spacious and readable: warm backgrounds, dark text, deep green actions and restrained warm accents. Property photography becomes the primary production visual. Prototype illustrations must be replaced with owner-authorized property media; they cannot be passed off as a listing's photographs.

| Token | Proposed value | Use |
| --- | --- | --- |
| Canvas | #F7F7F2 | Application background |
| Surface | #FFFFFF | Cards, dialogs, forms |
| Primary ink | #142D35 | Headings and body emphasis |

V1.0 source page 61 / 96

| Token | Proposed value | Use |
| --- | --- | --- |
| Secondary text | #63777C | Supporting labels; contrast checked at final size |
| Primary action | #136B60 | Main action, selected state |
| Action hover | #0C5148 | Hover / pressed refinement |
| Success surface | #E8F3ED | Completed checks with explicit text |
| Warning surface / ink | #FFF6DE / #855D13 | Pending action and conditions |
| Error ink | #AD3636 | Validation and rejection explanations |
| Accent | #BD5738 | Limited emphasis; never sole status signal |
| Border | #DDE4DF | Card and input boundaries |
| Radius | 10 px controls, 16 px cards, 20 px dialogs | Consistent hierarchy |
| Spacing | 4, 8, 12, 16, 24, 32, 48 px | Shared spacing scale |
| Type | System sans-serif, with approved licensed alternative optional | Fast, familiar reading |
| Text scale | 14-16 px body; 20-28 px sections; 32-48 px hero | Responsive hierarchy |

Production informational labels should normally be at least 12 px. The prototype's smaller decorative metadata is not a licence to make important requirements or fees difficult to read. Currency uses Indian grouping and an explicit period for rent. Dates show an unambiguous month and year; appointments also show IST. Area always labels its basis, such as carpet area, and unit.

Use a 12-column desktop grid with a maximum content width around 1,320 px. At tablet widths, collapse sidebars below the primary content. At 390 px, use one main column, 16-20 px gutters and a sticky bottom action only where it does not obscure content. Tables become labeled rows or cards when a phone cannot display their meaning intact. Staff boards may scroll horizontally with a list alternative.

#### 5. Components, interactions and states

Create shared components for property cards, search filters, evidence badges, status pills, quote summaries, party summaries, next-action cards, milestone trackers, checklists, document

V1.0 source page 62 / 96

versions, decision forms, consent grants, task rows, data tables, dialogs, banners and notification toasts.

A badge has a label, check type, reviewed date and explanation. A task has an assignee, due time, status, requirement and destination. A document row has its requirement reason, version, state, reviewer and next permitted action. A milestone tracker must identify blocked steps; a percentage alone is insufficient.

| State | Required behavior |
| --- | --- |
| Loading | Preserve layout; label the region as busy; avoid misleading completed counts |
| Empty | Explain why the list is empty and offer one relevant next action |
| Invalid input | Keep entered values; show field-level correction and an error summary |
| Recoverable failure | Preserve the draft and offer retry with a meaningful status |
| Offline | Show which data is cached; queue permitted draft work; never pretend a payment or approval succeeded |
| Permission denied | Explain the access boundary without leaking the restricted file or party data |
| Pending external response | State which provider or party must respond; show last checked time |
| Stale or conflicting record | Refresh the current version and ask for a new decision; do not silently overwrite |
| Destructive change | Explain the affected object and consequence before revocation or cancellation |
| Success | Name the completed action and the remaining next step; avoid implying transaction completion |

Primary buttons use verbs such as “Request a visit”, “Submit for review” and “Record decision”. “Verified”, “Approved” and “Complete” must always have a defined object and purpose. The highest-value action appears once per section; secondary actions do not compete visually.

##### Form rules

| Form | Fields and validation |
| --- | --- |
| Contact verification | Normalize country code/number, mask where appropriate, rate-limit resend, show OTP expiry and recovery path |
| Requirements | Transaction type, locality, budget range, bedrooms, area basis, timing; reject reversed ranges |

V1.0 source page 63 / 96

| Form | Fields and validation |
| --- | --- |
| Property facts | Type, address, locality, carpet area/unit, asking price, floor/total floors, condition and occupancy; constrain dependent fields |
| Ownership | Sole/joint/POA/inherited/company; generate conditional parties and evidence; require explicit authority declaration |
| Visit request | Server-eligible slot, timezone, attendees, accommodation request; reject duplicates and stale availability |
| Offer | Positive amount, currency, validity, conditions and version; require acknowledgement of non-final terms |
| Document upload | Allowed MIME and extension, size limit, readable pages, purpose and party; server scan and validation remain authoritative |
| Review | Assigned purpose, decision and specific note; corrections identify what must change; reject stale versions |
| Consent | Recipient, transaction, purpose, eligible document versions, expiry and withdrawal; no preselected grant |
| Invoice / refund | Immutable quote reference and approved amounts; never calculate authoritative tax solely in the browser |
| Handover | Agreed checklist, keys/access devices, meter/utility readings where applicable, evidence and each required acknowledgement |

Required fields are labeled in text. Optional fields are marked optional. Save drafts after meaningful changes and visibly distinguish saved locally, saved to server, submitting and submitted. Display a review screen before publication, mandate acceptance, permissions or payments.

#### 6. Required-document journey and gates

The document centre is a transaction workspace, not a generic attachment folder. Each case receives a versioned checklist based on transaction type, ownership capacity, financing, occupancy and applicable property scheme. The applicable legal and operational profile determines whether an item is required, conditional, not applicable or approved as an alternative.

| Gate | Customer view | Staff action and blocking behavior |
| --- | --- | --- |
| G0 Intake | Explain identity, authority and initial property evidence | Establish the parties and case profile; unresolved capacity remains visible |

V1.0 source page 64 / 96

| Gate | Customer view | Staff action and blocking behavior |
| --- | --- | --- |
| G1 Publish | Preview listing, authorization and publication blockers | Require configured identity/authority evidence and approvals before listing goes live |
| G2 Restricted sharing | Show the exact buyer, purpose, redacted copy and expiry | Enforce eligibility, review status, redaction, consent and object access for each request |
| G3 Agreement readiness | Show outstanding evidence and advocate's conditions | Record professional findings; evidence acceptance cannot substitute for the legal outcome |
| G4 Registration ready | Explain remaining execution, charge and appointment tasks | Require applicable legal clearance, agreed instrument, parties and other case-specific prerequisites |
| G5 Handover readiness | Present registration evidence, settlement acknowledgements and possession checklist | Distinguish registration, service- fee milestone and handover; block completion if required evidence is absent |
| G6 Completion and archive eligibility | Provide the permitted closing pack and ongoing support route | Apply approved retention, access expiry, lawful holds and privacy- request handling |

##### Owner interaction

Selecting a required item opens an explanation containing who requested it, why it is needed, acceptable evidence, relevant property/party, deadline and help route. A correction request opens the specific rejected version and review reason. Replacing it creates a new version; earlier evidence and decisions remain visible to authorized reviewers.

An upload first shows progress, then “Security check”, then “Waiting for review”. Failed scanning quarantines the file and prevents document viewing. The owner receives a safe explanation and retry/help option. Review can produce accepted evidence, correction requested, rejected evidence or an explicit conditional decision supported by the configured policy. Document acceptance and case-level legal clearance remain separate.

##### Reviewer interaction

The queue sorts by due time, dependency and assignment. The reviewer opens the requirement, evidence version, previous decisions and relevant party/property context. A decision records scope, findings, reason, reviewer identity and timestamp. Only the legal role may record the

V1.0 source page 65 / 96

professional legal outcome. General operations can coordinate or escalate but cannot use an administrative action to silently convert an unresolved title issue into approval.

##### Buyer access

The buyer initially sees an understandable checklist status and approved summary, not raw personal evidence. A permitted share identifies the recipient and reviewed redacted version, has an expiry and is auditable. Revocation removes future access. Existing downloads cannot be promised to disappear from a recipient's device; production policy and microcopy must state that limitation where downloading is allowed.

Replacements or material changes reopen affected checks and invalidate dependent sharing grants or stage approvals according to the server rules. The customer sees exactly what changed and which next action is required. A checklist item can be marked not applicable only through an authorized, reasoned decision, not by deleting the row.

##### Example correction loop

1. Owner sees “Previous ownership chain: page 7 is unreadable”.

2. Owner submits a complete replacement; the old copy remains version 1.

3. Version 2 passes security checks and enters the assigned review queue.

4. Reviewer accepts version 2 for the requirement or gives another specific correction reason.

5. Co-owner consent and other open requirements still block the legal gate independently.

6. The advocate reviews the completed evidence set and records the professional outcome.

7. Only eligible reviewed copies proceed to purpose-specific owner consent and buyer access.

#### 7. Commercial and transaction clarity

The owner is the default service-fee payer. Any buyer-paid service requires its own disclosed and accepted quote. The UI does not assume that the same fee is payable by both parties. Plan examples in the prototype are illustrative and do not establish an approved tariff.

The sale service-fee milestone is tied to reviewed registered-conveyance evidence under the configured engagement, not merely an accepted offer. Rental milestones follow the approved execution/registration profile. Handover remains a separate workflow. A quote states price, applicable tax, inclusions, exclusions, due event, validity, refunds and cancellation terms before acceptance.

Platform service payments use the approved gateway. Property consideration, tokens, security deposits and external bank payments have a separate evidence and acknowledgement interface. Do not present a platform balance, escrow or “pay property price” control unless a separately approved provider and legal workflow have been implemented.

V1.0 source page 66 / 96

#### 8. Accessibility, privacy and content

The production acceptance target is WCAG 2.2 AA. Validate the final components rather than claiming the prototype is certified. All actions must be keyboard reachable, focus must be visible, dialogs must trap and restore focus, and validation must be announced and associated with the field. Use semantic headings, labels, buttons and tables; provide a list alternative to maps and boards. Target 44 by 44 px touch areas for core actions. Test contrast, zoom/reflow, reduced motion and screen-reader order.

Use plain English by default with a translation-ready string catalogue for Hindi and Marathi. Preserve meaning across translations, especially fees, consent, restrictions and legal-stage labels. Never embed business text in images. Media requires meaningful descriptions; decorative illustration is hidden from assistive technology where redundant.

Mask phone numbers and exact apartment details unless the role and workflow justify access. Avoid displaying personal document thumbnails in notifications, analytics, shared screenshots or broad staff queues. Consent withdrawal, account restriction and support escalation must remain accessible. Do not use dark patterns, preselected permissions, fake urgency, fabricated popularity or “guaranteed title” language.

#### 9. Handoff and acceptance

Implement design tokens and components before duplicating screens. Maintain a traceability row from each UX ID to the BRD requirement, route, API, permission and acceptance scenario. Supply desktop, tablet and phone layouts, realistic long names, extreme prices, translations, empty content and large document histories. Production assets need ownership/consent metadata and optimized variants.

The core usability review should ask an owner to list a property and correct a document, a buyer to compare homes and request a visit, and a coordinator to resolve a blocked transaction. Measure whether they can identify the next step, understand who pays the fee and distinguish evidence review from legal clearance. Use these sessions to decide whether the proposed experience achieves its improvement goals.

Acceptance requires: no dead primary controls; explicit loading/error/empty states; server- enforced authorization; no sensitive data in client logs; validation that survives refresh and conflict; phone usability without clipped actions; accessible keyboard/dialog behavior; consistent statuses across workspaces; and correct blocking of incomplete document gates. Verify that retries cannot duplicate visits, offers, reviews, consent grants or payments.

Prototype review sequence: search and save a home; request a visit; approve the slot in the Owner workspace; submit an offer and record an owner decision; replace missing evidence; review it in Operations; grant then revoke summary access; inspect the Buyer document room; and reset the fictional data. Each sequence illustrates the interaction design. Production readiness requires the complete implementation and release gates defined in the BRD.

Source link: https://www.w3.org/TR/WCAG22/

V1.0 source page 67 / 96

### F. Visual interface concepts

Discovery concept: clear search, property facts, evidence scope and an accountable service team.

[Original visual concept board, v1.0 source page 67; embedded in companion Word master.]

Original concept board with fictional data. This is not a browser screenshot or evidence of tested HTML layout.

V1.0 source page 68 / 96

Owner document concept: required evidence, correction reasons, current versions and controlled sharing.

[Original visual concept board, v1.0 source page 68; embedded in companion Word master.]

Original concept board with fictional data. This is not a browser screenshot or evidence of tested HTML layout.

V1.0 source page 69 / 96

Operations concept: assigned deal stages and a reasoned review decision, with legal authority kept separate.

[Original visual concept board, v1.0 source page 69; embedded in companion Word master.]

Original concept board with fictional data. This is not a browser screenshot or evidence of tested HTML layout.

V1.0 source page 70 / 96

Mobile concepts: discover a property, correct evidence and follow the next transaction step.

[Original visual concept board, v1.0 source page 70; embedded in companion Word master.]

Original concept board with fictional data. This is not a browser screenshot or evidence of tested HTML layout.

V1.0 source page 71 / 96

V3.0 precedence: use Part I for final name, Angular web, React Native mobile, joint MVP, native development and current agent execution; historical source wording below is retained for traceability.

### G. Architecture and technical implementation

Version 1.0. Prepared 29 December 2026. Working product name, subject to brand clearance.

This appendix defines the production implementation to be built. It is a specification and API contract, not a running backend. All targets, defaults, architectures and controls below are proposed JioGhar requirements unless explicitly attributed to an external source. The operating company is the sole service operator. External brokers cannot self-register, publish listings, buy leads or receive a hidden lead hand-off. Qualified advocates, lenders, photographers and registration professionals may receive narrowly scoped service assignments; they do not become listing brokers.

#### 1. Architecture and delivery boundary

Build a responsive React and TypeScript web application with installable PWA behaviour, an ASP.NET Core API and worker, and PostgreSQL with PostGIS. Buyer, tenant and owner experiences share the consumer application; staff and administration use a separately deployed web application with the same governed API. The PWA provides installation and a resilient shell; it does not promise every native-device capability or app-store publication. Native mobile packaging can reuse the API after a separate delivery decision. No core business module depends on that packaging.

Use .NET 10 LTS, keeping its supported patch current at implementation and thereafter. Microsoft's support table currently lists .NET 10 as an active LTS release through 14 November 2028. This makes it a suitable supported baseline for the user's .NET experience; pin the approved SDK in the repository and review updates monthly. T-S01

Use a modular monolith rather than independently deployed business microservices for the first complete release. Modules are Identity, Catalogue, Trust and Verification, CRM, Visits, Offers and Deals, Documents, Service Billing, Communications, Support, Reporting and Configuration. Each owns its application services and database tables. Other modules interact through explicit application interfaces or domain events rather than writing another module's tables. A transactional outbox records asynchronous effects alongside the originating database change.

Deploy the consumer and staff web applications through an Azure static hosting service and CDN; deploy API and worker containers through Azure Container Apps or an equivalent supported Azure managed container service. Use Azure Database for PostgreSQL, private Azure Blob Storage, Key Vault, a managed queue and Application Insights/OpenTelemetry. Infrastructure must be declared in Bicep or Terraform, and all environment differences must be configuration. Choose the actual India-region availability, service tier and recovery-region arrangement during provisioning and record them. Do not claim a cloud region or data-residency guarantee before checking every provider and subcontractor used.

PostgreSQL remains the source of truth. PostGIS supports locality and map-bound queries. Initially use indexed SQL/full-text search rather than introducing a second search database. If measured traffic later needs an external search engine, expose it behind a read projection; never

Source link: https://dotnet.microsoft.com/en-us/platform/support/policy

V1.0 source page 72 / 96

V3.0 precedence: use Part I for final name, Angular web, React Native mobile, joint MVP, native development and current agent execution; historical source wording below is retained for traceability.

let an eventually consistent search result override live listing availability. A cache may accelerate public search, but authorization, acceptance, financial records and checklist gates must read authoritative state.

Repository deliverables: /apps/consumer-web, /apps/staff-web, /src/Api, /src/Worker, /src/Modules, /tests, /infra, /docs and /contracts. The repository must contain migrations, sample environment keys without secrets, developer setup, seed data, integration-adapter instructions, the API contract, deployment and rollback procedures. Production must reject demo adapters, default passwords and seeded demo accounts at startup.

#### 2. Domain conventions and invariants

Use opaque UUID identifiers; expose a separate human-readable case reference such as OB- S-2027-000123. Store timestamps in UTC and render dates in Asia/Kolkata. Date-only legal facts use a date column. Money uses integer paise and currency INR; percentages use fixed- precision decimals, never floating-point calculations. Store property areas with explicit area kind and unit; distinguish carpet, built-up and saleable values instead of converting them into one misleading field. Search price ranges refer to asking sale price or monthly rent, never an undisclosed mixed amount.

Every mutable aggregate has version as a monotonically increasing integer, created_at, updated_at, created_by and updated_by. Updates and state commands carry the expected version through If-Match; stale versions produce 412. Clients must fetch current state and present changes before retrying. Do not silently replace a newer offer, owner price or document review. Published descriptions, plan pricing, mandates and agreed commercial terms have explicit immutable revisions.

Business rules are evaluated on the server. Hiding a button is not authorization. Each request is checked against authenticated identity, allowed operation, resource relationship, staff assignment, document sensitivity, current state and required consent. Microsoft's resource-based authorization guidance explains why role attributes alone are insufficient for resource-specific access; implement ASP.NET Core policies and handlers accordingly. T-S02

Never delete a finalized financial entry, accepted offer, mandate acceptance, review or audit event to correct it. Use compensating entries, cancellation events, amended versions or a documented retention purge. Public unpublishing and account deactivation do not erase records needed for an active deal, dispute or approved retention obligation.

#### 3. Logical data model

All foreign keys are enforced. JSON is permitted for versioned rules, provider payloads with restricted retention and form snapshots, but not as a substitute for relational amounts, participants, statuses or dates that drive business decisions.

Source link: https://learn.microsoft.com/en-us/aspnet/core/security/authorization/resource-based?view=aspnetcore-10.0

V1.0 source page 73 / 96

| Entity group | Required fields and relationships | Important constraints and indexes |
| --- | --- | --- |
| User, Contact, Session | User ID, account status, preferred language; normalized verified mobile/email; session issue/revoke dates and device label | Unique active verified contact under the identity policy; index normalized contact; session revocation checked on privileged actions |
| RoleGrant, StaffProfile, Assignment | Role, scope, effective dates, grantor; team/locality capability; listing/deal assignment and reassignment history | No external-broker role; effective assignment required; index user/scope/status; avoid a single global isAdmin bypass |
| ConsentRecord, PolicyVersion | Purpose, channel, recipient class, policy version, displayed text revision, granted/revoked time and evidence | Consent events append-only; marketing consent separate from service terms and document sharing |
| Party, PartyRelationship | Person/company type; user link; owners, co- owners, representative, buyer, tenant, beneficiary; ownership share when known | Ownership share may be unknown pending review; do not infer a sole owner from one contact |
| IdentityVerification | Subject, provider reference, method, result, verified time, expires/recheck time, reviewer | Store minimal returned attributes and masked references; do not store raw identity numbers in general CRM fields |
| Property, PropertyParty | Private normalized address, building/unit identifiers, approximate public geo, exact restricted geo, type, area; party role and evidence links | Duplicate candidate index on building/unit/address; one physical unit may have many historical listings; exact coordinates excluded from public DTO |
| Listing, ListingRevision | Property, sale/rent type, asking price/rent, deposit, maintenance, availability, approved description, media order, published revision | Unique active listing per property and transaction type unless explicitly reviewed; index status/locality/type/price and geo |
| Mandate, MandateAcceptance | Owner parties, service plan version, fee trigger, term, scope, termination conditions, accepted revision | All necessary owners/authorized representatives must accept; published listing must have an active mandate and approval |
| MediaAsset | Listing, owner permission, blob key, scan result, crop/alt text, public derivative, moderation result | Public photos separated from private documents; strip unnecessary image metadata; never publish upload container URLs |
| BuyerRequirement, | Budget, areas, property type, bedrooms, | Unique user/listing favorite; save |

V1.0 source page 74 / 96

| Entity group | Required fields and relationships | Important constraints and indexes |
| --- | --- | --- |
| SavedSearch, Favorite | financing preference, timeline; notification preference | filters as versioned schema; interest does not imply permission to disclose buyer identity |
| Lead, LeadActivity, ContactRelease | Buyer/tenant, listing, source, assigned team, qualification, consent; activity records; owner-approved contact release | Unique open lead per user/listing with merge history; access only assigned team or authorized owner; audit every release |
| Visit, VisitParticipant, SlotReservation | Listing, requested/confirmed slot UTC, duration, visitor, staff, owner consent, outcome, cancellation reason | Database-enforced no overlapping confirmed resource bookings; include travel buffer; idempotent appointment commands |
| Offer, OfferRevision, OfferDecision | Listing, buyer party, sale/rent amount, contingencies, financing, validity, attached terms and immutable revisions | Current revision must be valid when accepted; decision references exact revision; index listing/status/expiry |
| Deal, DealParty, DealAmendment | Accepted offer, transaction type, status, version, assigned RM, parties, commercial snapshot and amendments | At most one exclusive active deal per unit; a rejected attempt must not create a second reservation |
| ChecklistTemplate, ChecklistInstance, RequirementInstance | Template version, rule conditions; immutable per-case snapshot; document type, required stage, responsible party, due date and applicability decision | Existing case does not silently inherit new template changes; explicit migration records old/new requirements and reopens affected gates |
| Document, DocumentVersion | Requirement/party/property links; immutable object key, original name, MIME, size, checksum, upload actor/time, declared expiry, supersedes ID | Unique document/version number; immutable blob; replacement never overwrites accepted evidence; blob access private |
| DocumentReview, GateDecision | Exact evidence versions, review level, reviewer, outcome/reasons, reviewed time and freshness date; stage decision and invalidation event | Uploader cannot approve own verification; legal reviewer role for legal decisions; each gate tied to current commercial and checklist versions |
| AccessGrant, DocumentAccessEvent | Recipient, document version, purpose, start/expiry, download/view permission, redaction derivative, owner authorization | No public document links; every view/download audit; revoke immediately at authorization layer; expired grant returns denial |
| Task, TaskComment, SLAClock | Case, owner, due date, priority, reason, status; suspension reason and elapsed | Open tasks indexed owner/due/status; no hidden |

V1.0 source page 75 / 96

| Entity group | Required fields and relationships | Important constraints and indexes |
| --- | --- | --- |
|  | business minutes | pausing to make SLA metrics appear met |
| ServicePlan, Quote, ContractVersion | Transaction eligibility, fee structure, tax treatment, validity, milestone and refund policy | Versioned pricing; accepted quote unchanged by admin edits; fee cannot be inferred from competitor prices |
| Invoice, InvoiceLine, CreditNote | Legal issuer/buyer data, sequential number policy, supply/tax fields, paise amounts, immutable issued snapshot | Unique issued invoice number; total derived from server lines; amendments through approved correction/credit process |
| PaymentOrder, Payment, Refund | Invoice, provider order/payment/refund IDs, amount, status, attempts, verified time and reconciliation result | Unique provider IDs; no frontend success authority; refund total cannot exceed eligible captured amount less prior refunds |
| ExternalFundsRecord | Deal, kind token/deposit/sale consideration, payer/payee, amount, transaction date, evidence, acknowledgements/dispute | Clearly labelled external funds evidence; never booked as platform cash; platform cannot infer transfer success from an uploaded screenshot |
| SupportCase, Dispute, Complaint | Category, case links, severity, claimant, assignee, response deadline and outcome | Disputes may hold affected gates; no unrelated disclosure; reviewer independent of complaint subject |
| Notification, DeliveryAttempt | Event ID, recipient, channel, template version, consent basis, dedupe key and delivery status | Unique event/recipient/channel/template key; failed delivery is not user acknowledgement |
| OutboxEvent, InboxEvent, AuditEvent | Event version/type/aggregate ID; provider/event ID; actor/action/resource/before-after references | Unique inbox provider/event ID; outbox published separately from domain commit; redact sensitive payloads from audit metadata |
| TaxRuleVersion, TaxAssessment | Effective dates, jurisdiction, seller residence, payer category, advisor-approved rules/forms, assessed amount, review and evidence references | No hard-coded historic form codes or universal withholding rates; legal/finance approval required before use |
| ConfigurationVersion, RetentionJob, ExportJob | Config category, approvers, effective time; policy version/purge evidence; requester/scope/output expiry | Sensitive settings use maker/checker; export files private and time-limited; no unrestricted production dump |

V1.0 source page 76 / 96

Use compound indexes that match actual filters and account/assignment scopes. Verify query plans against launch-scale synthetic data. Maintain PostgreSQL range exclusion constraints or transactional resource locks for appointment collisions. Scope uniqueness to current, non- cancelled records rather than deleting historical rows to satisfy uniqueness.

#### 4. Role and object authorization matrix

Own means a verified party relationship, not only the account that uploaded a document. Assigned means an active recorded staff assignment. Grant means explicit current consent to the exact document version and purpose. Every role has only the operations below; exports, reassignments and financial approvals require separate permissions.

| Actor | Listings and contacts | Visits/offers/deals | Documents and gates | Fees and administration |
| --- | --- | --- | --- | --- |
| Visitor | Published sanitized catalogue; approximate locality | No creation until sign-in | Public badge descriptions only | Public approved plan descriptions |
| Buyer/tenant | Favorites, own requirements; contact after approved release | Own visits and offers; own deal status | Own uploads and explicitly shared redacted versions | Own quotes, invoices and receipts; no counterpart invoices |
| Owner/co-owner | Own listing drafts, price/availability, approval, relevant leads with allowed data | Approve own visits; exact offer accept/reject; own deal | Own documents; nominate representative; grant buyer access; cannot self-approve evidence | Own mandate/quote/invo ices; no system pricing changes |
| Field executive | Assigned property and visit contact within work window | Confirm own attendance, visit outcome and evidence | Upload assigned checklist evidence; cannot mark title or legal gate accepted | No refunds, fee override or unrestricted export |
| Relationship manager | Assigned listings/leads and approved contacts | Coordinate cases, proposals, tasks and negotiation; cannot accept on a party's behalf | Request/check completeness; upload with attribution; no independent legal approval | Present approved quote; request exception, never approve own exception |
| Verification officer | Assigned identity and ownership evidence cases | Read only context needed for review | Review permitted levels; request correction; | Cannot alter commercial fees or approve own |

V1.0 source page 77 / 96

| Actor | Listings and contacts | Visits/offers/deals | Documents and gates | Fees and administration |
| --- | --- | --- | --- | --- |
|  |  |  | publication gate if all rules pass | uploads |
| Advocate/legal reviewer | Assigned deal parties and applicable terms | Assess readiness and record conditions | Legal review, applicability rationale and legal gates; access bounded to assignment | No collection, system role grants or commercial override |
| Finance | Billing party details and invoice context | Read commercial fee-trigger evidence only | Financial supporting evidence only; no entire title vault by default | Issue approved invoice, reconcile, propose/approve refunds under separation rule |
| Support | Scoped case summary and user contact | Assist reschedule/complai nt within permitted policy | Metadata only unless explicitly granted necessary content access | Read payment status; request refund; cannot execute arbitrary refund |
| Operations manager | Team cases, workload, assignment | Approve operational exceptions with reason | Cannot waive a legal requirement or self-approve evidence | Approve operational fee exception with independent finance execution |
| Security/admin | Account/role configuration and audit metadata | No business decision by virtue of admin status | Emergency access requires named incident, second approval and expiry; never publicizes docs | Controlled system config; no unilateral ledger edits |

Staff login requires MFA. Privileged role grants, bulk export, account recovery affecting an active deal, refund approval and emergency document access require recent step-up authentication and an audit event. Staff offboarding revokes sessions, assignments and future access immediately. Access is rechecked when an already issued document-view request is used, not just when the button was drawn.

V1.0 source page 78 / 96

#### 5. State machines and consistency rules

| Aggregate | States | Transition rules and outcomes |
| --- | --- | --- |
| Listing | Draft, Verification, ChangesRequested, ReadyForOwnerApproval, Published, Paused, UnderOffer, Closed, Rejected, Archived | Publish only owner-approved current revision, active mandate, required pre-publication checks and no unresolved blocking risk. Changing owner/area/price/evidence can invalidate affected approval; paused listing removed from search immediately. |
| Lead | New, Assigned, ContactAttempted, Qualified, VisitPlanned, OfferRaised, Converted, Lost, Closed | Qualification stores reasons and intended timeline. Duplicate lead merges preserve source/activity; lost reason required; buyer may request reactivation. |
| Visit | Requested, AwaitingOwner, Confirmed, RescheduleProposed, Completed, Cancelled, NoShow | Both owner availability and staff resource slot required. Rescheduling keeps old confirmed slot until replacement accepted or explicit cancellation. Only attended visit can be completed; offline outcome sync cannot invent confirmation. |
| Offer | Draft, Submitted, Countered, Accepted, Rejected, Withdrawn, Expired, Superseded | Only exact current offer revision accepted by authorized necessary parties. Counter creates a new revision/proposal; previous terms remain visible. Expiry and current listing state rechecked atomically. |
| Deal | OfferAgreed, DueDiligence, AgreementReady, RegistrationPending, HandoverPending, Closed; plus OnHold and Cancelled | Each stage has applicable checklist gates. OnHold preserves prior stage and reason. Closed requires applicable registered/executed instrument evidence, external- funds acknowledgements, handover and a recorded fee disposition (paid, outstanding, disputed or waived under approved policy). An outstanding company invoice alone does not prevent recording lawful transaction completion. Any lawful alternative is documented by legal reviewer, |

V1.0 source page 79 / 96

| Aggregate | States | Transition rules and outcomes |
| --- | --- | --- |
|  |  | never arbitrary admin override. |
| Document version | Uploading, ScanPending, Quarantined, ReviewPending, NeedsCorrection, Accepted, Rejected, Superseded, Expired, Stale | Scanning precedes viewing/review. Review attaches to immutable bytes. Replacement causes affected gates to reopen; rejected versions remain historical under retention policy. Acceptance scope states what was checked. |
| Invoice | Draft, Issued, PartPaid, Paid, PartCredited, Credited, Cancelled, Overdue | Draft can change; issued snapshot cannot. Overdue is a derived collection state, not permission to auto-charge a user. Paid depends on verified payment allocation; credit is separate from refund movement. |
| Payment/refund | Created, Pending, Authorized, Captured, Failed, Cancelled; refund Requested, Approved, Submitted, Processing, Succeeded, Failed | Gateway-specific states map explicitly; do not regress Captured to Authorized from late event. Unknown timeout stays Pending/Processing pending provider lookup. |

The document workflow appendix provides transaction-specific checklist contents; these states govern their implementation. UI labels such as Live, Reserved, Completed and RecheckRequired map respectively to Published, UnderOffer, Closed and Stale; they are not additional database states. OperationalRequired and LegallyApplicable are requirement-basis metadata, while Required/Conditional/Optional and applicability are separate typed fields. Store legal applicability, business requirement basis and not-applicable rationale explicitly. PendingPartyAcceptance is an offer decision substate; the offer itself remains Submitted until final acceptance. ReviewPending does not mean verified. Accepted ownership evidence does not mean unqualified legal title clearance. The user-facing badge must disclose the check type, date, scope and remaining limitations.

##### Atomic offer acceptance

Within one transaction: authenticate and authorize the accepting party; load the listing/property lock and expected offer version; confirm that the offer has not expired; verify owner authority and all required co-owner approvals; verify the accepted commercial revision; confirm no conflicting active exclusive deal; record acceptance, create exactly one deal, freeze terms/checklist version, mark listing UnderOffer and insert outbox events. Database uniqueness is a final guard. A concurrent loser receives 409 PROPERTY_ALREADY_RESERVED with a safe current status, not another deal. If acceptance by several owners is sequential, use

V1.0 source page 80 / 96

PendingPartyAcceptance without reserving two competing offers; reserve the chosen proposal under an expiring controlled negotiation hold and require explicit final acceptance from all necessary parties before OfferAgreed.

When a deal is cancelled, release exclusivity only through a command that records cancellation conditions, refund handling and whether the owner has authorized relisting. Never re-publish solely because a background payment attempt failed. Amendments to parties, price, property boundaries, financing conditions or the instrument create a revision and invalidate relevant prior consents/reviews/gates. A reviewer sees exactly which facts changed.

#### 6. Required-document implementation

Create a checklist at listing intake from property/party/transaction facts. At offer agreement create the deal checklist from the then-approved rules; link reusable accepted evidence only when the party, property, purpose, version and review freshness remain valid. A change to the master template creates a new version. Existing cases receive an explicit review task; legally necessary changes cannot be hidden by freezing an obsolete checklist indefinitely. Migration records added/removed requirements and gate effects.

Every requirement is Required, Conditional or Optional, with a condition result and responsible reviewer. A conditional requirement can become NotApplicable only with an allowed reason, supporting facts and the designated reviewer. A business administrator cannot waive statutory requirements. A stage gate is Accepted, NotApplicable with evidence, or Blocked; an emergency flag cannot turn it green.

Upload flow: request an authorized upload session; create a pending immutable document version; upload to quarantine using a short-lived single-purpose URL; finalize with size/content- type/checksum; scan and validate file magic; sanitize preview; move or copy to private accepted storage; create review task. Allow PDF, JPG and PNG initially, maximum 20 MB per file, up to 25 files per requirement with clear sequencing; configurable bounds require capacity review. Reject executables, archives, unsupported types and password-protected files unless a separately approved review method exists. A clean scan says nothing about legal validity.

Review requires exact version, checklist item, review level, outcome, reasons, discrepancies, expiry/recheck date and reviewer. NeedsCorrection creates an owner task with plain-language guidance. The previous accepted version becomes Superseded when replacement is submitted and affected gates turn Blocked until re-reviewed; preserve what was relied upon in earlier historical stages. A disputed replacement may be cancelled only with audit and designated review, not silently restored.

Sharing creates a purpose-bound access grant. Default buyer access is a redacted preview after qualification and owner approval; identity numbers, bank details, unrelated co-owner data and signatures are not public. Expose an authenticated viewer endpoint rather than permanent blob URLs. A grant can allow view only or download; view-only cannot guarantee prevention of screenshots, which must not be claimed. Short-lived delivery URLs are limited to 60 seconds; revocation blocks new server access immediately, with previously issued URLs expiring within

V1.0 source page 81 / 96

that bound. Record every access, including denial and download. Delete or purge under approved retention rules only after active-deal, litigation/dispute and statutory-hold checks.

#### 7. API and integration contract

api_contract.yaml is an OpenAPI 3.1 contract for the core implementation surface. Use /api/v1; JSON requests/responses; UUID IDs; ISO timestamps; paise money; cursor pagination with default 20, maximum 100. Every authenticated endpoint checks object authorization, even where the schema lists only a bearer scheme. Consumer browser sessions should use a BFF or secure HttpOnly session cookies with CSRF protection; bearer tokens are for authorized API clients and native clients, not tokens persisted in browser localStorage. The contract includes cookie and bearer security schemes; production cookie clients must enforce the documented CSRF token/header checks and origin policy before handling mutations.

Mutation commands that create invoices, gateway orders, visits, offers, deals or refunds require Idempotency-Key. Scope it by actor/tenant/operation and request-body digest. A repeated identical request returns the stored result; reuse with changed body returns 409. Retain operational keys for at least seven days and financial order/refund deduplication for the approved financial retention period. Downstream provider idempotency is endpoint-specific; never assume a header supported by one provider operation applies to every other operation.

Errors use application/problem+json: type, title, status, code, detail, traceId, optional fieldErrors, optional safe blockingRequirements. Standard codes include AUTH_REQUIRED, ACCESS_DENIED, INVALID_INPUT, VERSION_CONFLICT, RESOURCE_NOT_FOUND, LISTING_UNAVAILABLE, SLOT_CONFLICT, OFFER_EXPIRED, PROPERTY_ALREADY_RESERVED, DOCUMENT_SCAN_PENDING, DOCUMENT_ACCESS_EXPIRED, GATE_BLOCKED, PAYMENT_UNCONFIRMED and PROVIDER_UNAVAILABLE. Do not include identity numbers, document text, secrets or bank details in errors or logs. Use 404 instead of revealing a private resource exists where enumeration would disclose another user's case.

| Area | Required implementation surface beyond core examples |
| --- | --- |
| Identity and account | OTP challenge/verify, consent, session logout/revoke, profile, contact change with re-verification, staff IdP callback, data-access/deletion request |
| Catalogue and owners | Search/detail, locality suggestions, favorite/saved search, property/listing create/edit/revision, publish request, owner approval, pause/relist, media order/moderation, duplicate review |
| CRM and visits | Lead intake/qualification/assignment/merge, activities, contact release, staff workload, available slots, visit request/confirm/reschedule/cancel/outcome |
| Offers and deals | Offer draft/submit/counter/withdraw/accept, party approvals, deal details/timeline/amendments/holds/cancellation, stage gate and handover |

V1.0 source page 82 / 96

| Area | Required implementation surface beyond core examples |
| --- | --- |
| Documents | Checklist retrieval/applicability, upload session/finalize, immutable versions, scan result event, review, correction, redaction, share/revoke/view, gate decision/history |
| Finance | Plan/quote/acceptance, invoice issuance, provider order, verified payment status, refund request/approval/execution, reconciliation, credit note, external funds proof/acknowledgement |
| Operations | Tasks, templates/configuration, audit, notification preferences, support/complaints, reports/export, privacy cases, team/role/territory administration |

##### Provider boundaries and fallbacks

| Integration | Required adapter behaviour | Failure or manual path |
| --- | --- | --- |
| Identity/KYC provider | Consent, allowed evidence types, minimal returned data, stable reference, status lookup, webhook verification | Pending verification task; alternate approved identity evidence; no fabricated verified result during outage |
| SMS/WhatsApp/email | Approved service templates, purpose/channel consent, delivery receipt, retry, suppression, provider reference | In-app notification and staff callback task; do not send marketing through a transactional template |
| Maps/geocoding | Private exact coordinates, public approximate search, provider attribution/licence configuration | Manual locality/pin correction; list view usable when maps fail |
| Payment gateway | Server-created order from issued invoice; official SDK validation, captured-payment verification, refund lookup, settlement reconciliation | Show pending and reconcile; no second charge on ambiguous timeout; finance-supported approved bank transfer only when explicitly recorded/reconciled |
| Government/registry | External reference, visit/appointment details and evidence uploaded by authorized party; integration only if legally available | Assisted offline procedure with explicit staff confirmation and reviewer evidence; never show automatic government clearance |
| Lawyer/loan partner | Scoped assignment and explicit consent; documents shared by grant; callback/task tracking | Manual coordination; lender approval/title decision remains with accountable professional |

V1.0 source page 83 / 96

Razorpay's official webhook guidance requires validation against the raw body, identifies duplicate events through x-razorpay-event-id, and warns that events may arrive out of order. Use its supported SDK rather than implementing custom cryptographic machinery. Store an authenticated inbound event durably before acknowledging it; process once and reconcile payment entity state. T-S03

#### 8. Money boundaries and financial correctness

Gateway checkout collects JioGhar service fees against an accepted quote and issued invoice. It must not offer property consideration, rental security deposit or token money as platform-wallet balances. These are direct buyer/tenant-to-owner or bank transfers coordinated outside the platform unless a separately approved regulated arrangement is implemented later. The platform records external transfer evidence, payer assertion, payee acknowledgement and reviewer status; the UI distinguishes EvidenceUploaded from CounterpartyAcknowledged and Disputed.

The proposed default payer is the owner; buyer browsing and property visits are free. Do not silently charge both sides. The baseline sale fee becomes invoiceable only after reviewed registered conveyance evidence; the rental fee becomes invoiceable after reviewed required agreement execution/registration evidence under the applicable jurisdiction profile. Offer acceptance alone does not trigger the fee. Handover, transaction completion and invoice payment are independently tracked. An accepted service quote freezes base fee, tax calculation, discounts, payer, precise charge milestone, payment due date, refund policy and relevant contract version. Requiring buyer/tenant finalization is ambiguous; use the exact agreed milestone and a documented evidence rule. The BRD's baseline may select an invoice trigger, but production cannot activate a plan whose commercial/legal approver has not approved its terms and tax treatment. Changing plan configuration affects future quotes only.

For gateway callbacks, verify authenticity, provider account, amount, currency, invoice/order linkage and captured status. A client checkout success message is never enough. Duplicate events and timeout retries cannot produce a second invoice allocation or receipt. Refunds require policy eligibility, named reason, independent approval above the configured threshold, remaining refundable balance check and provider result reconciliation. A failed refund is visible to finance and the customer until resolved. A credit note and a bank refund are different records; do not conflate them.

Daily reconciliation compares invoices, captures, refunds, gateway fees/settlements and bank credits. Display exceptions by age, owner and amount; settlement timing differences remain unmatched items rather than lost revenue. Gross property transaction value is an operational metric, not company revenue. Report service revenue, cash received, tax liability and refunded amount separately.

Source link: https://razorpay.com/docs/webhooks/validate-test

V1.0 source page 84 / 96

#### 9. Events, scheduled work and failure recovery

Outbox events include ListingSubmitted, ListingPublished, VerificationChanged, VisitRequested/Confirmed/Cancelled, OfferSubmitted/Accepted/Expired, DealStageChanged, DocumentUploaded/ScanCompleted/ReviewCompleted, GateBlocked, InvoiceIssued, PaymentVerified, RefundChanged, ComplaintRaised and ConsentRevoked. Each event has ID, schema version, aggregate ID/version, occurred-at time, correlation ID and minimal non- sensitive payload. Consumers deduplicate by event ID and consumer name.

Workers claim jobs with a lease, heartbeat and idempotent checkpoint. Default retry schedule is 30 seconds, 2 minutes, 10 minutes, 30 minutes and 2 hours with jitter; terminal validation errors do not retry. Move exhausted jobs to a dead-letter queue with alert and a safe operator replay action that preserves original IDs. Provider timeout does not mean provider action failed: query status before creating a replacement payment/refund/order. Record the current provider contract version with each adapter.

Scheduled jobs: expire offers and temporary holds each minute; dispatch visit reminders at configured 24-hour and 2-hour offsets; detect missed staff tasks every 15 minutes; recheck document validity daily and before each gate; request owner availability reconfirmation on day 12 of each 14-day confirmation window; pause unconfirmed listings on day 14; reconcile financials daily; expire document grants promptly; produce daily operational dashboards; run retention eligibility checks weekly with controlled purge batches. Set all schedules explicitly in Asia/Kolkata business time while storing UTC execution times.

Availability reminders must never automatically renew a mandate or assert continued ownership. A failed reminder creates an operational task when necessary. Notification delivery is not acceptance of terms. Maintain in-app authoritative case history so an SMS/WhatsApp outage does not erase the user's next action.

#### 10. Non-functional acceptance targets

These are engineering targets to validate in staging, not measured claims about an existing application. Initial capacity envelope: 50,000 published listings, 100,000 registered users, 500 concurrent active sessions and 50 sustained API requests per second with a five-minute burst to 100. Re-estimate after pilot telemetry; do not purchase infrastructure on these numbers alone.

| Requirement ID | Target and verification |
| --- | --- |
| NFR-001 | 99.9% monthly availability target for core API, with measured dependency impact and maintenance recorded; synthetic checks every minute |
| NFR-002 | Search p95 <=1.5 seconds and transactional API p95 <=800 ms at the stated load, excluding deliberate asynchronous provider waits; no degraded correctness at burst |
| NFR-003 | Typical consumer pages meet LCP <=2.5 seconds, INP <=200 ms and |

V1.0 source page 85 / 96

| Requirement ID | Target and verification |
| --- | --- |
|  | CLS <=0.1 at the 75th percentile on an agreed mid-range mobile/4G profile; validate in lab and later field telemetry |
| NFR-004 | WCAG 2.2 AA target for core flows: keyboard navigation, visible focus, form errors, screen-reader names, sufficient contrast and accessible document-status alternatives |
| NFR-005 | Recovery point objective <=15 minutes for primary records and recovery time objective <=4 hours; demonstrate a timed restore including private objects, keys, queue replay and integrity checks |
| NFR-006 | No unresolved critical/high security findings at launch; verify object access isolation, upload safety, staff MFA, secrets handling and payment verification using qualified review |
| NFR-007 | Audit records for sensitive mutations, views/downloads, access grants, role changes, gate decisions and financial actions are complete and tamper-evident through established platform controls |
| NFR-008 | English UI baseline, Hindi and Marathi translation-ready keys; INR formatting including lakh/crore display, explicit amount in detail and no ambiguous date format |
| NFR-009 | Offline mode shows cached non-sensitive shell and last-sync status only; no offline acceptance, payment success, gate approval or unrestricted document caching |
| NFR-010 | Data export, correction, consent withdrawal and deletion requests have traceable owner, due date, identity verification and legally approved retention/hold handling |

Use managed TLS and encryption at rest, managed identities, least-privilege cloud permissions, parameterized database access and approved identity/session libraries. Do not build custom password storage or cryptography. Apply rate limits to OTP, login, search scraping, uploads and contact-release operations with accessible recovery. Protect cookie mutations against CSRF; apply a restrictive content-security policy, output encoding and explicit CORS origins. Keep secrets in Key Vault; never include them in frontend bundles or configuration exports.

#### 11. Privacy and retention engineering

Collect only information needed for the specific stage. Browsing requires no KYC. Booking requires a verified reachable contact and the approved minimum safety checks. Offers/doc- sharing may need stronger identity and consent. Legal due diligence may require additional records that are never repurposed for marketing. For any identity document, prefer provider confirmation and masked evidence over retaining the complete raw file when the approved process allows it.

V1.0 source page 86 / 96

Create a retention-policy table by record class, purpose, legal basis, event starting the period, retention duration, deletion method, legal-hold rules and policy approver. The duration is a governed configuration, not an invented universal number. Production activation is blocked until legal/finance owners approve durations for KYC evidence, property documents, contracts, financial records, communications, audit and backups. Technical defaults can limit transient upload/session data, but cannot silently override legal retention. Deletion uses tombstoned application records, object removal, search/cache eviction and backup-expiry documentation; don't promise immediate removal from immutable backups.

Consent withdrawal revokes future optional processing and access without pretending an executed agreement never existed. A privacy request dashboard shows verification, scope, exceptions with reasons, execution, completion and appeal/contact route. Operational dashboards aggregate data wherever possible; staff cannot download the entire customer base merely because they can view individual assigned cases.

#### 12. Environments, release and operations

Maintain isolated development, staging and production identities, databases, object stores, keys and provider accounts. Production data must not be copied into development; use synthetic fixtures. CI runs compilation, linting, contract/schema validation, domain-state tests, authorization tests, integration tests against disposable PostgreSQL and UI tests for critical journeys. Dependency and secret scans run on changes. Build immutable images with a recorded commit and dependency manifest.

Deploy migrations with expand/contract patterns. A release cannot assume rolling back application code safely rolls back a destructive data migration. Back up before high-risk changes, test migration on representative anonymized/synthetic size, verify state compatibility and keep a documented roll-forward repair. Feature flags can disable an integration or new flow; they cannot bypass document/legal gates, finance controls or authorization.

Monitoring must show service latency/error rate, failed OTP delivery, queue age, unprocessed webhooks, verification backlog, documents stuck in scan/review, expiring offers, visit conflicts, failed refunds, reconciliation exceptions, failed backups and unusual export/access volume. Alert with severity, accountable on-call role and runbook. Redact PII from traces; use correlation IDs rather than logging document contents. A business outage banner should say what users can still do and how pending actions will recover.

Go-live requires: approved service terms/privacy notices/fee and refund policies; applicable regulatory operating readiness; verified production providers and sender templates; identity and document checklists approved by responsible professionals; staff role and training assignment; payment/refund/reconciliation rehearsal; restore rehearsal; security/accessibility review; end-to- end sale and rental UAT; operational escalation contacts; monitoring; support coverage; and signed pilot exit criteria. These are implementation release gates, not a request to delay preparation of the specification.

V1.0 source page 87 / 96

#### 13. Minimum end-to-end acceptance scenarios

| Test ID | Scenario | Required result |
| --- | --- | --- |
| TAT-001 | Buyer changes URL to another buyer's deal/document | No disclosure; access denied or safe 404; event logged |
| TAT-002 | Owner submits listing without co-owner authority | Checklist blocks publication and names required action |
| TAT-003 | Staff uploads evidence then tries to approve it | Separation rule denies self- approval; another reviewer can proceed |
| TAT-004 | Two buyers' offers are accepted concurrently | Exactly one exclusive deal; other request returns conflict; no duplicate fee trigger |
| TAT-005 | Accepted offer expires before final co-owner approval | Server re-evaluates validity and requires renewed proposal |
| TAT-006 | Price/party/property terms change after legal review | Amendment created; impacted approvals/gates become stale and next action visible |
| TAT-007 | Same service payment webhook delivered repeatedly/out of order | One payment allocation/receipt; state never regresses |
| TAT-008 | Gateway order/refund request times out after provider processed it | Status lookup/reconciliation resolves; no blind duplicate charge/refund |
| TAT-009 | Malware/unsupported/oversized document uploaded | Quarantined/rejected without normal preview; owner gets safe correction guidance |
| TAT-010 | Previously accepted document replaced | Old version retained as historical; affected current gates blocked until fresh review |
| TAT-011 | Buyer grant revoked while viewer open | Further authorized fetch denied; already issued short URL expires within stated bound |
| TAT-012 | Two visits reserve the same owner/staff slot | One confirmation, one conflict; no double booking |
| TAT-013 | Staff loses connection while recording visit outcome | Local draft labelled unsynced; no false completion; safe explicit sync later |

V1.0 source page 88 / 96

| Test ID | Scenario | Required result |
| --- | --- | --- |
| TAT-014 | WhatsApp fails or user opted out | No forbidden send; in-app action remains; approved fallback/task executes |
| TAT-015 | Property token screenshot uploaded | Shown as evidence pending acknowledgement, never platform payment received |
| TAT-016 | Rental agreement is signed but applicable registration evidence missing | Cannot close required registration gate; clear responsible party and task |
| TAT-017 | Admin tries generic override of a legal requirement | Denied; only supported applicability decision with designated reviewer and evidence allowed |
| TAT-018 | Owner withdraws listing during an active deal | Appropriate hold/cancellation flow; no automatic deletion or contradictory re-publication |
| TAT-019 | Account deletion requested during active dispute | Request tracked; permitted data erased, required held records explained and access restricted |
| TAT-020 | Production database/object recovery rehearsal | Restore within targets; evidence links work; outbox replay has no duplicate financial effect |
| TAT-021 | Full owner-to-buyer sale journey | Intake, checks, publication, visits, offer, due diligence, instrument/registration evidence, handover and fee disposition complete with audit |
| TAT-022 | Full owner-to-tenant rental journey | Tenant checks, agreed rent/deposit, applicable licence/registration, possession, inventory and service fee complete with audit |
| TAT-023 | Fee-plan configuration changes during an accepted quote | Existing quote remains unchanged; new quote uses new version; disclosure accurate |
| TAT-024 | Master checklist changes during a live deal | Case receives explicit migration/review; relevant required gates cannot stay falsely green |

V1.0 source page 89 / 96

| Test ID | Scenario | Required result |
| --- | --- | --- |
| TAT-025 | Staff is deactivated or reassigned | Old sessions/assignment access revoked; replacement staff sees permitted history and pending tasks |

#### 14. Implementation sequence and definition of done

Implement vertical slices in dependency order: identity/authorization and configuration; owner intake and document verification; public search/detail and enquiries; CRM/visits; offers/deal/document gates; service billing/refunds/external-funds tracking; rental and exceptional ownership cases; support/reporting/privacy; production hardening and pilot. Each slice includes database migration, API, UI, audit, error states, permission checks and meaningful acceptance tests. Do not mark a module done when only its happy-path screen exists.

The backlog CSV provides technical story IDs and acceptance links. Product-module stories from the main BRD must be imported alongside it. Definition of done: acceptance evidence attached; no mock provider marked live; migration and rollback/repair instructions reviewed; accessibility and permissions verified; operational task owner identified; user-facing terms and errors understandable; instrumentation implemented; API contract matches code; no placeholder data or TODO control remains in the production path.

Source register: T-S01 Microsoft .NET Support Policy, Open source; T-S02 Microsoft resource- based authorization, Open source; T-S03 Razorpay Validate and Test Webhooks, Open source. Accessed 29 December 2026. References establish the named platform behaviours only; the architecture, controls, targets and workflows are JioGhar design requirements.

Source link: https://razorpay.com/docs/webhooks/validate-test

Source link: https://learn.microsoft.com/en-us/aspnet/core/security/authorization/resource-based?view=aspnetcore-10.0

Source link: https://dotnet.microsoft.com/en-us/platform/support/policy

V1.0 source page 90 / 96

### H. Operational record templates

These are field specifications for editable operational forms. They are not executed legal instruments or substitutes for professionally approved sale deeds, powers of attorney, tenancy instruments or legal opinions. The application must generate versioned records using the actual case and authorized party identities.

#### 1. Document request

Case reference; property reference; requested person; document code; purpose; applicable gate; reason required; acceptable alternatives; required pages; file limits; due date; reviewer; authenticated upload link; confidentiality; support route; request version; created-by and created- at. The message must explain the next blocked action and never include personal ID numbers in a notification.

#### 2. Owner property disclosure

Property identity; all claimed owners; capacity to act; acquisition route; tenure; mortgage/lender and originals custodian; current occupancy; restrictions or permissions; redevelopment; known disputes; material property defects; missing records; declaration version; review questions; owner acknowledgement; consent scope. Unknown answers remain unknown and create a reviewer task.

#### 3. Document review record

Requirement and document-version IDs; review purpose; source grade (scan/original seen/issuer checked); checks performed; matched and mismatched values; evidence references; outcome; specific correction request; conditional findings; expiry or review freshness; affected gate; reviewer role and identity; decision timestamp; second reviewer where required. Preserve prior decisions.

#### 4. Legal query and clearance instruction

Query ID; transaction facts/version; relevant document pages; question; legal reviewer; responsible responder; severity; blocked milestone; due date; response evidence; decision; unresolved conditions; permitted next step; expiry/recheck conditions. A conditional decision must specify exactly which step may proceed and which condition remains open.

#### 5. Registration and authority tracker

Authority/jurisdiction; process name; applicable legal profile; authorized applicant; party and witness requirements; appointment; assessment references; fees and payees; proof of submission; official reference; status; issued result; matching parties/property/version; evidence verifier; correction request; next action. Submitted and registered are separate outcomes.

V1.0 source page 91 / 96

#### 6. External payment evidence and acknowledgement

Deal; payer; payee; purpose; contractual milestone; amount and currency; transaction date; payment channel; masked reference; submitted evidence; claimed status; recipient/lender acknowledgement; reviewer decision; discrepancy; dispute case; next step. This form must not generate a company-service receipt or record platform cash.

#### 7. Handover and possession record

Parties; property; approved agreement version; date/time; possession condition; occupants/vacancy as agreed; keys/access devices; inventory with condition; meter readings; authorized photos; originals transferred and custodian; payment acknowledgement status; outstanding items and owners; permitted exceptions; party signatures/acknowledgements; dispute route. Record actual possession independently of the service-fee invoice status.

#### 8. Original-document and key custody

Item reference; item category; original/certified copy/scan or key/access device; quantity; previous holder; recipient; authority; purpose; transfer date/time; acknowledgement; expected return; actual return; discrepancies; responsible manager; final reconciliation. A visit cannot close the custody obligation merely by marking attendance complete.

#### 9. Service quote and mandate acceptance

Operator legal identity; property; service scope; exclusions; payer; base fee; tax treatment; total; fee trigger with required evidence; due date; validity; cancellation/refund terms; specialist charges; conflicts/referrals where relevant; mandate term; exclusivity if explicitly chosen; party authority; version; acceptance evidence. No amount becomes live until finance and the designated business/legal approver authorize the plan.

#### 10. Complaint, appeal and privacy request

Request ID; requester identity verification; category; linked property/deal/document/invoice; issue and desired resolution; severity; required confidentiality; assigned reviewer; due date; lawful hold if applicable; actions; evidence; decision and reason; response; appeal path; access revoked or data corrected/deleted; completion timestamp. A reviewer should not decide an appeal against their own challenged decision where an independent reviewer is available.

V1.0 source page 92 / 96

### I. Developer handoff and validation record

#### 1. Package navigation

The master BRD is the human-readable source for the complete product baseline. The Markdown files contain the same substantive requirements in a format suitable for search, version control and AI-assisted development. CSV files are importable planning data. The OpenAPI contract contains core typed operations; the wider business requirements and endpoint catalogue identify the rest of the required implementation surface. Extend and validate the contract as those operations are implemented, rather than treating the current core set as permission to omit a feature.

| File | Use |
| --- | --- |
| OwnerBridge_Implementation_BRD.pdf | Complete readable requirements, workflow and handoff |
| OwnerBridge_Implementation_BRD.docx | Editable master for agreed revisions |
| OwnerBridge_UI_Prototype.html | Offline interactive design demonstration with fictional data |
| OwnerBridge_UI_Design_Boards.pdf | Composed interface concepts for desktop and mobile; not browser screenshots |
| business_brd.md and business_requirements.md | Operating model and 61 business requirements |
| document_workflows.md and document_checklists.csv | Gates, corrections, sharing and 50 document types |
| document_catalogue.md | Complete readable version of the document catalogue |
| uiux_spec.md and screen_inventory.csv | 62 production screen specifications and prototype coverage |
| technical_handoff.md and api_contract.yaml | Architecture, entities, states, security and core API definitions |
| api_endpoint_catalog.csv and api_data_dictionary.csv | Core operation inventory and typed API field dictionary |
| product_backlog.csv and technical_backlog.csv | Product requirements and 51 linked delivery stories |
| requirements_traceability.csv | Requirements, screens, stories and acceptance evidence mapping |
| Operational_Templates.md | Required fields for internal operating records |

V1.0 source page 93 / 96

| File | Use |
| --- | --- |
| Implementation Start Prompt.m _ _ d | Controlled starting instructions for a development team or coding agent |

The product backlog and technical backlog describe different planning levels. Do not add their estimates blindly: a product requirement can be delivered by several technical stories, and a technical story can satisfy several requirements. Preserve IDs when importing into an issue tracker and attach test evidence to the appropriate requirements.

#### 2. Canonical implementation decisions

Use one canonical database state machine from the technical appendix. UI terms are friendly labels for those states. The mapping includes Live to Published, Reserved to UnderOffer, Completed to Closed, and RecheckRequired to Stale. A review acceptance concerns one evidence version and scope; legal clearance is its own review and cannot be inferred from a green file badge.

Store requirement basis separately from requirement type. A requirement can be Required because of an operational policy or because a legal applicability decision says it is necessary. ConditionalPendingDecision means applicability remains unresolved. Optional evidence cannot satisfy an unmet required item. NotApplicable must record who made the decision and why it is correct for this case.

The canonical gates are G0 intake into verification; G1 publication; G2 agreed offer into due diligence and controlled disclosure; G3 agreement readiness; G4 execution/registration readiness; G5 reviewed completion evidence into handover readiness; G6 handover completion and archive eligibility. Detailed checklist conditions decide what each gate requires for sale, rent and an exception case. Archive retention is a separate policy decision; closing a deal does not delete its documents immediately.

The baseline business clock is 09:00-19:00 IST, seven days per week excluding configured holidays. Initial ordinary document-review target is two business days; professional and authority work uses an explicitly communicated estimate. Availability is reconfirmed every 14 days, with a reminder on day 12 and pause when not reconfirmed by day 14. These are configurable operating proposals, not statutory periods.

Document-delivery links are restricted to a maximum 60-second life after authorization. New requests are blocked immediately when a grant is revoked; an already issued link may survive until that expiry. Use the authenticated viewer for continuing access checks. This design does not claim to stop screenshots or retrieve downloaded copies. Service-fee invoicing, property-money evidence, possession and transaction completion are separately tracked.

V1.0 source page 94 / 96

#### 3. Evidence provided with this handoff

The core OpenAPI file was parsed and checked for local-reference resolution, path parameters, unique operation IDs, named security schemes and JSON Schema validity. The contract contains 56 paths, 61 operations and 76 component schemas. These are specification checks, not backend integration tests.

The prototype's JavaScript passes a syntax check and 28 logic checks using a minimal DOM harness. Those checks exercise the core screen render functions, visit creation and duplicate suppression, owner confirmation, offer submission, document correction and replacement, review, sharing/revocation, representative interface states and reset. They do not establish actual browser layout, keyboard/screen-reader conformance, backend authorization or real provider behavior. A browser-rendering session could not be completed in the available environment; final browser/device validation remains a documented implementation gate.

The document catalogue contains 50 unique document codes. Business requirements, document controls, non-functional targets and screen inventory are linked in the traceability file. The technical-story dependency graph is acyclic and all referenced dependencies exist. Production implementation evidence is explicitly marked as pending rather than represented as completed work.

The design-board PDF illustrates the intended interface. It is not a screenshot of tested HTML. Source claims about the reference product and legal or platform behavior are identified in their respective sections; proposed prices, service targets and architecture choices remain clearly labelled proposals.

#### 4. Practical review sequence

1. Review the operating model, supported property types and service region with the sponsor.

2. Walk through one ordinary resale and one rental using the BRD and document checklist.

3. Open the HTML in a browser, switch between Buyer, Owner and Operations, and follow the

fictional visit, offer and document correction flow. Use Reset demo to return to the starting state. The file makes no network requests or real payments.

4. Review the UI inventory for screens that the prototype does not fully demonstrate. All

remain build requirements.

5. Import the requirement and technical-story CSV files, preserving IDs and links.

6. Configure actual fee, tax, legal, retention and provider policies before enabling live paid

transactions.

7. Implement, measure and document every required release gate. Do not claim production

completion from this handoff alone.

V1.0 source page 95 / 96

V3.0 precedence: use Part I for final name, Angular web, React Native mobile, joint MVP, native development and current agent execution; historical source wording below is retained for traceability.

### J. Implementation start instructions

Build the complete product defined in this package. This is a managed Mumbai owner-to-buyer/tenant property service operated by one accountable company. External brokers cannot list properties, buy leads or receive undisclosed handoffs. The product is not merely a marketplace landing page.

Read business_brd.md, business_requirements.md, document_workflows.md, document_checklists.csv, uiux_spec.md, technical_handoff.md, requirements_traceability.csv and api_contract.yaml before creating the implementation plan. Use the prototype for original visual direction and interactions, not as a production backend or a source of real customer data. Preserve every requirement ID.

Use the proposed .NET 10 LTS, React/TypeScript, PostgreSQL/PostGIS and Azure modular- monolith design unless a documented engineering decision justifies a compatible change. Create customer and staff applications, API, background workers, database migrations, infrastructure definitions, tests and operational runbooks. Do not modify unrelated repositories. Create an implementation decision log rather than silently changing the product model.

Implement in vertical slices: account and resource authorization; property and party intake; required documents and publication; buyer search and enquiry; CRM and visits; offers and exclusive deal reservation; due diligence and registration tracking; handover; service billing and reconciliation; rental/exception routes; support/reporting/privacy; launch hardening. P1 requirements remain in the complete baseline; priority only determines sequencing unless the sponsor approves a scope change.

For every slice, deliver working persistence, server-side policy checks, actual UI bindings, audit history, meaningful failures, critical acceptance tests and relevant monitoring. Use exact money types, immutable evidence versions and idempotent high-value commands. Do not use localStorage for production identity papers, tokens or transaction authority.

The required-document gates are mandatory server rules. An upload is not an approval. Identity is not ownership proof. Reviewed authority papers are not a title guarantee. Only the assigned qualified role records a legal outcome. Changing a document, party or material term reopens affected approvals. Do not implement an administrator bypass for legally applicable requirements.

Company service fees go through an approved payment provider. Property consideration, tokens and rental deposits remain direct-party/bank transfers with evidence and acknowledgement tracking. Do not create an escrow or wallet. A browser payment-success callback alone cannot mark an invoice paid. Repeated or out-of-order provider events must reconcile correctly.

Implement provider adapters with clearly separated test and live modes. An authorized manual process is appropriate where the BRD specifies one, such as government registration evidence. A mock is never presented as a live government clearance, identity result, delivered message or captured payment. Block production startup when demo adapters or seeded credentials are enabled.

V1.0 source page 96 / 96

V3.0 precedence: use Part I for final name, Angular web, React Native mobile, joint MVP, native development and current agent execution; historical source wording below is retained for traceability.

Extend the core API contract to cover every implemented baseline operation and keep generated clients aligned. Maintain the requirement-to-screen/API/entity/test mapping. Record implementation status and attach evidence, including sale/rental end-to-end tests, cross-account denial, concurrent acceptance, document rejection/resubmission, refund/reconciliation and restore rehearsal.

The final delivery report must state what was built, the evidence that it works, remaining defects, required business configuration and any explicitly approved scope changes. Do not mark a module complete because its screen exists, and do not claim that an AI-generated implementation is production-ready without the specified gates.

## Part III — Incorporated v2.0 addendum

Source: JyoHome_Implementation_BRD_v2.0_Addendum(1).docx (13 pages). All amendments and additions below remain part of JioGhar. Part I overrides historical product naming and architecture/release decisions. Original IDs and all source entries are retained; counts and applicability are reconciled in Part IV.

BUSINESS REQUIREMENTS DOCUMENT / V2.0 ADDENDUM

JioGhar

Implementation BRD

Direct owners. Company-managed service. End-to-end property journeys.

| Document control | Details |
| --- | --- |
| Version | 2.0 (draft) |
| Parent document | JioGhar Implementation BRD v1.0 (29 December 2026) |
| Working product name | JioGhar (formerly JioGhar) |
| Document type | Addendum — read together with v1.0 |

Purpose: Close the gap between the v1.0 "company-managed service" model and the sponsor's actual goal: onboard genuine buyers and sellers directly, eliminate ground brokers, and deliver the full E2E service a local broker would provide.

Historical handoff note (superseded by V3.0 single master): How to use with Codex: Feed both v1.0 and v2.0 together. v1.0 governs unless v2.0 explicitly amends, adds, or supersedes. Where a requirement ID is new (BFR-062 onward), it is additive to the v1.0 catalogue. Where an amendment is listed, the amended text supersedes the v1.0 text.

### 0. Executive summary of what v2.0 adds

v1.0 already covers: owner/buyer onboarding, listings, visits, offers, document gates G0–G6, registration tracking, handover, fees, complaints, audit, and a 62-screen inventory. The product spine is complete.

v2.0 adds the broker-elimination operating model and the last-mile service modules that make a buyer/seller choose the company instead of a local broker:

Company's own RERA positioning as a registered real estate agent (not "broker-free", but "ground-broker-free, company-managed").

Proactive broker-detection model (risk scoring, contact-graph analysis, representative-misuse prevention) — moves beyond v1.0's reactive BFR-005.

Conflict-of-interest disclosure — company is owner-paid; buyer must see this clearly.

Home loan facilitation — lender discovery, eligibility, document readiness, application tracking.

Society transfer workflow — explicit, separate from possession handover.

Post-possession support — utility transfer, society membership, grievance channel.

Company's own compliance documents — RERA certificate, training records, annual filings.

### Document review notes

Editorial notes for implementation planning. These observations do not change the supplied business requirements.

Regulatory status: The supplied addendum is a draft. Statements about registration, filings, society NOCs and applicability must be validated by qualified counsel before live use. No claim of existing registration or legal compliance is established by this document.

API count: Section S in the source states 61 to 80 core operations, but enumerates 29 additions (5 + 6 + 4 + 5 + 4 + 3 + 2). The arithmetic total is 90 before any deduplication or replacement. Retain every listed operation; reconcile against the v1.0 OpenAPI contract.

Acceptance traceability: BAT-065 to BAT-070 do not align one-to-one with the same-numbered requirements in all cases; BFR-071 to BFR-073 have no separately numbered BAT entries in the supplied draft. Preserve IDs and resolve the mapping before implementation sign-off.

Identifier mapping: New D- and S- IDs are retained as supplied; map to the parent DOC- and UX- conventions without collisions. Review existing loan/society document types for overlap before assigning final catalogue IDs.

#### Section guide

| Section | Scope |
| --- | --- |
| K–L | Regulatory positioning, broker exclusion and representation |
| M–O | Home loans, society transfer, post-possession and company compliance |
| P–R | v1.0 amendments, document types and screens |
| S–V | API operations, launch configuration, build order and release gates |

### K. RERA and regulatory positioning (new section)

#### K.1 Company is a registered real estate agent

The company facilitates transactions between owners and buyers/tenants and receives a fee. Under MahaRERA's Section 2(zm) reading (and the MahaRERA suo-moto order on web portals that negotiate and receive remuneration), this makes the company a real estate agent. The company must hold a valid MahaRERA agent registration for every service zone where it facilitates transactions.

Product implications (binding):

| ID | Requirement | Priority |
| --- | --- | --- |
| BFR-062 | Company RERA profile. Store the company's own MahaRERA agent registration: legal entity name, registration number, validity dates, permitted geography, certificate of training for the designated person, supporting evidence. Display the registration number on every listing, quote, invoice, and deal workspace. Block new paid transactions if the registration is expired or suspended. | P0 |
| BFR-063 | Transaction classification. Each intake is classified as resale / rental / supported commercial, and the applicable agent-registration and professional-involvement rule is attached from an effective-dated configuration. Counsel-approved mapping is configuration, not hard-coded. | P0 |
| BFR-064 | Compliance display. Public pages show: company legal name, RERA registration number, grievance officer contact, and a plain-language statement that the company provides a paid managed service and is not an independent broker. | P0 |

Acceptance (BAT-062 to BAT-064):

BAT-062: Expiring company RERA registration blocks new quote acceptance and new deal creation; existing deals show a compliance banner.

BAT-063: A transaction whose classification has no counsel-approved rule cannot enter paid service; it is routed to specialist review.

BAT-064: A public listing page displays the company RERA number and grievance contact without scrolling past the first fold.

#### K.2 "Broker-free" marketing language (governance rule, not code)

The product must not claim "no brokerage" or "we are not a broker." Permitted language: "Direct owner-buyer connection, company-managed E2E service, registered real estate agent." This is a content-governance rule enforced by a marketing-copy checklist in the content module.

### L. Broker-exclusion model (new section — supersedes and extends BFR-005)

v1.0 BFR-005 is reactive (a review case is created after signals appear). v2.0 adds a proactive layer. The goal: a broker operating as a fake owner or fake representative is caught before the listing goes live.

#### L.1 Proactive broker-detection requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BFR-065 | Pre-publication risk score. Before any listing can pass the publication gate (BFR-010), compute a broker-risk score from: account age and verification depth, contact-graph overlap with other owner accounts, property-history overlap, representative-mandate recency, device/session overlap, and listing-churn history. A score above threshold routes the listing to manual verification review; the listing cannot auto-publish. | P0 |
| BFR-066 | Contact-graph analysis. Maintain a graph of verified mobile numbers, emails, devices, and bank-account names attached to owner accounts. Flag when a new "owner" shares a contact or device with an existing account that has multiple properties or a prior rejected listing. Flag is a review signal, never an automatic accusation. | P0 |
| BFR-067 | Property-history churn. If a property previously listed by owner A is re-listed by owner B within a configurable window (default 180 days) without a recorded sale/rental transfer in the system, route to authority review. | P0 |
| BFR-068 | Owner-contact independence check. For any listing submitted through a representative route (POA, mandate), send a verification challenge to the owner's own verified contact (not the representative's). The listing cannot pass publication until the owner independently confirms. | P0 |
| BFR-069 | Listing-churn rate limit. Per verified owner account, cap concurrent live listings and monthly new-listing submissions at a configurable limit. Excess requests route to manual review with a recorded reason. | P1 |
| BFR-070 | Broker-appeal workflow. A suspended or flagged account receives a plain-language reason, the evidence type used (not raw PII), and an appeal channel with a response SLA. Appeals are decided by a reviewer who did not raise the flag. | P0 |

Acceptance (BAT-065 to BAT-070):

BAT-065: A listing from a newly created owner account with a shared device and a prior rejected listing cannot auto-publish; it appears in the verification queue with the risk factors listed.

BAT-066: A legitimate family with two owners and two properties sharing one mobile number can complete verification and publish; the flag resolves to "verified family."

BAT-067: A representative-submitted listing with no owner-side confirmation stays in "pending owner confirmation" and is not searchable.

BAT-068: A suspended account sees the reason and can submit an appeal; the appeal decision is audited.

BAT-069: A rate-limited owner sees a clear message and a manual-review path, not a generic error.

BAT-070: A broker operating as a fake owner with reused contact details cannot pass the publication gate; the case is recorded with reason and evidence type.

#### L.2 Representative / POA misuse prevention

v1.0 BFR-006 allows representatives. v2.0 adds controls so a broker cannot use the representative route as a side door.

| ID | Requirement | Priority |
| --- | --- | --- |
| BFR-071 | Mandate legal review. Any representative-submitted listing requires a legal reviewer to confirm the mandate/POA scope, validity, and property match before the listing can publish. Document upload alone is not acceptance. | P0 |
| BFR-072 | Representative capacity limits. A representative account can represent at most a configurable number of properties (default 2) unless the representative is a verified professional (lawyer, CA) or a verified family member. Exceeding the limit routes to manual review. | P1 |
| BFR-073 | Owner-side consent for representation. The owner's verified contact receives a notification when a representative submits on their behalf and must confirm within a configurable window before the listing proceeds. | P0 |

### M. Home loan facilitation (new section)

A local broker's value often includes loan facilitation. The company facilitates with partner lenders; it does not lend.

| ID | Requirement | Priority |
| --- | --- | --- |
| BFR-074 | Loan eligibility calculator. Buyer enters income, obligations, and property price; system shows indicative eligibility and EMI range with a clear "indicative only" disclaimer. | P1 |
| BFR-075 | Lender comparison. Display partner lenders' published rates, processing fees, and turnaround ranges with effective dates. No hard-coded rates; configured by finance. | P1 |
| BFR-076 | Loan document readiness. Generate a lender-specific document checklist for the buyer's chosen lender. Track which documents are uploaded and reviewed. | P0 |
| BFR-077 | Loan application tracking. Buyer records application reference, lender status, and sanction/decline outcome. A sanction letter is a document type, not a transaction-completion event. | P1 |
| BFR-078 | Loan-facilitation disclosure. Where the company receives a referral fee from a lender, disclose it to the buyer before the buyer selects a lender. | P0 |

Acceptance (BAT-074 to BAT-078):

BAT-074: Eligibility output carries a visible "indicative" label and does not block a buyer from proceeding without a loan.

BAT-075: A lender whose rate configuration is expired is not shown as a selectable option.

BAT-076: A buyer with a home loan in the deal workspace sees the lender-specific checklist and can upload against it.

BAT-077: A sanction letter upload does not mark the deal as "funded" or "completed."

BAT-078: A referral-fee disclosure appears before lender selection and is logged as a consent event.

### N. Society transfer and post-possession support (new section)

v1.0 covers possession handover (keys, meters, inventory). v2.0 adds the society-transfer workflow, which is a major Mumbai friction point.

#### N.1 Society transfer workflow

| ID | Requirement | Priority |
| --- | --- | --- |
| BFR-079 | Society transfer checklist. After sale-deed registration, generate a society-transfer checklist: share-certificate transfer form, no-dues certificate, society NOC, membership form, and any society-specific requirements configured for that society. | P0 |
| BFR-080 | Society transfer status tracking. Track each checklist item as pending / submitted / approved / rejected with dates and evidence. Show status to both buyer and seller. | P0 |
| BFR-081 | Society-specific configuration. Allow an admin to store society-level requirements (forms, fees, timelines) so the checklist is accurate per building. | P1 |
| BFR-082 | Handover closure gate. Deal completion (v1.0 G6) requires either a completed society transfer or a recorded buyer/seller acknowledgement that society transfer is pending with a named owner. | P0 |

#### N.2 Post-possession support

| ID | Requirement | Priority |
| --- | --- | --- |
| BFR-083 | Utility transfer guide. After possession, show a guide and checklist for electricity, water, gas, and broadband name transfer, with links to the relevant authority portals. | P1 |
| BFR-084 | Post-possession grievance channel. Buyer and seller can raise a post-completion issue (document defect, society transfer delay, pending handover item) and track resolution. | P0 |
| BFR-085 | Completion certificate. On closure, issue a downloadable completion summary: property, parties, key dates, document list, fee paid, and open items. | P1 |

Acceptance (BAT-079 to BAT-085):

BAT-079: A registered sale generates a society-transfer checklist tied to the specific society configuration.

BAT-080: Buyer and seller see the same checklist status; a rejected item shows the reason and a re-submission path.

BAT-081: A society with no configured requirements falls back to a default Mumbai checklist, not an empty screen.

BAT-082: A deal cannot be marked completed while a mandatory society-transfer item is pending, unless the acknowledgement is recorded.

BAT-083: A utility-transfer guide opens from the possession checklist without requiring a new login.

BAT-084: A post-possession grievance creates a trackable ticket with SLA and assigned owner.

BAT-085: The completion certificate is downloadable by both parties and records open items honestly.

### O. Company's own compliance documents (new section)

v1.0's document catalogue (50 types) covers owner, buyer, and transaction documents. v2.0 adds company-side compliance documents, because the company is now explicitly a registered agent.

| ID | Requirement | Priority |
| --- | --- | --- |
| BFR-086 | Company compliance vault. Store the company's RERA registration certificate, designated-person training certificate, annual compliance filings, professional-indemnity insurance (if held), and grievance-officer appointment. Each has an expiry and a reminder. | P0 |
| BFR-087 | Compliance dashboard. Admin sees a single dashboard of company compliance items with status, expiry, and owner. An expired mandatory item blocks new paid transactions. | P0 |
| BFR-088 | Audit-ready export. Compliance records and transaction records can be exported for a regulator or counsel request with a reason and a reviewer recorded. | P1 |

Acceptance (BAT-086 to BAT-088):

BAT-086: An expiring company RERA certificate triggers a reminder at 30 days and blocks new quotes after expiry.

BAT-087: The compliance dashboard shows every mandatory item with a clear red/amber/green status.

BAT-088: An export carries the requester, reason, date, and scope; it is logged.

### P. Amendments to existing v1.0 requirements

| v1.0 ID | Amendment | Reason |
| --- | --- | --- |
| BFR-005 | Replace "reactive review case" with "reactive + proactive risk score per BFR-065 to BFR-070". Keep appeal channel. | Broker elimination is the sponsor's primary goal; reactive-only is insufficient. |
| BFR-006 | Add: representative submissions require owner-side confirmation (BFR-073) and legal review (BFR-071). | Prevent broker side-door via representative route. |
| BFR-013 | Add: verification badges must show "company RERA registered" separately from owner/buyer verification. | Buyer must see the company's regulatory status. |
| BFR-014 | Add: quote display must include a plain-language statement that the company is a paid service and the owner is the payer. | Conflict-of-interest transparency. |
| BFR-010 | Add: publication gate now includes the broker-risk score (BFR-065) and the owner-contact independence check (BFR-068). | Proactive broker exclusion before publication. |
| Section 5.3 (Accepted sale to possession) | Add society-transfer sub-workflow (BFR-079 to BFR-082) between registration and completion. | Mumbai last-mile reality. |
| Section 6.4 (Privacy, legal profiles) | Add company's own RERA profile (BFR-062) and compliance vault (BFR-086). | Company is now explicitly an agent. |

### Q. New document types (extend v1.0 catalogue from 50 to 65)

Add to the v1.0 document catalogue:

| ID | Document | Provider | Gate | Notes |
| --- | --- | --- | --- | --- |
| D-051 | Company RERA registration certificate | Company | Internal / pre-launch | Expiry tracked |
| D-052 | Designated-person training certificate | Company | Internal / pre-launch | Expiry tracked |
| D-053 | Grievance-officer appointment letter | Company | Internal | — |
| D-054 | Professional-indemnity insurance (if held) | Company | Internal | Optional |
| D-055 | Annual compliance filing acknowledgement | Company | Internal | Annual |
| D-056 | Society share-certificate transfer form | Seller/Buyer | G6 (society transfer) | Society-specific |
| D-057 | Society no-dues certificate | Seller | G6 | Society-specific |
| D-058 | Society NOC for transfer | Society | G6 | Society-specific |
| D-059 | Society membership form | Buyer | G6 | Society-specific |
| D-060 | Buyer loan application form | Buyer | G2/G3 | Lender-specific |
| D-061 | Loan sanction letter | Buyer/Lender | G3 | Not a completion event |
| D-062 | Loan disbursement confirmation | Buyer/Lender | G4 | Not a completion event |
| D-063 | Utility transfer acknowledgement | Buyer | Post-possession | — |
| D-064 | Completion summary (issued by company) | Company | G6 | Downloadable |
| D-065 | Post-possession grievance record | Buyer/Seller | Post-possession | Trackable |

### R. New screens (extend v1.0 inventory from 62 to 78)

Add to the v1.0 screen inventory. IDs are placeholders; Codex should map to its own numbering.

| ID | Screen | Actor | Purpose |
| --- | --- | --- | --- |
| S-063 | Company compliance dashboard | Admin | Compliance status, expiry, block state |
| S-064 | Company compliance vault | Admin | Upload/view company documents |
| S-065 | Broker-risk review queue | Verification reviewer | Listings flagged by risk score |
| S-066 | Risk-factor detail | Verification reviewer | Show signals, evidence type, decision |
| S-067 | Appeal submission | Suspended user | Plain-language reason + appeal |
| S-068 | Appeal review | Operations manager | Decide appeal, record reason |
| S-069 | Owner-side confirmation | Owner | Confirm representative submission |
| S-070 | Representative mandate review | Legal reviewer | Confirm mandate/POA scope |
| S-071 | Loan eligibility calculator | Buyer | Indicative eligibility |
| S-072 | Lender comparison | Buyer | Rates, fees, disclosure |
| S-073 | Loan document readiness | Buyer | Lender-specific checklist |
| S-074 | Loan application tracker | Buyer | Status and outcome |
| S-075 | Society transfer checklist | Buyer/Seller | Per-society items and status |
| S-076 | Society configuration | Admin | Per-society requirements |
| S-077 | Utility transfer guide | Buyer | Post-possession steps |
| S-078 | Completion summary | Buyer/Seller | Downloadable certificate |

### S. New API operations (extend v1.0 core API)

Source target: 61 to 80 core operations. The 29 operations enumerated below require count reconciliation; see Document review notes.

| Module / operation count | API operation |
| --- | --- |
| Company compliance (5) | GET /company/compliance POST /company/compliance/{id}/upload GET /company/compliance/status POST /company/compliance/{id}/verify GET /company/compliance/export |
| Broker-risk (6) | POST /risk/score (internal, called at publication gate) GET /risk/queue GET /risk/{caseId} POST /risk/{caseId}/decision POST /risk/{caseId}/appeal POST /risk/{caseId}/appeal/decision |
| Representative controls (4) | POST /representative/mandate/review POST /representative/owner-confirm GET /representative/capacity POST /representative/capacity/override |
| Home loan (5) | POST /loan/eligibility GET /loan/lenders GET /loan/checklist/{lenderId} POST /loan/application GET /loan/application/{id} |
| Society transfer (4) | GET /society/{societyId}/requirements POST /society/transfer/{dealId}/checklist POST /society/transfer/{dealId}/item/{itemId}/status GET /society/transfer/{dealId}/status |
| Post-possession (3) | GET /post-possession/utility-guide POST /post-possession/grievance GET /post-possession/completion/{dealId} |
| Marketing governance (2) | GET /content/claims-policy POST /content/claims-check |

### T. Updated launch configuration register (extend v1.0 section 7.2)

Add to the pre-launch inputs the sponsor must supply:

1. Company legal name and MahaRERA agent registration number (or the date it will be obtained).

2. Designated person's training certificate.

3. Grievance officer name, contact, and appointment letter.

4. Professional-indemnity insurance status (if held).

5. Partner lender list with effective-dated rate configurations and referral-fee disclosure text.

6. Society configuration seed list for launch localities (default Mumbai checklist if empty).

7. Broker-risk score thresholds (initial values; calibrate from pilot).

8. Representative capacity limit (default 2).

9. Owner-side confirmation window (default 24 hours).

10. Property-history churn window (default 180 days).

11. Marketing claims policy version (must not claim "no brokerage").

### U. Updated build order (extend v1.0 section 7.1)

Add two work packages and amend two:

| Work package | Deliverable | Exit evidence |
| --- | --- | --- |
| G. Compliance and broker-exclusion (new) | Company RERA profile, compliance vault, risk scoring, contact-graph, representative controls, appeal workflow | A fake-owner listing cannot publish; a legitimate family passes; appeal is audited |
| H. Last-mile services (new) | Home loan facilitation, society transfer, post-possession support, completion summary | A resale completes with society-transfer status visible; a loan sanction does not mark completion; a post-possession grievance is tracked |
| A. Foundation (amended) | Add company compliance vault and risk-scoring foundation | Compliance status blocks new quotes when expired |
| D. Transaction and documents (amended) | Add society-transfer sub-workflow between registration and completion | A deal cannot complete with a pending mandatory society item without acknowledgement |

### V. Definition of complete — v2.0 additions

A production release now also requires:

Company RERA registration is live, displayed, and expiry-tracked.

Broker-risk scoring is running at the publication gate; the review queue is staffed.

Representative submissions require owner-side confirmation and legal review.

Home loan facilitation is configured with at least one partner lender and a referral-fee disclosure.

Society transfer workflow is live with a default Mumbai checklist and at least one society-specific configuration.

Post-possession grievance channel is live with SLA tracking.

Completion summary is downloadable.

Marketing copy has passed the claims-policy check (no "no brokerage" claim).

Conflict-of-interest disclosure appears before lender selection and before quote acceptance.

## Part IV — Reconciliation, evidence and source register

### Source counts and decisions

| Item | Reconciliation |
| --- | --- |
| Business requirements | BFR-001–061 + BFR-062–088 = 88 baseline IDs. v2 amendments to BFR-005,006,010,013,014 and sections 5.3/6.4 govern; add MOB-001–020 separately. |
| Document types | DOC-001–050 plus D-051–065 = 65 source references. Preserve all references, even if overlapping loan/society types map to one canonical definition; do not silently discard conditions or version rules. |
| Screens | UX-001–062 plus S-063–078 = 78 baseline references; add M-001–008 platform/support variants. Channel map in Part I. |
| API operations | v1 lists 61 core operations; v2 enumerates 29 (not 19), potential 90 before overlap. Actual contract must also include necessary mobile and full workflow operations. No fixed cap. |
| Other source scope | 20 DWF, G0–G6, 10 NFRs, 25 TAT scenarios; 51 technical stories referenced in v1. Companion technical backlog/CSV/OpenAPI unavailable in supplied uploads; preserve references and derive missing tickets, not fabricated originals. |
| Legal approval | Registration applicability, geography, professional involvement, society requirements, tax, lender/referral, fee amounts and privacy/retention require qualified approval. Draft source assertions do not establish actual compliance. |

### Acceptance reconciliation for addendum

| Source requirement | Acceptance evidence / mapping |
| --- | --- |
| BFR-065 | BAT-065, BAT-070; score runs at gate; high-risk case blocked until reviewed. |
| BFR-066 | BAT-066, BAT-070; signal resolution for legitimate family and reused contact, no automatic accusation. |
| BFR-067 | Engineering-derived BAT-E067: relist within configured churn window without recorded transfer routes to authority review; authorized legitimate resolution recorded. |
| BFR-068 | BAT-067; representative listing stays nonsearchable until independent owner confirmation. |
| BFR-069 | BAT-069; configured cap routes to manual review. |
| BFR-070 | BAT-068; reason, appeal SLA, independent reviewer and audit. |
| BFR-071 | Engineering-derived BAT-E071: legal reviewer must verify mandate scope/validity/property; uploaded-only or expired mandate blocks publication. |
| BFR-072 | Engineering-derived BAT-E072: capacity threshold, configured family/professional exception and recorded review. |
| BFR-073 | BAT-067 plus engineering-derived BAT-E073: owner notification, configured expiry, independent confirmation/retry; expired/unconfirmed blocked. |

BAT-E IDs are new engineering-derived tests, not source BATs. Preserve original BAT-065–070 text and map by meaning, not by identical number. All other source acceptance criteria retain their original IDs.

### Outstanding approvals and limitations

- Confirm repository state, PostgreSQL credentials and PostGIS availability; Angular/Node and Expo/React Native actual pinned versions; iOS macOS or approved EAS access; real device matrix; signed package IDs and developer accounts.
- Confirm final public brand/trademark and domain, legal company registration profile, approved launch geography, price/tax/fee and contract versions, providers and lender arrangements, privacy/retention policy, society templates, risk thresholds and staffing.
- No source companion CSV/OpenAPI/prototype was attached. Original visual boards are embedded in Word; Markdown retains source captions/locators. Original PDF has been transcribed into editable paragraphs/tables; formatting and page breaks differ from the source. Validate against source locators for split-table row continuations.

### Official technical reference register (checked 30 December 2026)

Expo SDK compatibility and stable versions — https://docs.expo.dev/versions/

Expo development builds — https://docs.expo.dev/develop/development-builds/introduction/

Expo build and signing — https://docs.expo.dev/build/

Expo Router — https://docs.expo.dev/router/introduction/

Verified app/universal links — https://docs.expo.dev/linking/overview/

Angular support matrix — https://angular.dev/reference/versions

Apple App Review Guidelines — https://developer.apple.com/app-store/review/guidelines/

Apple account deletion — https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/

Google Play account deletion — https://support.google.com/googleplay/android-developer/answer/13327111?hl=en

Google Play developer policy — https://support.google.com/googleplay/android-developer/answer/18977446?rd=1

Recheck current store, SDK, OS, signing and policy requirements at submission. No external account enrollment, payments, provider credentials, actual app builds or store submissions were performed in preparing this BRD.

---

# Part V — V3.1 Smart Discovery, Personalization & Immersive Property Experience

Version 3.1 | 30 December 2026 | 2027 product experience enhancement

## 1. Scope, authority and release decisions

**Product promise:** Find a home that matches your life. Direct-owner inventory, transparent costs, verified evidence and company-managed assistance remain the foundation. This amendment extends V3.0; it does not replace the original transaction lifecycle, document gates, 88 BFRs, 20 DWF controls, 65 document references, 86 screen/variant entries, 20 MOB requirements, 10 NFRs or 25 technical acceptance scenarios. Preserve all original IDs and P0/P1 obligations. Add SD-001–035 (requirements), SAT-SD-001–035 (acceptance) and SDUX-001–018 (screen extensions); use traceability aliases where an existing screen already serves the purpose. Counts are an inventory of this amendment, not a count of existing implementation or new physical pages.

| Tier | Release obligation | Capabilities |
| --- | --- | --- |
| A — Core enhancement | Required for enhanced joint MVP; complete in vertical slices alongside original MVP | Dynamic attribute manager, buy/rent discovery and owner sell/let onboarding, saved requirements, fair and explainable match, advanced filters, compare, costs, Trust Passport, alerts, owner insights, privacy and UX. |
| B — Immersive enhancement | Required for enhanced joint MVP on supported devices; feature availability is per listing | Real 360° panorama tours, video/reels, interactive floor plans, rules-based text search, locality/commute experience, shared shortlist, visit planning, move-in and inventory. Real capture, map data and platform validation prerequisites apply. |
| C — Approved roadmap candidates | Specify now; paid/external features need explicit activation and approval | Live video visits, AI interior staging, AR furniture placement, market price intelligence, extended voice/NLU, advanced demand analytics. No live claims or compulsory paid services until approved. |

A/B do not shrink V3.0. First standard resale E2E and rental acceptance continue in parallel. Advanced features must never block a basic compliant listing without media, a user who skips personalization, or a user on a low-end device. Tier C remains documented and traceable, not silently dropped; any decision to promote it to joint launch is recorded with costs, consent, dependencies and acceptance. No brokers, developer inventory aggregation, unapproved escrow, property consideration custody, internal wallet or automated loan approval introduced. Supported property types and service geography remain controlled by existing BRD configuration. New/under-construction and shared accommodation options are conditional on approved service profiles; do not open new business lines automatically.

## 2. Research basis and product discovery plan

These requirements combine sponsor feedback, the existing BRD and directional public market references checked on 30 December 2026. They are product hypotheses to validate, not quantified proof of demand or a complete historical Google search dataset. A full 2007–2026 Google Trends export has not been collected; do not invent rankings, absolute search volumes or guaranteed conversion uplift. Existing portals' filters are evidence of available functionality, not endorsement of all eligibility practices.

| Reference | Implication | Source |
| --- | --- | --- |
| FICCI–ANAROCK H1 2024 consumer sentiment survey | Budget, location, connectivity and social infrastructure matter; enable flexible budgets and lifestyle filters. | https://ficci.in/public/study_details/24138 |
| Magicbricks Mumbai rental search | Locality, price, BHK, furnishing and building are common discovery dimensions. | https://www.magicbricks.com/flats-for-rent-in-mumbai-pppfr |
| NoBroker Mumbai rental listings | Deposit, furnishing, unit configuration and tenancy terms deserve explicit rental fields. | https://www.nobroker.in/flats-for-rent-in-mumbai_mumbai |
| Zillow 3D Home / floor plans | Tours and linked floor plans are established product patterns; capture real property media. | https://www.zillow.com/3d-home/floor-plans/ |
| Google Trends methodology | Interest is sampled and normalized 0–100, not exact search counts. | https://support.google.com/trends/answer/4365533 |
| Pannellum / Marzipano | Candidate web panorama tools with hotspots and multi-scene navigation. Validate license, maintenance and compatibility. | https://pannellum.org/features/ ; https://www.marzipano.net/docs.html |

Research backlog: export reproducible India/Maharashtra/Mumbai-region Google Trends series where available for 2007–2026, using documented time windows, categories and anchor terms (property for rent, flats for sale, 1 BHK, furnished flat, deposit, near station, pet friendly, virtual tour). Do not compare independently normalized exports as absolute volume. Record sampling dates, geography, zero/low-volume handling and seasonality. Interview owners, tenants, buyers and RMs across approved service zones; review anonymized enquiry losses, visit cancellations and filter usage. Revisit seed weights quarterly using actual product evidence. Do not scrape private data or copy competitor interfaces/assets.

## 3. Customer journeys and information architecture

Guest: Buy or Rent → locality/pincode/map → results → optional preferences → compare/tour → enquiry or visit (sign-in only when necessary). Sell/Let is an owner listing entry, not a buyer inventory filter. Keep a clear owner CTA; selecting Sell must open existing owner onboarding or resume draft, with consent before creating records. No mandatory questionnaire to browse. Search context, scroll position and filters survive navigation, deep links and back gestures.

Buyer/tenant: choose requirements → mark Must have / Nice to have / No preference → see eligible listings and reasons → change filters → save requirement profile (opt-in) → receive new match / price alerts → share shortlist → book visit through existing CRM. Owner: existing ten stages with conditional fields → preview exactly what is public → confirm listing revision → staff verification → approved publication → owner insights, relevant enquiries and availability updates. Staff: review attribute rules, evidence and media → assist users → resolve conflicts → monitor aggregated demand. No staff assignment or authorization change from a UI context switch.

| Surface | UX requirement |
| --- | --- |
| Consumer desktop | Simple hero Buy/Rent and Sell/Let entry; results with 250–300px left filter rail, sticky search, active chips, count, sort, grid/list and optional map split; collapse rail on narrow layouts. Keep result card images, price, BHK, area, furnishing, verified facts and available 360 badges. |
| Consumer mobile web | Sticky search summary, horizontal quick chips, filter drawer/bottom sheet with Apply (result count), Clear, accessible focus return and no horizontal overflow; full-screen map/gallery. |
| React Native Android/iOS | Native stacks, buyer tabs Discover/Saved/Workspace/Account; owner Overview/Properties/Tasks/Account. Native filter sheet, safe areas, responsive gestures, keyboard handling, platform back, haptic feedback where appropriate, no WebView business shell. |
| Staff web | Collapsible grouped navigation; attribute manager, media review, evidence freshness, demand/owner insights and existing CRM queues; medium controls, contextual panels and assigned staff scope. |
| Shared | Existing teal/ivory visual identity, typography and tokens; medium controls (web 40–48px, staff 36–40px, mobile ~48dp accessible targets), meaningful skeletons, errors, loading and no results recovery. No new UI framework by default. Dark mode/localization beyond approved baseline require separate approval; support extensible tokens/copy. |

Filter UX: separate common, buy-only, rent-only and optional advanced groups. OR within a multi-select attribute; AND across independent attributes; numeric ranges inclusive; distinguish unknown/not applicable from false. Apply changes in one request on mobile; debounce desktop changes, cancel stale requests, preserve URL-safe public filters and use stable pagination. Show result count and facet counts from the same eligible dataset (self-excluding facets where useful), clear one/all filters, and suggest explicitly relaxed alternatives; never silently relax a must-have. Private requirement profiles, precise destinations and identity details must not appear in URLs or share links.

## 4. Dynamic property and customer requirement catalogue

The following is the initial seed catalogue, not a hardcoded UI enum list. In each row, owner provides applicable facts; buyer/tenant chooses desired values or range; staff verifies evidence where relevant. B = Buy, R = Rent, O = Owner sell/let capture; facts exposed publicly only via approved listing revision and safe projection. Unknown values use explicit null/unknown; no default yes. Core authoritative fields such as price, location, listing type, ownership, authorization, occupancy and contractual terms remain strongly typed; dynamic attributes supplement them, not duplicate them. Values are versioned, configurable and localized. All property types depend on service eligibility.

| Group / applicability | Owner facts or terms to collect | Search/filter and matching control |
| --- | --- | --- |
| Transaction and location · B/R/O | Sale/lease, approved zone, locality, pincode, society/building (private exact unit), approximate public geolocation | Buy/Rent, locality multi-select, radius/map bounds; no exact private coordinates |
| Property type · B/R/O | Apartment, independent house, villa, approved other type | Multi-select type; conditional fields |
| Configuration · B/R/O | 1 RK, 1/2/3/4+ BHK, bedrooms, bathrooms, balconies, study, kitchen type | BHK chips, min bedrooms/bathrooms, balcony/study |
| Area · B/R/O | Carpet area, built-up/super built-up separately labeled, unit, evidence source | Carpet area range; compare like-for-like; normalized units |
| Price · B/O | Asking price in paise, negotiable, maintenance, known charges, possession timing | Min/max purchase budget; negotiable; total cost view |
| Rent · R/O | Monthly rent, deposit, maintenance included/excluded, advance rent, fee payer, negotiable | Rent/deposit ranges; included maintenance; move-in cost |
| Property status · B/O | Resale/ready, occupied/vacant, approved construction status only; possession date | Ready/available status and possession timeline |
| Building · B/R/O | Floor, total floors, lift, property age, orientation, condition, renovation | Floor range, lift, age, condition, facing if user chooses |
| Furnishing · B/R/O | Unfurnished/semi/full; actual furniture and appliances list | Furnishing chips; bed, wardrobe, AC, fridge, washer, stove, water heater |
| Parking and access · B/R/O | Car/two-wheeler, reserved/open, EV charging, accessible access | Parking type/count, EV charging, step-free entry |
| Utilities · B/R/O | Water timing, power backup, gas, internet readiness, metering | Water/power/internet/gas filters, WFH needs |
| Society amenities · B/R/O | Security, CCTV common area, gym, pool, garden, play area, clubhouse, visitor parking | Multi-select amenities; no guarantee beyond verified/declared source |
| Accessibility · B/R/O | Lift dimensions if known, ramps, step-free access, accessible bathroom, doorway widths | Feature-based accessible home filter; do not infer disability |
| Lifestyle · B/R/O | Balcony, ventilation, daylight, view, quietness (declared/source), nearby parks | Feature preferences, optional subjective labels with source |
| Commute · B/R | Nearby station/metro/bus, user-selected destinations, distance/time provider metadata | Max travel time, mode, departure time; route estimate not guarantee |
| Social infrastructure · B/R | Schools, hospitals, groceries, parks, workplace hubs from approved source | Distance/radius; user chooses POI categories |
| Rental arrangement · R/O | Entire unit, private room/shared accommodation only if approved; max occupants, shared facilities, owner occupied | Arrangement, number of occupants, private bathroom, sharing amenities |
| Rental terms · R/O | Minimum/maximum lease, lock-in, notice, renewal, deposit refund policy, escalation, move-in/out dates | Duration, lock-in/no lock-in, flexible date, notice and deposit preferences |
| Rental use rules · R/O | Pets and species/count limits, smoking policy, permitted residential use, documented society rules | Pet friendly, smoke-free, allowed residential use; non-discriminatory and reviewed |
| Inventory · R/O | Furniture/appliance condition, meter readings, key count, dated photos, agreed repair responsibility | Inventory available; move-in/out checklist, not public private evidence |
| Owner visit availability · B/R/O | Time windows, access approval, field staff constraints | Eligible slot search, multi-visit planner; not public exact access/key details |
| Purchase readiness · B/O | Indicative loan assistance, evidence availability, price negotiability, intended timeline | Loan assistance wanted, ready to move, evidence indicators; no loan sanction claims |
| Buyer funding preferences · B | Cash/finance/undecided, optional down payment/EMI range, timing | Private profile; never rank by wealth proxy or disclose funding unless consent + need |
| Trust and media · B/R/O | Approved images, video, floor plan, panorama, evidence status and freshness | Has 360, has video, has floor plan, specific verified evidence; not blanket guarantee |
| Shared living privacy · R/O conditional | Optional room-sharing privacy needs, shared bathroom/bedroom and occupancy arrangements | User-initiated privacy preference only after policy approval; never apply to entire-home eligibility |
| Seller/landlord service · O | Expected timeline, contact windows, offer preferences, preferred service package, availability/reconfirmation | Private owner workspace; never expose contact or private financial details |

## 5. Owner onboarding, fair access and privacy policy

Keep the ten-stage V3.0 wizard. Integrate location/service eligibility at stage 2; property facts and dynamic applicable attributes at stage 3; authority/co-owner/representative at stage 4; sale price or rental terms/availability/occupancy at stage 5; approved photographs, floor plan, panorama and videos at stage 6; conditional evidence at stage 7; quote/mandate at stage 8; exact public preview and revision approval at stage 9; review/publication status at stage 10. Existing server-side draft, If-Match revision and cross-device continuity apply to all new fields. Reconfirm stale facts and require review for material published changes. Owner can skip optional immersive content; no fabricated placeholders as actual media.

Do not create blanket entire-home filters for married/unmarried, women/men, bachelors/families, religion, caste, ethnicity, nationality or other protected/sensitive traits; do not collect those traits for ranking, automatic exclusion, owner enquiry scoring or proxies. This is a product fairness rule, not a claim about all applicable Indian housing law. Replace household labels with neutral factual occupancy count, bedrooms, privacy, lease term, pets, smoking, accessibility and property-use needs. Family, student and professional user journeys may be supported through their actual housing needs, not identity-based acceptance. Shared-room intimate privacy needs (e.g., same-gender sharing requested by the person who will share) require explicit opt-in, narrowly scoped review, documented policy and legal approval before enabling; do not infer, expose or apply to entire-home properties. Default disabled. Owner requests that conflict with policy are not published and are referred to authorized review; give reasons and appeal/support route. Do not expose salary, employer, relationship status or verification documents in public listings or scoring. Required identity/contractual evidence stays in existing restricted workflows.

Guest preferences remain session-local and non-sensitive; signed-in profiles use explicit consent and are editable/deletable across devices. Support multiple named requirements, e.g., Rent near office and Buy for self-use; do not silently merge. Owner sees a minimal enquiry compatibility summary and applicable disclosed terms only, not buyer's private search history. Store only necessary data; purge or anonymize under approved retention, deletion and legal holds. No device fingerprinting, background location collection or tracking without purpose and consent.

## 6. Admin Dynamic Property Attribute Manager

Use existing Configuration module and Catalogue consumer projection. Define stable immutable attribute keys, versioned definitions and options. Fields: display label/help/translation key; group; data type (boolean, single enum, multi enum, integer, decimal, money, date, range, short text); unit; applicability by transaction, property type, zone/profile; required/optional; display order; public/private classification; searchable/facetable; matching eligibility and bounded weight; allowed values, min/max and validation; owner declaration vs verified evidence; effective dates; status; created/reviewed by and audit. Never allow arbitrary scripts, SQL, expressions or unsafe HTML in admin definitions. For conditional display use a small allowlisted typed rule grammar (AND/OR, equality/inclusion, numeric range) with cycle detection; server evaluates same rules as clients. Reject sensitive attributes and proxies in searchable/matchable flags at policy layer, not merely admin UI.

Lifecycle: Draft → review by separately authorized approver → Published effective version → Retired. Preview owner and consumer rendering before publish. Preserve older values/revisions; no destructive type/key changes, retire/replace and migrate explicitly. Define option codes immutable; display labels editable in new version. Unknown option/version results in safe validation error and metadata refresh. New required fields do not retroactively invalidate approved listings until explicit reconfirmation/review policy. Cache public schema with ETag; never expose private definitions or policy internals. Admin audit includes before/after, actor, reason and effective dates. Seed standard attributes idempotently from reviewed configuration, no broad arbitrary custom attributes automatically searchable.

## 7. Smart Match engine and search behavior

No paid LLM required. Use server-side deterministic matching in existing Catalogue query layer with Configuration versioned weights. First apply eligible published inventory, current availability, approved geography, authorization and explicit hard requirements; never show hidden drafts, restricted exact addresses or rejected media. User chooses Must have / Nice to have / No preference. Unknown hard fact is not a match; show an optional separate Needs confirmation group only if user explicitly requests it. Never treat unknown as yes, or lower a hard requirement without consent. Do not use personal protected traits, proxies, hidden payment incentives or owner discriminatory criteria.

For each active soft criterion i, set a configurable weight w_i ≥ 0 and match m_i in [0,1] from a documented comparison function (enum equality, overlap, bounded numeric tolerance, distance decay). Unknown = 0 contribution; show separately. Score = round(100 × sum(w_i × m_i) / sum(w_i)) only when positive weights and adequate known evidence; coverage = sum(weights of known facts) / sum(active weights). Proposed display threshold 60% coverage, tunable with approved rules. Below threshold display Insufficient information rather than a confident percentage. No preferences → no score, default relevant sorting. A score is a requirement fit, not a quality, safety, investment return or legal rating. Same version/profile/listing revision returns same score. Show top matched reasons, mismatches, unknowns, last updated and weight-version reference internally. Tie-break by relevance, freshness and stable listing ID. Do not expose the private profile in shared output.

Example (illustrative): budget 30, location 25, BHK 20, pets 15, parking 10. If first three and parking match, pet policy unknown, score 85%, coverage 85%; if pet-friendly is Must have, exclude from eligible results regardless of score. If all weights zero, omit score. Staff can explain a result using safe facts; no secret ranking override. Evaluate false positives/negatives and group fairness with synthetic scenarios, not real sensitive profiling. Keep explicit sort by price/newest/distance separate from personalized score and disclose sponsored ranking if ever introduced under separate approval.

## 8. Immersive media: JioGhar 360°, reels and floor plans

360 tours use genuine captured spherical/equirectangular panoramas (typically 2:1), stitched by approved camera/software, or approved cubemap format. An ordinary flat photo must never be called 360. Owner or authorized field staff captures room-by-room; record listing/revision, room labels, capture date, consent and source. Allow upload/resume, processing progress, thumbnail, scene order, yaw/pitch/field-of-view, hotspot linking, optional gyroscope (opt-in), keyboard/touch controls, full-screen exit, reduced-motion fallback and static photo gallery. Hotspot target must belong to the same approved tour. Floor plan links scenes to normalized x/y coordinates, orientation and dimensions only if measured and source-labeled; conceptual layouts labeled not to scale. Do not advertise measurement-grade 3D or dollhouse from panoramas alone. True 3D reconstruction is a separate optional capability needing validation.

Media state: Draft → Quarantined → Scan/processing → Review → Approved → Published or Rejected/Withdrawn. Store private originals in approved storage, derive sanitized thumbnails and tiles, strip sensitive EXIF/GPS, blur faces, IDs, personal possessions, mail, unit numbers, security/access details; reviewer verifies all scenes and plans, not just one photo. Bind published tour manifest to approved listing revision and consent. Withdraw/unpublish revokes public media and invalidates CDN/cache as practicable; public projections omit private originals and signed private-document URLs. Validate MIME, signatures, size, decoded dimensions, archive/decompression limits, upload ownership, safe content, rate limits, signed scoped uploads and downloads. Process media asynchronously through Worker/outbox with idempotent jobs and retry; no remote URL fetching from untrusted input. Keep approved public derivatives segregated from private evidence. Retention and deletion follow V3.0.

Web candidate: evaluate Pannellum or Marzipano using real test panoramas; lazy-load viewer only on demand and use multi-resolution tiles on low bandwidth. Native: evaluate SDK-compatible native GL/graphics viewer on Android and iOS; preserve Expo Router and no WebView business shell. Use platform-native gesture handling, orientation permission, memory bounds, texture-size checks and teardown. If a safe performant viewer is unavailable, provide photos/video and explicitly mark 360 unsupported; complete both device tests before claiming joint acceptance. No mandatory paid Matterport subscription or camera; actual camera/capture, storage and bandwidth costs may exist. Make data-saver behavior defer large tours/maps; do not autoplay video with sound or preload all scenes.

Short property reels: approved 15–60s clips as a starting policy, portrait or landscape, captions/transcript where meaningful, poster image, user-initiated playback, adaptive quality, mute, pause off-screen, share verified listing link. Show actual property, capture date and availability; no fabricated footage, unsafe personally identifying content or unlicensed audio. Staff video walkthrough uses the same media review. Floor plan viewer offers zoom, labels, room navigation and accessible room list. Any live video visit is Tier C, scheduled with consent, scoped access, no default recording, provider cost/retention approval and fallback to physical visit.

## 9. Cost transparency and locality intelligence

Rental calculator: monthly recurring = rent + separately payable maintenance + known recurring charges; initial payable = advance rent due at move-in + refundable deposit + payable maintenance for initial period (if not included) + quoted one-time company fee + applicable disclosed agreement/other charges/taxes. Label refundable deposit separately and avoid double-counting included maintenance, prepaid rent and fee taxes. Unknown charges remain unknown, not zero; show assumptions and quote timestamp. Buyer calculator: asking price, approved service fee/tax, estimated registration/stamp charges from approved effective-dated configuration, down payment, finance principal and EMI estimate, recurring maintenance. EMI formula P*r*(1+r)^n/((1+r)^n-1), r monthly rate, n months; zero-rate = P/n; validate inputs and ranges. Compare acquisition total separately from financing cost; no automatic loan sanction, legal/tax guarantee or property consideration checkout. Final authoritative amounts remain existing Billing/quote workflow and reviewed legal configuration. All server money integer paise, currency INR; client formatting Indian grouping, dates/IST consistent, no floating-money persistence.

Locality intelligence: approved maps/POI/routing provider adapter, public approximate position only; user picks destinations and transport mode/time, receives estimated distance/duration with source, timestamp, traffic assumptions and confidence. PostGIS for permitted geo queries; spatial index and radius/bounds; no straight-line distance mislabeled as commute. If routing provider/key unavailable, show clearly labeled approximate distance or unavailable, not fabricated times. Never publish exact home unit, buyer workplace address or private commute profile. Provider terms, attribution, cache limits, consent, budgets, rate limits and map licensing reviewed before live use. School, hospital, railway, metro, grocery, parks and work hubs are factual proximity features; no subjective safety/demographic ranking or redlining. Price intelligence Tier C: use lawful comparable data, sample count, date window, geography, size/type and confidence; suppress insufficient samples, distinguish asking vs transacted price; no appraisal or guaranteed price.

## 10. Natural language, alerts, collaboration and lifecycle extras

Text search: start with deterministic English/Hindi/Hinglish vocabulary and aliases, locality/pincode resolution, buy/rent intent, BHK, money units (k/hazaar/lakh/crore), amenities, dates and negation. Parse into editable typed chips; ask for clarification via UI if ambiguous; never silently choose conflicting filters or execute text as SQL. Example: Panvel mein 25 hazaar tak 2 BHK rent, parking → Rent, Panvel, max 2,500,000 paise/month, 2 BHK, parking. Voice is opt-in device speech-to-text or approved provider; no background mic, show transcript and confirm parsed filters, retain no raw recording by default. Unsupported language or voice falls back to text. Extended AI/NLU requires separate provider/security/cost approval; never send private docs or profiles without purpose and consent.

Saved search alerts: opt-in per profile/channel and frequency; new eligible listing, changed availability, price drop, relevant new match. Outbox deduplication key includes profile/listing/revision/event; suppress withdrawn listings and stale events, respect quiet hours, unsubscribe and account deletion. No sensitive content in push payload; reauthorize deep links. Shared shortlist: invite via scoped expiring link or account membership, viewer/editor roles, owner revoke, comments with moderation, no private addresses/docs/requirement details by default. Do not grant deal/transaction access. Smart visit planner: user selects shortlisted properties, server checks owner/staff availability, travel buffers and existing hold/atomic booking rules; show route estimates and individual booking confirmation, no implied multi-slot guarantee.

Move-in/out checklist: reuse existing handover, rental inventory, meter readings, keys, utilities, society, repairs and photos, named responsible party/due date/evidence and acknowledgment; integrate rental renewal/exit and grievance workflows. No new unsupported custody or completion bypass. Owner insights: views, saves, enquiries, visits, offers and conversion by own listing, counts deduped with clear date range and freshness; no identities or private buyer preferences except approved CRM disclosure. Staff demand insights: aggregates by locality, budget band, BHK, amenity and unmet demand, minimum cohort threshold (proposed 10, subject privacy approval), suppress sparse cells, no reidentification or exports of profiles. Advanced predictive analytics is Tier C.

AI interior visualization/AR Tier C: optional approved original photo → separately labeled synthetic design inspiration, never replace verified images or change structural facts, dimensions, windows, defects or actual furnishing claims. Keep original and synthetic media separated; consent, rights, moderation, provider retention, cost ceiling and delete/revoke. AR furniture placement uses approximate user-controlled scale, no measurement guarantee; platform permission and fallbacks. No automatic paid AI call in core search. Digital property history reuses existing revision, document and deal timeline with authorization, never public ownership history or legal title assurance.

## 11. Property Trust Passport

Public summary shows discrete evidence status and recency, not a blanket verified property guarantee. Derive from existing verification/document/risk workflow: owner identity reviewed; ownership/authority evidence reviewed; approved media; listing availability reconfirmed; broker-exclusion review complete; applicable legal review separately pending/completed/restricted. Show only policy-approved public indicators, source type and last reviewed date, never evidence files, names of private parties, risk score, reasons for investigations, exact unit, or internal reviewer notes. Status vocabulary: owner declared, review pending, reviewed/approved for stated purpose, expired/reconfirmation needed, not available; distinguish legal review from listing publication. Actual G0–G6 gates remain authoritative; passport projection cannot approve or bypass any gate. On revision, expiry, revocation or withdrawal, invalidate stale public indicators and alerts. Staff detail remains scoped and auditable. Marketing language and disclaimers subject to company compliance and approved claims policy.

## 12. Business requirement and acceptance catalogue

Each SD requirement below is paired with its SAT-SD acceptance ID using the same suffix. Baseline IDs are retained and supplemented via functional anchors; the agent must reconcile exact original BFR/UX/MOB IDs from Parts I–IV into REQUIREMENT_TRACEABILITY.md rather than inventing exact links. A/B required under the release decisions in section 1; C approval-gated. Test both allowed and denied outcomes on applicable channels using actual persisted records.

| ID / tier | Requirement / baseline functional anchor | Acceptance (SAT-SD same suffix) |
| --- | --- | --- |
| SD-001 A | Intent-aware search and Sell/Let owner routing; discovery/owner intake | Guest searches Buy/Rent; Sell opens authorized owner wizard; no draft created without action. |
| SD-002 A | Dynamic definitions/versioned options; configuration | Draft definition invisible until separate approval; compatible clients render same published version. |
| SD-003 A | Conditional listing attributes; owner wizard | Rent-specific terms shown only when applicable; server rejects omitted mandatory or invalid options. |
| SD-004 A | Neutral occupancy and rental policies; authority/consent | Entire-home sensitive exclusion rejected; legitimate neutral occupancy/lease rules work. |
| SD-005 A | Saved requirements/profile management; buyer requirements | Save two profiles on web; reopen on Android/iOS; edit/delete persists and isolates accounts. |
| SD-006 A | Desktop filter rail and mobile filter sheet; discovery | Facets/counts, clear, sort, URL-safe restore and back scroll work across viewports. |
| SD-007 A | Typed faceted search; catalogue | OR/AND/range/null semantics and pagination correct; unpublished or withdrawn listing absent. |
| SD-008 A | Must-have vs nice-to-have and unknown handling; matching | Hard unmet/unknown excluded; user explicitly relaxes and sees separate alternatives. |
| SD-009 A | Deterministic weighted match; discovery | Fixed profile/version gives same score; unknown coverage, zero weights and ties handled. |
| SD-010 A | Match explanations and fair ranking; privacy | Reasons reflect facts; no protected traits or sensitive profile leaks in ranking or payloads. |
| SD-011 A | Smart compare; discovery | Compare current eligible listings with consistent units, costs, unknown values and media. |
| SD-012 A | Rental true cost; fee/quote | Deposit separated, included maintenance not doubled, missing charges flagged; verified arithmetic. |
| SD-013 A | Buyer total cost and EMI; loan/fee | Zero-rate/invalid inputs tested; taxes labeled estimates; no sanction or checkout of property price. |
| SD-014 A | Trust Passport; G0–G6/claims | Indicators derive from approved evidence; expiry/revision removes stale badge; no private docs. |
| SD-015 A | New match and price alerts; communications | Consent, dedupe, frequency, opt-out and withdrawn listing suppression verified. |
| SD-016 A | Owner insights; reporting | Only own authorized listing aggregates; duplicate event not inflated; no buyer private history. |
| SD-017 B | 360 capture and scene manifest; listing media | Real panorama upload with room labels/date; flat image cannot publish as verified 360. |
| SD-018 B | Media scan, review and sanitization; documents/privacy | Unapproved scene hidden; unauthorized upload denied; withdrawal invalidates published access. |
| SD-019 B | Panorama viewer web/native; MOB media | Navigate scenes, zoom, full-screen, optional gyro; unsupported viewer offers honest fallback; device proof. |
| SD-020 B | Floor plan and hotspots; gallery | Scene positions correct, measured vs conceptual labeled; no external/invalid hotspot target. |
| SD-021 B | Property video/reels; approved media | Approved video plays with captions/poster, off-screen pause and reduced data mode; rejected video hidden. |
| SD-022 B | Locality and POI discovery; maps | Approved source/distance shown, approximate coordinates, attribution and no private unit leak. |
| SD-023 B | Commute search; spatial discovery | Route mode/time estimate and timestamp; provider outage fallback not mislabeled as travel time. |
| SD-024 B | Rule-based natural-language search; discovery | English/Hindi/Hinglish example parses correctly; ambiguity/negation confirmed; chips editable. |
| SD-025 B | Shared shortlist; saved properties | Invite/edit/revoke enforced; unauthorized link rejected; no deal/document privilege granted. |
| SD-026 B | Multi-visit planner; CRM/Visits | Plan respects buffers/holds; concurrent slot competition yields one confirmed booking. |
| SD-027 B | Move-in/out and inventory; handover/rental | Condition evidence, acknowledgments and tasks persist; no bypass of completion gates. |
| SD-028 B | Data saver and graceful fallbacks; MOB/NFR | Deferred media/maps, no crash on memory/permission failure; basic search and listing usable. |
| SD-029 B | Aggregated demand insights; reporting/privacy | Sparse cells suppressed, scoped aggregates only, no raw profiles export. |
| SD-030 C | Live video visit; Visits | Approved provider, consent, expiring access, no default recording; physical fallback. |
| SD-031 C | AI virtual staging; media | Original intact, synthetic labeled, moderation and deletion verified; no fake property evidence. |
| SD-032 C | AR furniture placement; media/MOB | Optional platform support, permission, approximate scale, fallback and no measurement claim. |
| SD-033 C | Price intelligence; reporting | Source/date/sample/confidence shown; insufficient data suppresses output; not appraisal. |
| SD-034 C | Extended voice/NLU; discovery | Opt-in transcript confirmation, no raw audio retention by default, provider budget and safe fallback. |
| SD-035 A | Cross-channel revision/security/accessibility; MOB/NFR | Web/Android/iOS use same API/version, stale saves 412, logout clears cache, denied access and accessible controls tested. |

## 13. Screen inventory and premium interaction specification

C = consumer Angular web, Android and iOS; S = authorized staff Angular web. These 18 identifiers are new screen/variant references, not a requirement to duplicate 18 existing routes. Map to original UX/S/M screens when applicable; retain all original 86 entries. Provide route/component, channel, visual/functional/integration status and screenshot/test evidence. For each screen include initial, loading, empty, success, validation, error, denied, offline/retry and session recovery states as applicable. Preserve real server state and do not fake inventory or verification.

| ID / channels | Screen or variant | Essential content / actions |
| --- | --- | --- |
| SDUX-001 C | Discovery intent | Buy/Rent search, locality, pincode, Sell/Let CTA, optional preference entry |
| SDUX-002 C | Advanced results | Desktop left rail, mobile bottom sheet, facets, chips, sort, map/grid/list |
| SDUX-003 C | Requirements wizard | Intent, area/budget, living needs, must/nice, skip, save |
| SDUX-004 C | Requirement profiles | Multiple profiles, edit/delete, alert preferences, consent |
| SDUX-005 C | Match explanation | Score/coverage, matched/missing/unknown facts, relax explicitly |
| SDUX-006 C | Smart compare | Side-by-side price/area/terms/amenities/evidence; responsive comparison |
| SDUX-007 C | Property detail media | Gallery, floor plan, 360 entry, reels, capture date, approved media only |
| SDUX-008 C | 360 viewer | Room selector, hotspots, touch/keyboard, full-screen, fallback |
| SDUX-009 C | Floor plan viewer | Zoom, room list, hotspot map, provenance/scale labels |
| SDUX-010 C | True cost calculator | Rent/move-in or purchase/EMI breakdown, assumptions, quote CTA |
| SDUX-011 C | Trust Passport | Evidence-specific status, freshness, disclaimer and support |
| SDUX-012 C | Owner dynamic wizard | Conditional property facts, rental terms, media upload, public preview |
| SDUX-013 S | Attribute configuration | Definition editor, version preview, policy validation, independent publish |
| SDUX-014 S | Media review | Scan/processing queue, panorama scene review, corrections, approval/revoke |
| SDUX-015 C | Locality/commute and text search | Map, POI, time/mode, parsed chips, data-source/availability |
| SDUX-016 C | Shared shortlist / visit planner | Members, compare, planned visits, holds, confirmation |
| SDUX-017 C/S | Owner/demand insights and alerts | Own listing metrics, staff privacy-safe aggregates, notifications |
| SDUX-018 C/S | Move-in/out and advanced media variants | Reuse handover/inventory; gated video/AI/AR/price features with honest disabled states |

Design specification: premium teal anchor, warm ivory canvas, charcoal text, real photography, medium-density controls, restrained gold decorative accent, accessible contrast and focus, consistent existing token system. Desktop results target a clear filter rail and spacious media-led cards; mobile use compact cards, sticky actions, native bottom sheets, optional map and smooth back navigation. Screen-reader labels, keyboard access, font scaling, reduced motion and 44–48px/dp accessible targets where appropriate. No generic CRUD templates, giant controls or unnecessary heavy motion. Target existing NFRs, measure representative release builds; no claim of 60 FPS or performance without profiling. Capture before/after where devices available, track visual approval separately. No mandatory new Storybook/token pipeline or dependency unless justified. Do not block development on unavailable iOS device; acceptance remains pending.

## 14. Data model, EF Core and migration contract

Engineering-derived candidate logical entities below must be reconciled against existing repository, DbContexts, migrations, TABLE_INVENTORY.md and BRD. Reuse existing listing revisions, MediaAsset, BuyerRequirement, Consent, notifications, visits, audit, outbox, billing and handover tables; do not blindly create a new table for each row. No new module unless justified ADR. Store server-authoritative facts and typed values; flexible metadata never replaces financial, legal or authorization invariants. UUID identifiers; INR paise BIGINT with checks; UTC timestamps; explicit date-only contractual fields; normalized area unit; optimistic version; audit actor and policy version. Use JSONB only for bounded validated snapshots/config, with indexed typed search projections for high-volume facets.

| Existing module / schema | Candidate persistence responsibilities | Constraints and indexes |
| --- | --- | --- |
| Configuration / configuration | AttributeDefinition, DefinitionVersion, Option, Applicability, MatchPolicyVersion, approved policy/feature configuration | Unique stable key and version; effective date overlap prevention; allowed types/options; independent review audit |
| Catalogue / catalogue | Reuse Property, Listing, ListingRevision, MediaAsset, BuyerRequirement; extend typed property values, rental terms, requirement preferences, approved public search projection | FK listing revision/definition version, unique listing+attribute+option where applicable, checks on amounts/area, B-tree on published status/type/zone/price, GIN where justified, PostGIS GiST |
| Catalogue / catalogue | Tour manifest, scenes, hotspots, floor plan links, approved video metadata (reuse MediaAsset and review infrastructure) | Same listing/revision FK, valid scene targets, one current published manifest per revision, unique scene order, status/version, dimensions/size bounds |
| Catalogue / catalogue | SharedShortlist, membership/invite, items and optional comments; saved search config | Unique membership/item, hashed expiring invite, revocation, owner/role scope, stable pagination |
| Identity / identity | Existing user account, consent, preferences and deletion | Purpose-specific consent version, user-scoped access, retention and cache purge |
| Verification/Documents | Existing evidence review, grant and G0–G6 state; Trust Passport projection; approved-media review audit | No duplicated legal source of truth; revision binding, expiry/revocation and scoped reviewer access |
| Communications / communications | Saved-search subscriptions, alert events/delivery through existing notifications/outbox | Unique dedupe key, opt-in status, quiet hours, retries and delivery audit |
| Visits/CRM | Reuse slot holds, assignments, availability, visit plan link where needed, enquiry compatibility summary | Atomic overlap protection, idempotency, resource/assignment checks; no new reservation bypass |
| Reporting | Privacy-safe event/aggregate read models in approved existing persistence, own-listing insights | Event dedupe, date/listing index, cohort suppression and retention; no raw sensitive profile analytics |
| Billing/Deals/Support | Reuse quotes, invoices, legal and handover inventory/workspace; cost estimates separate from authoritative invoice | Existing transaction invariants; no property funds or auto-completion from calculator |

Query architecture: build approved public read projection from current published revision and verified status; update atomically or through idempotent outbox with lag monitoring and eligibility recheck on read. Use parameterized EF queries, allowlisted filter/sort keys, limits on query complexity, stable cursor and facet aggregation; benchmark real PostgreSQL with representative data before adding search engine/cache. Geospatial queries require verified PostGIS or explicitly labeled nonspatial fallback; no Docker. No broad EAV string comparisons for money/area. Store historical versions only as retention allows; migration backfills mark unknown and never invent values.

Migration workflow: inspect actual 11 module contexts, applied history and generated scripts; verify tables/schema/permissions as application role. Generate incremental EF migration per affected module and globally ordered SQL from migrations (next number based on current register, not assumed 0030). Keep prior applied migrations/scripts untouched. Update EXECUTION_ORDER, MIGRATION_REGISTER, DATABASE_CHANGELOG, DATABASE_ERD, TABLE_INVENTORY and final read-only validation. Developer executes SQL manually on jioghar_dev; no auto-migrate, destructive reset or additional DB without approval. Development tests use non-destructive dedicated fixtures or explicit isolated test database later. Never expose database credentials or put them into frontend. Local .NET User Secrets and current API/Worker configuration remain authoritative.

## 15. API and cross-platform contracts

Proposed operations below are engineering-derived route intents, not claims about existing endpoints. Reuse equivalent routes in contracts/openapi/jioghar-v1.yaml, document actual DTOs and errors in API_HANDOFF.md; avoid duplicate endpoints. Version metadata and listing drafts with ETag/If-Match; state-changing requests use web CSRF or verified native bearer/session, resource authorization and idempotency where applicable. Use ProblemDetails, 400/422 invalid filters, 401/403 unauthorized, 404 masked resource, 409 business conflict, 412 stale version, 429 limits, 503 provider unavailable. Public queries return approved projections only. No direct DB access from frontend.

| Proposed operation under /api/v1 | Access | Contract intent |
| --- | --- | --- |
| GET /catalogue/attribute-definitions | Public scoped | intent/type/zone, effective version, public controls/options, ETag |
| GET/POST /configuration/property-attributes; PUT /{id}/draft; POST /{id}/publish | Authorized admin/reviewer | Typed definition, policy validation, independent publish, version/audit |
| GET /catalogue/search (or existing search) | Public | intent, locality, public typed filters, sort, cursor, page size; eligible cards, facets, counts |
| GET /catalogue/listings/{id} (reuse) | Public | Approved property facts, media capabilities, safe trust/cost summary |
| GET/POST /catalogue/requirements; PUT/DELETE /{id} (reuse) | Account owner | Named profile, typed criteria, importance, version, alert consent |
| POST /catalogue/matches | Account or transient guest | Profile ref or transient neutral criteria; eligible results, score/coverage/reasons; no PII echo |
| GET /catalogue/compare | Public or scoped | Eligible listing IDs, aligned attributes/units/unknowns |
| PUT /listings/{id}/draft (reuse) | Owner/authorized rep | Revision-specific values, rental terms, If-Match, validated stage |
| POST /listings/{id}/media/uploads; GET /{uploadId}/status | Scoped owner/staff | Type, size, checksum, upload grant, scan/processing state |
| POST/PUT /listings/{id}/tours; POST /{tourId}/review | Scoped owner/reviewer | Manifest, room scenes, hotspots, revision, review decision/reason |
| GET /catalogue/listings/{id}/tour; /floor-plan; /media | Public approved | Sanitized manifest, derivatives, room links, capture date, fallback |
| GET /catalogue/listings/{id}/trust | Public approved | Evidence-purpose statuses, freshness, disclaimer, no raw documents |
| POST /catalogue/cost-estimates | Public or scoped | Typed assumptions, paise breakdown, unknown fees, source/effective version |
| POST /catalogue/commute-estimates; /parse-search | Public rate limited / scoped | Destination/mode/time or text; estimates/source or editable filter chips; no raw sensitive log |
| GET/POST/DELETE /catalogue/shortlists; /members; /items | Scoped member | Invitations, roles, expiry, current public listing references, revoke |
| GET/PUT /communications/search-alerts | Account owner | Profile/channel/frequency/consent, disable and readback |
| POST /visits/plans (reuse booking APIs) | Buyer/assigned staff | Suggested itinerary, eligible slots, per-slot hold/confirm, conflicts |
| GET /reporting/owner-listings/{id}/insights; /demand | Owner / scoped staff | Date range, deduped aggregates, sample suppression, source freshness |
| Existing handover/rental APIs | Authorized parties | Inventory/move-in tasks, evidence, acknowledgment and existing gates |

DTO conventions: stable key + definitionVersion; typed enum/number/boolean/date values, min/max in normalized unit, importance (Must/Nice/None); listingRevision; profileVersion; explicit Unknown/NotApplicable/Declared/Reviewed status; match score nullable, coverage nullable and reason codes; public cards omit exact address, risk notes and PII. Search request limit, filter count, range validation and canonical sorting documented. Signed upload references never accepted as proof of approved public media. Publish is a separate authorized command. Add contract tests and generated/shared TS types without coupling Angular transport to RN. UI uses metadata renderers with allowlisted controls and strongly typed core forms.

## 16. Security, performance and operational acceptance

Threat cases: IDOR on profiles, tours, media, shortlist and insights; attribute-injection/SQL injection; unauthorized admin publish; stale revision and media race; false verification badge; private coordinates in public API; malicious uploads; alert spam; account switch cache leakage; owner discriminatory filters; match-score manipulation; abusive invite and provider key exposure. Add positive/negative tests, rate limits, audit and observability. Use existing cookie/CSRF, native tokens, resource-based authorization, private storage and outbox. No silent authorization bypass for admin. Privacy review for shared living, location, analytics, voice and AI; data minimization, explicit consent, retention, deletion, source licensing and incident response.

Performance targets retain V3.0 NFRs; establish measured baseline for faceted search, pagination, score computation, media viewer load/scroll memory and startup. Proposed targets for representative test inventory: search p95 under 500 ms server time (excluding provider routing), first page 20–30 cards, bounded facets; web LCP target 2.5s, CLS <0.1, INP <200ms under documented device/network conditions; smooth native transitions with measured frame time. These are proposed budgets, not guaranteed production results. Lazy load tours/maps, use thumbnails and tiles, cancellation, caching within policy, release-build profiling on mid-tier Android and iOS. Record actual hardware/data/network and results. Accessibility WCAG 2.2 AA and platform conventions; use keyboard, screen-reader, focus restore, captions, non-color status and reduced motion. No need for all tooling before implementation; unavailable measurements remain pending.

## 17. Implementation roadmap and agent handoff

Keep the existing modular monolith, Angular applications and Expo React Native project. Kiro owns .NET, EF/PostgreSQL, API contract, security and backend tests. Codex owns Angular consumer/staff, React Native Android/iOS, design/UX and frontend tests. Same local repo, Git untouched, no Docker, no application recreation, no credential sharing. Both read Part V and original BRD; continue existing checkpoints. Complete the first standard resale and rental flows without waiting for advanced media. Work in dependency-based vertical slices, not isolated screens or endpoint counts.

| Slice | Kiro backend deliverable | Codex frontend deliverable / exit |
| --- | --- | --- |
| S0 Audit and contract | Reconcile existing catalogue, requirements, media, migrations, policy and OpenAPI; classify already implemented | Inspect running UI, map original + SDUX screens; no repeated scaffold; agree schema/DTO handoff |
| S1 Attribute & rental foundation (A) | Versioned config, seed catalogue, typed attributes/rental terms, policy and migration SQL | Admin attribute manager, conditional owner wizard, responsive filter rail/sheet; save/resume with real APIs |
| S2 Search and match (A) | Eligible faceted query, profiles, weights/reasons, compare, security tests | Buy/Rent results, quick chips, saved profiles, match/compare; published listing discovered and denied cases tested |
| S3 Costs, trust and alerts (A) | Quote-aware estimates, evidence projection, outbox alerts, owner aggregates | Calculator, Trust Passport, notifications/insights; actual costs and evidence statuses, opt-out verified |
| S4 Immersive media (B) | Upload/scan/derivatives/tour manifest, approved projection, review/withdrawal | Real 360 tour, gallery, floor plan, reels, staff review; web and native device proof, fallback |
| S5 Locality and smart interaction (B) | Spatial/POI adapter, text parser, shortlists, plan and aggregate privacy | Map/commute, parsed search, shared shortlist, visit planner, move-in checklist; actual route/provider tests or named blocker |
| S6 Joint acceptance | Migration/readback, security/concurrency, reporting and BRD traceability; no fake provider success | Real sale/rent paths across both web apps and Android/iOS, accessibility/performance screenshots, test evidence and signoff |
| S7 Advanced gated (C) | Provider/cost/legal ADRs, separate activation, consent and safe adapters | Optional live visit, virtual staging, AR, price intelligence, extended voice; approved activation only |

For each slice: identify original and new IDs → inspect existing code → implement backend and ordered manual SQL → publish contract early → implement applicable UI → integrate verified APIs → positive/negative/concurrency/device tests → record evidence → next ready slice. Manual SQL pending or provider unavailable: name blocked requirements and continue independent work. Do not stop after one controller, screen or build; checkpoint at hard execution limits. Track API_HANDOFF.md, FRONTEND_API_REQUESTS.md, BACKEND_PROGRESS.md, FRONTEND_PROGRESS.md, BACKEND_MODULE_COMPLETION.md, UI_UX_REDESIGN_PROGRESS.md, REQUIREMENT_TRACEABILITY.md, SCREEN_INVENTORY.md, decision/risk logs and existing DB docs. No separate duplicate trackers unless necessary.

## 18. Joint acceptance checklist and launch decisions

| Gate | Evidence required |
| --- | --- |
| Core baseline | All original V3.0 P0/P1, 86 screen/variants, MOB requirements and G0–G6 controls retained; actual standard resale and rental E2E plus exception branches. |
| New requirement coverage | SD-001–029 and SD-035 A/B acceptance executed on applicable channels; SD-030–034 tracked with approval/activation decision, no fabricated completion. |
| Database | All mapped entities, migrations and generated SQL reconciled; developer-applied schema validated; live persistence and permission read-back. |
| Real discovery | One normally reviewed owner listing with typed attributes and real approved media searchable; unknown and hard filters correct; withdrawn listing removed. |
| Matching fairness | Neutral facts only, no discriminatory ranking, explainable score, privacy/consent and profile isolation tested. |
| Media | Actual captured 360 scenes, floor plan and video approved; rejected/private media inaccessible; web + Android + iOS viewer/fallback evidence. |
| UX and devices | Responsive desktop/mobile web, staff, Android/iOS real-device or appropriate release-build evidence; accessible states, navigation, measured performance; signed joint release artifacts remain mandatory. |
| External dependencies | Approved maps/routing/POI, storage, capture workflow, privacy/legal decisions, and applicable payment/provider/store requirements; unavailable provider shown honestly; no fake live data. |
| Commercial and security | Transparent fees, no property custody, role/assignment/grant checks, CSRF/token tests, replay and concurrency, privacy-safe audit. |
| Signoff | Product owner visual and business acceptance separately from compile/test status; record date, actual references, remaining blockers and decision log. |

Suggested pilot measures (not guarantees): search-to-detail, eligible match-to-enquiry, enquiry-to-visit, visit cancellation/no-show, time to find suitable listing, owner response time, filter no-result rate, media view completion, opt-outs, complaint rate and accessibility/performance regressions. Use aggregated consent-aware telemetry and documented denominators; compare cohorts before claiming improvement. No PII in telemetry; no coercive personalization.

Execution directive: update AGENTS.md and roadmap to reference V3.1 master including preserved V3.0 Parts I–IV and this Part V. Begin S0/S1 while original E2E work continues. Implement all dependency-ready A/B features across common backend, consumer web, Android/iOS and applicable staff screens. C requires explicit provider/commercial/privacy approval; maintain backlog. Never trade away original business, legal or security functionality to ship visual innovation. Start implementation from current checkpoint, not from a new project.


---

# JioGhar — BRD V3.2 Addendum

**Part VI | Broker-free launch, demand-led sourcing and commercial operations | 31 December 2026**

## 1. Authority, decisions and release boundaries

This additive specification implements the founder discussion following BRD V3.1. Read it with the complete V3.1 master (Parts I–V). All 88 baseline BFRs, 35 SD requirements, 104 existing screen/variant references, original document controls, mobile obligations, G0–G6 gates and Tier A/B release obligations remain binding. V3.2 adds operational requirements BL-001–024, paired acceptance IDs BAT-BL-001–024 and screen references BLUX-001–010. Where functionality exists, extend it and link both IDs to one implementation; do not duplicate modules or routes. This is a requirements specification, not evidence of implemented functionality.

**Controlling business model:** direct owners and verified authorized non-broker representatives only; JioGhar provides company-managed assistance. No independent broker onboarding, broker CRM, broker marketplace, brokerage-sharing or broker payout module. Company field staff may assist owners within assigned permissions; they cannot impersonate an owner, approve their own evidence or collect private brokerage. Applicable company/agent registration, tax and service obligations remain mandatory irrespective of marketing terminology.

**Commercial pilot proposal:** Panvel/New Panvel residential rentals, initially 1 RK–3 BHK and indicative ₹10,000–35,000 rent segment. These are configurable hypotheses, not hard-coded limits or validated demand. Approve actual service zones, legal scope and capacity before launch. Sale and rental functionality remain in the joint MVP; prioritize rental operations commercially without removing resale or exception branches. Expand only after evidence of inventory quality, transaction conversion and sustainable contribution.

**Three gates:** (1) demonstration-ready Web + Android/iOS development builds + Staff Web, with isolated labeled fixtures or consented real data; (2) controlled operational pilot, only after applicable legal, privacy, security, provider and service readiness, and with explicit supported workflows; (3) joint public MVP acceptance, including all approved baseline and V3.1 A/B requirements, signed native builds, both web apps, device tests and production approvals. A demo is not authorization for public release. No fabricated listings, demand, reviews, verification or payments in public inventory. Tier C remains approval-gated. Do not enable real transaction actions unless verified.

## 2. Business proposition and operating model

| Audience | Promise | Operational delivery |
| --- | --- | --- |
| Owner | List free; get relevant enquiries and professional assistance | Self-service or assisted intake, genuine photos, owner-approved revision, independent review, managed visits and transparent service quote |
| Buyer/tenant | Find homes that fit actual requirements | Guest search, optional Smart Match, real costs, evidence indicators, approved virtual tours, guided transaction and support |
| JioGhar | Build local liquidity rather than depend on brokers | Demand-led sourcing, society outreach, direct referrals, approved corporate relocation campaigns, CRM and field task queues |
| Founder | Know whether acquisition and closures are sustainable | Cohort-based acquisition, supply/demand, conversion, collected revenue and cost reporting |

Supply: society committee permission, consented owner referrals, owner-led QR campaigns, direct opt-in enquiries, approved staff-assisted photography, remote/NRI owners through existing authority checks. Demand: locality-specific landing pages, property reels, search campaigns, corporate HR opt-in relocation referrals, customer referrals. Do not buy or scrape private contact lists, harvest society rosters, share individual requirements publicly, or contact people without appropriate consent or lawful basis. No promise of guaranteed tenant, guaranteed title, zero fees or a specific transaction timeline without approved substantiation.

## 3. Product experience: launch homepage and navigation

Consumer home must be search-first: compact header, Buy/Rent modes, service-zone/city selector, locality/society/landmark search, basic property type/BHK/budget, clear search action, optional Find My Home and Sell/Let owner entry. Avoid a giant banner or forcing a questionnaire. Sell/Let routes to owner intake rather than public inventory search. Use approved geography; if unavailable offer zone-interest registration without promising service. Guests browse without authentication; sign-in is required for persisted private profiles, enquiry, owner submission and other protected operations.

Only render featured, recent, 360° or recommended property collections when real eligible inventory exists. Category artwork must be clearly illustrative and never presented as a listing. If location is unknown, ask or use a clearly labeled approved default; no silent precise-location collection. If inventory is empty, present useful recovery: edit filters, explicitly expand geography, save a requirement, opt into alerts, request sourcing assistance, or list a property. Never silently relax a must-have. Returning users may resume consented search context; logged-in owners access their workspace. Use public share links for actual approved listings, sanitized metadata and canonical routes. Withdrawn listings show an unavailable state and safe alternatives, not stale contact information.

UX: existing deep teal #136B60, charcoal #142D35, warm ivory #F7F7F2, sage #DCECE6, restrained decorative gold #C49B63. Maintain existing tokens and typography, real photography, medium controls (consumer 40–48px; staff 36–40px; mobile ~48dp accessible targets), responsive layout, smooth native-stack navigation, sticky actions, meaningful loading/error/empty states. Results use left filter rail (approximately 250–300px) on wide screens and filter sheet on mobile. Staff uses grouped collapsible navigation, compact operational queues and contextual panels. No generic CRUD appearance, giant hero, heavy new framework, separate staff native app or WebView business shell. WCAG 2.2 AA and native accessibility remain required. Capture actual visual evidence and owner signoff separately.

## 4. Assisted owner onboarding and acquisition funnel

Entry points: homepage List Property, society/campaign QR landing, owner referral link, staff-authorized intake, existing ten-stage wizard. Offer two equal choices: List myself or Request JioGhar assistance. The first short form collects transaction intent, approved locality/pincode, configuration, indicative price/rent, contact method, availability and consent. Collect only information needed at that stage; OTP verification before associating a durable owner case. An unverified contact never becomes a verified owner or public listing.

Intake states: New → Contact verification pending → Contacted → Assistance scheduled → Owner draft linked → Evidence pending → Independent review → Published; alternate terminal states Duplicate, Withdrawn, Ineligible, Closed without listing. Track timestamps, assignment, source, next action and reason. Reopen with audit where appropriate. Use existing CRM assignment/SLA; staff enters draft details only through an explicit owner-authorized assistance grant (purpose, scope, expiry, revocation). Record actor and provenance on every change. Owner confirms exact listing revision, terms, media consent, service quote and mandate; revision conflict protection applies. An assistant cannot sign or approve on behalf of owner, bypass G0/G1, publish unreviewed evidence or access unrelated records. Duplicate checks combine existing approved property identity rules and case references; no automatic rejection based solely on a matching phone number.

Field visit checklist: confirm appointment, owner authorization, property identity, availability, factual attributes, photos and optional real panorama capture; record approved expenses and outcome. Capture no private people/documents in public media. Review before publication. Keep standard self-service fully available; assisted intake is an alternative entrance to the same listing, not a second listing system.

## 5. Demand-led sourcing and Find My Home

Reuse V3.1 named requirements, neutral filters, match engine, consent and alert settings. A customer can request human sourcing after no results or directly from homepage. Required inputs: Buy/Rent, one or more approved areas, budget range, configuration, desired timing and contact preference. Optional requirements use existing Must/Nice/None and unknown rules. Guest can explore; account verification and explicit assistance consent precede persistent CRM assignment. Save a requirement without automatically opening a managed sourcing case; offer separate opt-in. One active case per equivalent customer/profile/version unless an authorized explicit new request; retries idempotent.

Sourcing case lifecycle: New → Qualified → Searching → Suitable matches available → Customer reviewing → Enquiry/visit linked → Converted; alternate Paused, Expired, Closed unmatched, Withdrawn. Assign RM, service-zone scope, priority based on timing and operational capacity (not protected traits), next follow-up, last contact and outcome reason. Owner sourcing tasks link to aggregate demand or scoped case, never publish a buyer identity or contact. Customer can view status, adjust preferences, pause/close assistance and opt out. No guaranteed match claim. Recalculate eligibility against current published listing/version; stale matches removed. On match, link existing enquiry/visit/deal records rather than cloning transactions. Staff cannot reveal customer contact without consent and assignment. Preserve full sale/rental workflows, legal and payment gates.

## 6. Society Connect, campaign attribution and referrals

Configuration/CRM maintains approved society/locality outreach records: society display name, zone, campaign permission evidence reference, validity, owner liaison contact only when authorized, assigned staff, outreach dates and status. Do not create society management ERP, resident directory or access to resident lists. Campaign records: public opaque code, channel (QR, organic, paid, referral, HR, field, direct, unknown), approved landing route, active date range, budget and owner, public copy version and consent policy. QR resolves a signed/validated safe first-party link, not an arbitrary external URL; no secrets or PII. Inactive code falls back to normal landing with truthful state. UTM/source values allowlisted, bounded and sanitized. Record first-touch and last non-direct attribution separately with timestamp, source and explicit unknown; dedupe and do not overwrite historical events.

Owner referral: voluntary share link, referred owner initiates own contact and verifies consent; no uploading other people's contact books. Track referred intake → verified listing → optional approved reward event. Rewards are disabled by default until commercial/legal approval; no automatic payment, broker commission or cash wallet. Prevent self-referrals, duplicates and repeated rewards; independent review and audit for suspicious cases. Optional promotional photography/360 capture is quota-limited, effective-dated, approved and auditable; no promise of unlimited free capture. Corporate HR outreach only via approved opt-in paths; no employee lists or profile disclosure. Marketing spend recorded manually or through explicitly approved integrations, no compulsory ad provider.

## 7. Service catalogue, charges and commercial approvals

Reuse existing effective-dated service plans, quotes, mandates, billing, receipts and refund processes. Public search, basic listing, basic enquiry and Smart Match proposed free; confirm package policy in admin before activation. Managed rental closure proposed owner-paid after agreed successful milestone; resale after applicable evidence and mandate gates. Optional photography, 360 capture and documentation may have separately agreed delivery milestones. Clearly state payer, included work/visit limits, exclusions, tax, cancellation, refund, promotional quota and expiry. Show accepted immutable quote/version and actual delivered milestones. Never collect property consideration, deposit or unauthorized escrow through JioGhar; property money remains in authorized external channels. Use existing real payment provider sandbox for test, production only after approval. No fake provider capture.

| Proposed pilot service | Indicative price, not approved tariff |
| --- | --- |
| Basic search/listing/matching | Free |
| Photography | ₹499–999 |
| 360 capture | ₹999–1,499 |
| Managed rental closure | ₹4,999 |
| Rental documentation assistance | From ₹1,499 |
| Managed resale assistance | From ₹19,999 |
| Remote/NRI management | Separate approved package; no automatic expansion of scope |

Before activation: founder approves actual pricing, capacity, tax treatment, role permissions, service agreement, payer and billing milestone; legal reviewer confirms applicable compliance. Track costs on cases, campaigns and service events (staff time or allocation, travel, photo capture, external professional fee, support, refunds, payment processing and marketing). Expense amounts in integer INR paise, approved currency, timestamps, source, status and allocation basis. Manual finance entries require appropriate permission, approval/audit and correction history; this is operational cost reporting, not a new accounting ERP or payroll system.

## 8. Founder and operations dashboard

Reuse Reporting, CRM, Catalogue, Visits, Billing and Communications. Show selectable date range, zone, Buy/Rent, acquisition channel and cohort; default to authorized scope. Source every metric from actual persisted events, distinguish current snapshot from period flow, display freshness, definitions and denominators, zero vs unknown and small-cell suppression. Owner sees only own listing aggregates and privacy-safe local demand. Founder/admin sees authorized aggregate; staff sees assigned queues; no unrestricted personal profile export.

| Metric | Definition / guardrail |
| --- | --- |
| Active verified inventory | Distinct currently published, eligible, reconfirmed listings; not draft count |
| Active demand | Distinct verified opted-in open requirements, deduped by defined customer/profile policy; exclude expired/withdrawn |
| Match coverage | Qualified requirements with at least one currently eligible match / qualified requirements; label zero denominator unavailable |
| Acquisition funnel | Distinct intake → verified owner → published listing; track cohort and conversion windows |
| Customer funnel | Qualified requirement → eligible match → enquiry → completed visit → accepted deal → closure; consistent cohort definitions |
| Cost per qualified lead / listing | Attributed approved acquisition cost / distinct qualified leads or newly verified published listings |
| Visit-to-closure | Closed cases among a defined visit cohort; separately show same-period counts, no misleading division of unrelated periods |
| Net collected service revenue | Captured service receipts less refunds/credits as applicable without double-counting, excluding tax and property money; separate invoiced/unpaid |
| Contribution | Net service revenue less attributable variable costs; include failed visit/acquisition allocation with documented method |
| Operating result | Contribution less non-duplicated fixed operating expenses; illustrative management report, not statutory profit |
| Operations health | Listing freshness, unresolved verification, overdue sourcing tasks, no-show and cancellation reasons, complaint rate |

Demand board shows only sufficiently aggregated neutral locality/configuration/budget bands. Default minimum cell count proposed 5, configurable upward with privacy review; suppress sparse and complementary cells, avoid drill-down that reconstructs identities, no raw profiles, protected traits or exact addresses. Clearly indicate sample size, time window and freshness; if insufficient data say so. Owner CTA opens normal listing intake. SD-029 basic aggregate reused; advanced predictive analytics remain V3.1 approval-gated.

## 9. New requirement and acceptance catalogue

All BL requirements are required for the enhanced product, except explicitly approval-gated activation (BL-013, BL-016 and BL-023). Pair each ID with BAT-BL of identical suffix. Link original BFR/SD/UX/MOB references through actual repository traceability. Test real persistence, authorization and cross-channel consistency; no fake acceptance.

| ID | Requirement | Acceptance scenario |
| --- | --- | --- |
| BL-001 | Broker-free policy and role boundary | Independent broker onboarding denied; authorized staff assistance and owner self-service work without bypassing risk rules. |
| BL-002 | Search-first launch homepage | Guest can Buy/Rent search and owner can Sell/Let; search visible on desktop/mobile without mandatory signup. |
| BL-003 | Honest inventory and no-result recovery | Empty/withdrawn inventory shows truthful state; explicit relaxation and saved demand work; no fake cards. |
| BL-004 | Assisted owner intake | Owner creates short verified intake and chooses self-service or assistance; duplicates do not create two active cases. |
| BL-005 | Scoped assistance grant | Assigned staff edits within consent; expired/revoked grant denied; exact revision owner approval required. |
| BL-006 | Acquisition queue and SLA | Source, assignment, due date, contact outcome and status persist; unrelated staff denied. |
| BL-007 | Field onboarding checklist | Appointment, approved media and outcomes persist; self-review or unapproved publication denied. |
| BL-008 | Find My Home request | Saved requirements alone do not create case; explicit consent creates one idempotent sourcing request. |
| BL-009 | Demand case operations | RM qualifies, assigns tasks, links matches and existing enquiry; customer pause/withdraw cancels future outreach. |
| BL-010 | Live demand board | Actual fresh anonymized aggregate with suppression; no personal contact or small-cell reconstruction. |
| BL-011 | Society outreach register | Permission validity and zone required; unauthorized or expired campaign cannot launch. |
| BL-012 | Campaign QR and attribution | Valid QR routes to first-party intake; malformed code safe; first/last touch and unknown persisted. |
| BL-013 | Direct owner referral | Owner initiates own consent; duplicates/self-referral blocked; rewards disabled absent approval. |
| BL-014 | Shareable approved property pages | Public link displays current eligible listing and approved media; withdrawn link safe; no private data in metadata. |
| BL-015 | Acquisition promotions | Effective quota and expiry enforced, concurrent claims cannot exceed allowance, no misleading free promise. |
| BL-016 | Approved commercial packages | No unapproved tariff activation; accepted quote specifies payer, milestones, tax, exclusions and refund policy. |
| BL-017 | Transaction closure and receipt | Fee only under approved milestone; signed provider evidence and receipt reconcile; property funds never enter checkout. |
| BL-018 | Case and campaign costs | Authorized expense records and allocation audit; invalid negative/currency values rejected; correction history retained. |
| BL-019 | Founder conversion dashboard | Known fixture cohort matches hand calculation; denominators, unknown and dedupe correct. |
| BL-020 | Revenue and contribution dashboard | Captures/refunds/credits/tax and costs reconcile without duplication; fixed costs not deducted twice. |
| BL-021 | Acquisition channel reporting | Zone/channel cohorts and spend attribution reconcile; unknown attribution explicit; scoped data only. |
| BL-022 | Premium cross-channel UX | Real rendered home/intake/demand/queues reviewed on applicable web/native screens; accessible controls and state recovery. |
| BL-023 | Production launch policy | Demo isolated; fixed OTP/fixtures unavailable in production; legal/provider/capacity/store readiness recorded before public MVP. |
| BL-024 | Operational feedback and expansion gate | Pilot outcomes and complaint/cost reasons recorded; new zones require explicit readiness decision, not automatic expansion. |

## 10. Screen inventory and information architecture

C = consumer Angular Web, Android and iOS; S = scoped Staff Web; F = mobile-responsive field Staff Web. References extend existing screens when possible, not ten mandatory new routes. All original 104 references remain. Record route, role, visual/integration/test status, accessibility and screenshot evidence.

| ID | Channel | Screen/variant and primary action |
| --- | --- | --- |
| BLUX-001 | C | Search-first homepage / no-inventory variant; search, Find My Home, list property |
| BLUX-002 | C | Owner acquisition landing; self-list or assisted intake, consent and contact verification |
| BLUX-003 | C | Owner intake tracker; next action, appointment, resume draft, revoke assistance |
| BLUX-004 | C | Find My Home request and sourcing status; edit, pause, close, view matches |
| BLUX-005 | C/S | Live demand board; safe aggregates, owner CTA, no sparse-cell leakage |
| BLUX-006 | S/F | Owner acquisition and demand CRM queues; assignment, SLA, follow-up, source |
| BLUX-007 | S/F | Assisted field intake checklist; owner grant, capture status, handoff |
| BLUX-008 | S | Society and campaign management; consent evidence, QR, source and promotion quota |
| BLUX-009 | S | Founder growth dashboard; supply/demand, funnel, channel, expense and margin |
| BLUX-010 | C/S | Commercial package and referral/promotion status; existing quote/mandate and approved campaign flows |

Consumer navigation remains Discover/Saved/Workspace/Account and owner Overview/Properties/Tasks/Account, with notification and authorized context switch. Add Find My Home to Discover and Workspace, assisted intake to Properties, demand insights to owner Overview. Staff navigation: group Acquisition under CRM (owner intake, demand cases, society/campaigns); field tasks under Visits/Operations; growth under Reporting; packages/promotions under Configuration/Billing. No second staff shell or separate partner app. All applicable screens support loading, empty, error, validation, denied, offline/retry, safe session recovery and accessible focus. Never replay non-idempotent payments or legal approvals automatically.

## 11. Data and API contract (engineering-derived, reconcile before coding)

Keep existing module schemas and strongly typed domain invariants. Inspect all current entities, mappings, snapshots, migrations and SQL before adding anything. Proposed persistence responsibilities below are conceptual names, not claims of missing tables or prescribed physical table names. Existing BRD V3.1 requirements and media/profile models reused.

| Module | Required persisted facts / invariants |
| --- | --- |
| CRM | OwnerIntake and DemandSourcingCase or existing equivalent; assigned actor, zone, status, contact consent, requirement/version, source, linked listing/lead, follow-up and outcome events; dedupe keys and optimistic concurrency |
| Identity/Catalogue | Scoped owner assistance grant or existing authority model; owner, assistant, purpose, scope, expiration/revocation; listing draft revision, actor provenance and final approval |
| Configuration/CRM | SocietyOutreach, Campaign, PromotionPolicy, ReferralAttribution or existing equivalents; opaque code, permission validity, version, budget/quota, effective dates, unique attribution/reward eligibility |
| Visits/Documents | Existing appointment, field checklist, media review, evidence association and independent approval; no parallel verification mechanism |
| Billing/Reporting | Existing quotes/invoices/receipts; operational cost records and allocation basis, approved expense status/correction; reporting projections derived from actual events |
| Communications | Existing outbox and consent-aware notifications; dedupe, opt-out, retry and safe destination |

Proposed operations under /api/v1; reuse canonical existing endpoints where suitable. Kiro owns final OpenAPI and API_HANDOFF.md; Codex consumes generated/shared DTOs. Do not expose persistence entities directly.

| Operation (provisional) | Scope / contract intent |
| --- | --- |
| GET /catalogue/home | Public; approved zone, eligible collections and explicit availability/empty states; no private personalization without consent |
| POST /crm/owner-intakes; GET /my; GET /{id} | Verified owner or scoped staff intake; source, intent, consent, idempotency, status and next action |
| POST /crm/owner-intakes/{id}/assign; /schedule; /outcome | Assigned staff; transition/version validation, assignment and SLA |
| POST /listings/{id}/assistance-grants; /{grantId}/revoke | Owner; scope, expiry and revocation; reuse existing authority where applicable |
| POST /crm/sourcing-cases; GET /my; PUT /{id}; POST /{id}/close | Verified customer; profile ref/version, explicit consent, dedupe, status, pause/withdraw |
| GET /crm/sourcing-cases/queue; POST /{id}/assign; /match-links | Scoped staff; capacity, current eligible match and existing enquiry linkage |
| GET /reporting/demand | Public safe aggregates or authorized scoped projection; freshness, suppression, denominator |
| GET/POST /configuration/outreach-campaigns; PUT /{id}; POST /{id}/activate | Scoped admin; version, society permission, safe link, approval, expiry |
| GET /campaigns/{code}; POST /crm/referrals/claim | Public landing resolution and verified opt-in claim; no PII in code, idempotency and fraud safeguards |
| GET/POST /billing/operating-costs; POST /{id}/approve; /correct | Finance scoped; integer paise, allocation, correction and audit |
| GET /reporting/growth; /conversion; /contribution | Authorized founder/finance; cohort/date/zone/channel, definitions, denominators, freshness and export audit |
| Existing service plan, listing, requirements, media, visit, deal and billing APIs | Extend and reuse; no parallel transaction paths or fake success |

Use resource authorization, cookie CSRF and native bearer validation, bounded filters, pagination, rate limits, stable error codes and ProblemDetails, If-Match/version for edits, idempotency for creates and campaign claims. Store time UTC, present IST, money integer paise. Use transactional constraints for duplicate cases and promotion quotas; event/outbox dedupe for metrics and alerts. Minimize PII in logs and analytics. Respect retention/deletion and consent revocation. Use existing local PostgreSQL jioghar_dev; manual ordered SQL only, no Docker, no Git changes, no reset, no additional database without approval. Each change requires EF migration, generated numbered SQL, execution order, migration register, table inventory, ERD and validation updates. Do not alter applied scripts; reconcile actual DB and permissions.

## 12. Delivery roadmap — build the showable product first

| Slice | Kiro backend | Codex frontend and measurable exit |
| --- | --- | --- |
| L0 | Reconcile current V3.1 + BL requirements, roles, data and contracts; no repeated initialization | Inspect real rendered apps, confirm existing routes; preserve design and functional code |
| L1 | Public eligible catalogue/home, safe share routes, verified owner intake and requirement APIs | Elegant search-first home, property detail/results, no-inventory recovery, owner short intake and Find My Home; demonstrate both real-inventory and empty states |
| L2 | Assistance grant, assignments, follow-ups, checklist, existing wizard/evidence publication | Owner tracker, staff acquisition queues and field workflow; one actual owner-approved normally published listing, not a DB bypass |
| L3 | Sourcing cases, match links, aggregate demand, society campaigns/attribution | Demand tracker, Live Demand Board, society landing/QR, staff campaign screens; one consented demand case matched to actual listing |
| L4 | Approved service packages, visit/offer/deal, costs and growth metrics | Complete rental closure and first standard resale acceptance using existing workflow; dashboard reconciles real cases and fees |
| L5 | Finish V3.1 A/B and original outstanding branches, security/concurrency/persistence tests | Approved real 360/media, advanced filters, mobile and web E2E, accessibility and visual review; signed joint release readiness |
| L6 | Production configuration, approved providers, monitoring and backup verification | Deploy approved channels, store acceptance, operational signoff; no public launch claim until gates met |

Run original resale/rental vertical slices and V3.1 A/B dependencies continuously. Build L1 immediately while Kiro finishes foundational APIs; show a polished demo before paid acquisition, but do not wait for full release to conduct consented interviews or society discussions. Kiro owns .NET, PostgreSQL, migrations, OpenAPI and backend tests; Codex owns existing Angular/RN code, UX and frontend tests. Shared handoff via API_HANDOFF.md and FRONTEND_API_REQUESTS.md. Maintain BACKEND_PROGRESS.md, FRONTEND_PROGRESS.md, BACKEND_MODULE_COMPLETION.md, UI_UX_REDESIGN_PROGRESS.md, REQUIREMENT_TRACEABILITY.md, SCREEN_INVENTORY.md and existing database/decision/risk records. Track demo-ready, UI-ready, API-wired, integrated, tested and accepted separately. Do not stop after a controller or screen; proceed with next dependency-ready work, documenting external blockers. No unnecessary new framework or tooling.

## 13. Commercial pilot playbook (hypotheses, not launch promises)

| Window | Founder action and proposed target |
| --- | --- |
| Days 1–15 | Interview 20 owners and 30 potential tenants; validate service fees, local needs, consent and society permissions; use a labeled demo. |
| Days 16–30 | Approach 10–20 societies; target 50 genuine listings, approved media and verified availability; no fake seed inventory in production. |
| Days 31–45 | Controlled acquisition campaign only after readiness; collect customer requirements, measure qualified enquiries and matching coverage. |
| Days 46–60 | Target first 5–10 paid rental closures subject to legal/provider readiness; capture failure reasons and true costs. |
| Days 61–90 | Review contribution, complaints, staffing capacity and repeatable supply; expand only after founder signoff. |

Illustrative monthly budget: staffing ₹45,000; marketing ₹15,000; travel ₹8,000; hosting ₹5,000; legal/admin/other ₹10,000 = ₹83,000/month, ₹2,49,000 for three months before one-time setup, contingency and founder salary. Validate local quotes and avoid double counting. Example economics: net revenue ₹4,999/deal (assume exclusive of tax), variable cost ₹1,500/deal, fixed cost ₹80,000/month (separate illustrative scenario); contribution ₹3,499/deal; break-even 23 paid deals/month before further costs. At 40 deals estimated operating result ₹59,960. These numbers are not forecasts or approved prices; replace with actual cost and revenue data. Target 100 genuine listings, 200 qualified requirements and 10 successful paid closures as learning milestones, not guaranteed outcomes or profitability evidence.

## 14. Release acceptance and founder decisions

Demonstration: actual running consumer web, staff web and available Android/iOS builds; search-first UI, seeded role login in Development only, truthful no-inventory state, owner short intake, assisted tracker, customer requirement and matches, real approved listing/media or clearly isolated demo fixtures, staff queues. Show one end-to-end recorded walkthrough with role switches. On Windows, iOS signed build/device acceptance requires macOS or approved build runner; mark unavailable evidence pending. Do not claim demo is a public release.

Pilot: confirm live service-zone coverage, company registration/agent obligations, privacy notices and consent, owner and customer agreements, fee policy/tax, evidence verification, staff assignment, incident/support process, production OTP and provider configuration, operational capacity and expense tracking. Use only real approved inventory; no fixed dev OTP or demo accounts in production. Test unauthorized cross-account access, grant expiry, withdrawal, stale revisions, duplicate case/QR claims, sparse demand aggregates, no-result handling and payment idempotency. Full public MVP additionally requires baseline and V3.1 A/B acceptance on all four channels, signed mobile artifacts, device performance/accessibility, monitoring, backup/restore, security and product-owner signoff.

Decisions requiring explicit approval: final pilot geography and launch date; legal and commercial service scope; real fees/payer/tax and cancellation terms; staffing and promotional budget; referral reward activation; approved production OTP/payment/storage/maps providers; expansion and Tier C. No independent broker module under this version. The business assumptions above are derived from the founder discussion, not a new market survey or verified local cost quotation. Actual repository gaps must be confirmed by Kiro/Codex; requirements here are proposed additions or extensions, not claims of missing source code.
