# JioGhar Admin completion — implementation checkpoint (31 December 2026)

## Scope and decision
The developer authorized adding missing backend APIs in this continuation. Existing applications are preserved; no Git operations, SQL execution or application restarts were performed. This is a checkpoint, not full BRD V3.1 sign-off.

## Actual delivery and evidence
| Area | Current status | Evidence / limitation |
|---|---|---|
| Staff admin routing and premium workspace | Integrated, focused tested | Existing guarded routes, shared premium styling, admin modules and responsive layouts; role-negative browser checks from prior checkpoint. Full authenticated staff browser E2E pending. |
| Property attribute catalogue | Integrated (existing live read) | Live 200; 22 seed definitions. Public metadata live 200. |
| Attribute draft creation | UI/API wired | Actual GET/POST and exact field readback; positive independent application-level lifecycle not yet proved. |
| Attribute lifecycle | New source + UI Ready | Detail GET, allowedActions, author-only edit/submit, independent return/publish/retire, If-Match 428/412, working-version conflict, serializable supersession, notes and typed validation. Frontend requires new server permissions, preflight and readback. Updated API tested on isolated local port; 14 maker-side assertions passed including actual create/edit/submit, duplicate/stale/missing revision rejection, self-review rejection and public invisibility. Independent reviewer positive publication and retirement remain pending. |
| Demand report | Existing live 200; new privacy correction source | Existing empty response; new distinct profile-owner aggregation with recorded consent and suppression below 10. UI hides legacy unsuppressed counts. Updated live API returned 200 with distinct-owner metric and suppression; nonempty cohorts, analytics consent semantics and precise scope still require validation. |
| Media review | UI Ready / partial integration | Published media, tour/floor-plan reads live 200. Secure scanner evidence, derivatives and scoped pending queue/decision workflow remain. |
| Staff directory, config, reports and audit | Partial integration | Live role-scoped reads, real report export and recorded audit, zone directory, search/filter/pagination limit. Complete governed revisions and scoped reporting still need APIs. |
| Authorized import | Partial integration | CSV template, mapping and dry-run; intentionally no unconditional execute. Immutable batches, owner consent and independent approved execution remain. |
| Account security, privacy and remaining governance | Not Accepted | Existing reads/commands do not constitute completed business workflows. See backlog below. |

## Remaining admin API and security scope (must be completed before acceptance)
1. Persisted attribute revision/audit history, atomic cross-module audit/outbox and full Idempotency-Key replay semantics; typed conditional-rule and match-policy governance.
2. Distinct authorized test maker and checker, concurrency/idempotency negative checks, actual public consumer Web/native metadata regression; regenerate canonical OpenAPI and handoff from verified build.
3. Scoped pending image/360/floor-plan moderation queues, scanner evidence, sanitized derivatives/expiring grants, independent reviewer and revision authorization; no manual clean flags or publicly served private originals.
4. Identity account role grants/revocation, session/bearer freshness, last-admin prevention, restriction and lift/appeal, authorization audit and independent review.
5. Governed company compliance, jurisdiction/service zones, master data, society/bylaw requirements, service-fee and match-policy revisions, effective dates, impact preview and historical terms.
6. Authorized listing import: immutable server batch hash, source/owner authority, approval, duplicate rules, idempotent row-level results and no auto-publication or invented metadata.
7. Privacy case review/access/correction/deletion, reauthentication, retention holds and case evidence. No unrestricted export or fake deletion.
8. Content/locality/POI editorial revision and approval, provider failure queue and safe reconciliation, CSRF-protected report export, filtered scoped audit and reporting, lawful privacy aggregation.
9. Remaining staff and transaction workflow dependencies: legal/evidence, verification, visit/CRM, custody, support/refunds; preserve all V3.0 gates and existing access checks.

## Test evidence
- Latest live admin API smoke: 24 assertions pass (existing running service), including role-negative cases, CSRF, report/audit and published media, attributes and demand. Earlier V3.0 actual closed resale/visit/offer smoke passed at preceding checkpoint. No financial transaction was newly executed.
- Angular Staff strict TypeScript and `ngc` app and spec compilation pass for lifecycle UI. Focused admin contract tests 11/11 pass, including permission and demand checks. Existing consumer/mobile checkpoint: strict compilation, 63 native Jest tests passing. Not a fresh device E2E acceptance.
- Backend source build passed: all 12 business modules and JioGhar.Api, zero warnings and errors. Updated runtime tested successfully on temporary port 5099 and then stopped. Original running applications untouched. Prior Angular production build and Playwright process spawn EPERM documented; no security protections disabled.
- Full positive independent-review journey, browser and Android/iOS regression still required before Accepted.

## Developer rerun commands (PowerShell, repo root)
```powershell
dotnet build src/JioGhar.Api/JioGhar.Api.csproj --no-restore -m:1 -nr:false /p:UseSharedCompilation=false
dotnet test tests/JioGhar.UnitTests/JioGhar.UnitTests.csproj --no-restore -m:1 --filter FullyQualifiedName~SmartDiscoveryV31Tests
Set-Location apps/jioghar-web
node --test --test-isolation=none tests/admin-discovery.contract.test.cjs
node .\node_modules\@angular\compiler-cli\bundles\src\bin\ngc.js -p projects/staff-web/tsconfig.app.json
node .\node_modules\@angular\compiler-cli\bundles\src\bin\ngc.js -p projects/staff-web/tsconfig.spec.json
```
Use the existing approved local API launch procedure only after coordinating the running service with the developer, then rerun admin browser and API journeys against disposable accounts and records. For exact missing backend work use `FRONTEND_V31_ADMIN_BACKEND_PROMPT.md` sections 2–8 with this report superseding the earlier 503 note. No new SQL script is required for the current lifecycle or demand source changes.

- Final focused frontend rerun: **11/11 passed**, including explicit rejection of legacy unsuppressed profile counts. The backend build compiled all 12 business modules and the API: 0 warnings, 0 errors.


## Final runtime evidence (isolated updated API, 5099)
- 24/24 live admin regression assertions and 14/14 live maker-side lifecycle assertions passed; latest Swagger exposes detail/return paths. Existing service on port 5000 untouched.
- New source domain tests 4/4 passed; focused frontend tests 11/11; strict Angular staff app and spec compilation 0 exit.
- Existing V3.0 resale reads and workflow regression both passed on the updated service: real persisted owner/buyer deal/gates, document access, captured service invoice, CRM/visit relations, account and loan privacy, CSV negative validation, cookie/CSRF, token rotation and replay revocation. No additional real property, payment or deal mutation.
- Disposable fixture `qa_admin_attr_727e88645eb1` (`69285975-25b5-4f70-8fb6-dafcc78de4d8`) remains **non-public PendingReview** and is clearly labelled QA do not publish. No independent reviewer account was invented or elevated. Distinct approved dev reviewer required for positive return/publish/retire tests.
- Temporary isolated API process was stopped after tests; existing live service not restarted. Runtime EF emitted existing model sentinel/multiple-collection query warnings; no claim of production performance acceptance. No SQL or Git operations.
- Full admin still not Accepted: media, privacy, identity, match policy, master/zone/compliance revisions, imports, editorial, provider operations and reporting dependencies in section above. Full staff browser and customer Android/iOS acceptance require runtime/device environment.

- Canonical OpenAPI (contracts/openapi/jioghar-v1.yaml) updated for attribute detail/return, lifecycle ETag/If-Match/response/error semantics and demand metric; Python YAML parse succeeded (210 paths).


## 31 December 2026 — admin workspace continuation after Windows sandbox restart

### Delivered in this checkpoint
- Angular Staff navigation: role-filtered module search, collapsible groups and desktop navigation toggle; mobile menu/keyboard focus and reduced-motion support preserved. Added dashboard shortcuts only for existing permitted operations roles. Reused shared premium emerald/glass design tokens; staff-only split-pane, responsive scroll lists, status chips, timelines and recovery states.
- Seven new/updated workspaces: media moderation queue (published media QA remains separately accessible), matching policy studio, account restriction register (existing restricted-account directory preserved), import history, locality POI catalogue, provider/job monitoring and audit explorer (legacy audit route retained). Property attribute studio now retrieves selected-version review/audit history; privacy queue receives premium header. Authorized import links to the server batch history.
- Nine real API GET client methods linked to the latest backend controller projections and 11:38 canonical OpenAPI / 11:40 API_HANDOFF. Request scopes, role guards, no-store reads, session generation, paging/filter validation, explicit unavailable/error states; no invented persistence.
- Source/API handoff state is not the same as live frontend acceptance. The handoff reports deployed endpoints and 0041–0042 SQL execution; frontend sandbox could not independently verify the running backend. No backend source, SQL, migrations, API contracts, processes, Git or customer/mobile code were changed.

| Workspace | Frontend status | API evidence / remaining acceptance |
|---|---|---|
| Media queue / review | UI Ready; GET wired, Awaiting runtime | GET /api/v1/media/queue; scanner provenance and reviewer-scoped safe derivative, authorized revision-bound review, independent actor E2E pending. Published QA preserved. |
| Attribute lifecycle / history | UI Ready; history GET wired | GET /api/v1/configuration/property-attributes/{id}/history. Existing lifecycle maintained; independent reviewer validation now possible with handoff's disposable second admin, pending reachable runtime. |
| Match policy | UI Ready; GET wired | GET /api/v1/configuration/match-policies; typed validated weights, independent revision-bound activation, simulation/rollback and readback pending. |
| Restrictions & access | UI Ready; GET wired | GET /api/v1/admin/restrictions. Confirm role/account changes and both cookie and bearer revocation, last-admin protections, independent documented lift and audit. |
| Import history | UI Ready; GET wired | GET /api/v1/imports/properties/batches. Safe summary only; do not expose raw rows or claim persisted dry-run/execute without readback, verified owner authorization, row errors and idempotency. |
| Locality catalogue | UI Ready; GET wired | GET /api/v1/admin/content/pois. Require validate/approve/version/publish and provenance policy before public mutation. |
| Provider operations | UI Ready; GETs wired | GET /api/v1/admin/operations/provider-health and /failed-jobs. Distinguishes reported provider status, quarantine records and recent webhook receipts. No payment/job retry enabled without persisted outbox evidence. |
| Audit | UI Ready; GET wired | GET /api/v1/admin/audit server actor/event/IST date filters, bounded page; rejects mismatched filters and overlapping result pages. Confirm stable server ordering/pagination and negative access. |
| Privacy / remaining admin | UI Ready on prior safe queue; Awaiting workflow | Verified legal-hold/retention, approved state transitions, scope and independent reviewer, master/zone/compliance governance, society configuration list, reporting export, other existing staff operational workflow dependencies remain in FRONTEND_API_REQUESTS.md. |

### Tests / environment
- Windows sandbox PowerShell succeeds following user restart, when given explicit repository workdir. Node entrypoint resolution normally fails on lstat of C:\Users\sayye\source\repos; process-local NODE_OPTIONS='--preserve-symlinks --preserve-symlinks-main' permits TypeScript and Angular strict template compilation without changing OS security. Staff and Consumer strict app template checks passed at this checkpoint; 21/21 focused regression assertions passed (11 existing + 10 new).
- Angular CLI production build still fails with EPERM lstat C:\Users\sayye\source\repos even with these flags. No repeated identical diagnostics, no sandbox bypass/security weakening. Runtime API browser/device acceptance not claimed; existing in-app staff tab lookup failed after restart and localhost API probe timed out. Prior historical 24/24 and 14/14 live assertions in this report are not new test results.
- Full browser/admin E2E and production build must be run in the developer's normal PowerShell session when API/frontend reachable; no need to restart existing applications. Use two approved disposable admin/reviewer accounts and verify both positive and negative cases, CSRF, readback, stale revisions, permission loss, and V3.0 consumer closed-deal/search regression. No real payment/restriction/deletion/publication from this checkpoint.

```powershell
Set-Location C:\Users\sayye\source\repos\jioghar\apps\jioghar-web
node --test --test-isolation=none tests/admin-discovery.contract.test.cjs tests/admin-operations.contract.test.cjs
node .\node_modules\@angular\compiler-cli\bundles\src\bin\ngc.js --noEmit -p projects/staff-web/tsconfig.app.json
node .\node_modules\@angular\compiler-cli\bundles\src\bin\ngc.js --noEmit -p projects/staff-web/tsconfig.spec.json
node .\node_modules\@angular\cli\bin\ng.js build staff-web --configuration production
node .\node_modules\@angular\cli\bin\ng.js build consumer-web --configuration production
```

Do not classify these screens Integrated, Tested end-to-end or Accepted until actual runtime responses and workflows are verified.

### Follow-up live evidence (supersedes earlier timeout-only note)
127.0.0.1:5000 health/live returned HTTP 200; the updated API really is reachable. Staff frontend 127.0.0.1:4201 actively refused connection and browser tab lookup failed; no application was restarted or launched. Final strict Staff app/spec ngc and Consumer app ngc succeeded; 21/21 focused contract tests passed. Angular production CLI remains EPERM on parent path.
- New frontend-owned repeatable test: apps/jioghar-web/tests/live-admin-operations.ps1 and validate-admin-runtime-response.cjs — **47/47 live assertions, 0 failed**, including all nine exact API paths (Admin cookie and bearer HTTP 200, anonymous HTTP 401, customer bearer HTTP 403), nine actual JSON DTO validator passes and exact server event filter. Auth sessions for seeded users cleaned up. The corresponding read integrations are now Integrated / API Tested (not browser Tested/Accepted).
- apps/jioghar-web/tests/live-attribute-maker-checker.ps1 — **7/7 live assertions**, using approved disposable maker and independent reviewer: create non-public draft, submit, reviewer allowed action, maker self-return denied 403, independent return with revision/reason/reviewer readback, scoped history, public absence. Disposable fixture qa_admin_review_e3db0a92e3 (041ef540-c8e1-4eb6-a30a-2613a6db7371) left as non-public Draft, intentionally not published. No real listing, account access, payment, import, deletion, or deal mutation. Browser independent review and production/device acceptance are still outstanding.
- Remaining security/workflow dependencies are listed in FRONTEND_API_REQUESTS.md; API existence and successful read permissions do not establish sensitive command safety.
- To see the admin UI, if the staff server is not running, developer can run in normal PowerShell: cd C:\Users\sayye\source\repos\jioghar\apps\jioghar-web; npm run start -- staff-web --port 4201. If already running, do not start a duplicate; refresh staff sign-in page and use approved dev account. Confirm proxy/API local configuration is unchanged.

- Fresh V3.0 persisted resale regression: apps/jioghar-web/tests/live-resale-read.ps1 exited 0 on existing local API 5000. Verified real persisted listing revisions, participant-only deal scope, owner/buyer cookie and bearer consistency, G0–G6, participant checklist, captured invoice, society completion, document privacy, enquiry/visit/offer relationships, staff directory/pipeline/risk/field restrictions. No new property, financial or deal mutation. This is a live API regression, not full browser or native device acceptance.
- Role alignment: media moderation read workspace now also matches backend VerificationReviewer and DocumentReviewer roles. DocumentReviewer lands on media and receives only account/notification essentials, not general administration or published QA permissions. Dedicated reviewer role runtime/browser fixtures remain required.
