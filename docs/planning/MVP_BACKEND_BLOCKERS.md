# JioGhar backend handoff for the first end-to-end MVP

**30 December 2026**

## Target journey

Run one standard resale transaction with a sole owner, a buyer, an independent reviewer, a relationship manager and a field executive. The owner saves and resumes a draft, completes the required evidence and obtains verified publication. The buyer discovers the property, enquires, completes a visit and submits an offer. The owner accepts the current offer revision, both parties open the same deal, and the assigned team records the required agreement, registration and handover milestones. If a company service fee is due, use the payment provider's sandbox and verify the resulting invoice and receipt.

This is the first acceptance scenario. Additional branches and the joint Web, Android and iOS release criteria remain in [BRD V3.0](../brd/JioGhar_Master_Implementation_BRD_v3.0.md).

## Verified baseline

- Five seeded roles signed in on the live local web apps. Buyer access to Staff Web was denied. Owner session recovery after reload passed.
- The Owner saved initial listing facts, reloaded the draft with the exact entered price, and saw the server's saved wizard step. A different Buyer account could not open the draft, and the public property route did not expose it.
- A Buyer requirement persisted and reloaded with the original budget and bedrooms. Another account did not receive it. A Buyer-created support case appeared in the Admin queue with its SLA due time.
- Current source has additional endpoints for deal lists and the workspace, identity history, document checklist and replacement, listing visits, lead activities, quote and mandate reads, persisted loan applications and invoice receipts. Published inventory and a full transaction have no live acceptance evidence yet.

## Backend delivery order

### 1. Owner draft, verification and publication

| Priority and trace | Current state | Backend handoff and acceptance |
|---|---|---|
| P0 · BFR-006–010, MOB-004, MOB-007 · Owner draft | `GET /listings/{id}` returns draft fields and `PUT /listings/{id}/draft` writes revisions. The update controller has no visible `If-Match` check. The live create verified only the initial facts. | Return the current revision and a typed wizard snapshot. Enforce `If-Match` and return `412` for a stale save. Define idempotency for create and save. Validate required stages and amount fields server-side. Acceptance is Web save → mobile reopen with the same values → a concurrent edit rejects the stale save. |
| P0 · BFR-002, 006, 008–010, 032, 065–073 · G0/G1 evidence and review | Document upload accepts a case ID, but the current action returns it without visibly persisting a case or requirement association. Checklist generation takes conditions from the caller. Checklist and gate reads exist, and gate evaluation rejects an empty checklist. Listing publication separately checks for outstanding rows and unresolved risk cases, so absence of rows does not establish affirmative clearance. | Bind documents and replacements to the authorized case and checklist item. Derive required evidence from the stored listing, ownership basis and verified facts. Supply an assigned reviewer queue, a purpose-scoped record, scan status, review history, and correction reasons. Require current owner revision approval, accepted G0/G1 evidence and affirmative broker-risk and contact-independence clearance for publication. Missing evidence, a reviewer approving their own upload, and a superseded revision must prevent publication. |
| P0 · BFR-009–010, 012–015, 062, 087 · Approved media, quote and mandate | Listing media accepts quarantine uploads and returns metadata. The public projection has no approved-only file delivery contract. Quote and mandate reads and writes exist. The mandate write currently accepts supplied listing and quote IDs without visibly checking their relationship or an accepted quote. | Deliver approved and sanitized public media and a revision-specific preview that excludes private unit and evidence details. Return effective plan, payer, fee and tax in paise, and an immutable mandate tied to the accepted quote and listing revision. Enforce company compliance where the BRD requires it. Acceptance is one approved public listing, with a draft or rejected image remaining unavailable to guests. |

### 2. Buyer discovery, CRM and visits

| Priority and trace | Current state | Backend handoff and acceptance |
|---|---|---|
| P0 · BFR-017–022, 044 · Discovery and enquiry | Public search and direct listing detail are wired. CRM enquiry, queue, own history and activity endpoints exist. Source has a published-only search, but the live test database had no published listing. The Staff queue check is role-level. | Provide one listing produced through the verified publication flow. Confirm enquiry eligibility, idempotent or concurrent deduplication, clear lead status and assignment, and assigned staff access. The Buyer sees the persisted enquiry in their own records and the assigned RM sees the same reference with its SLA. A request for a listing that ceases to be eligible must fail safely. |
| P0 · BFR-025–027, 045 · Visit slot and booking | Visit request, listing reads, confirm, reschedule, cancel and field agenda exist. The request resolves the property server-side and checks overlaps against confirmed visits. No available-slot or hold contract was found in the controller. | Return eligible slots from owner access, staff capacity and travel rules. Bind the selection to an expiring hold and confirm atomically. Recheck publication and assignment on confirmation. Acceptance covers Buyer request, Owner decision where required, assigned Field Executive agenda, concurrent competition for one slot, and a listing withdrawn after slot selection. |

### 3. Offer, agreement, fees and completion

| Priority and trace | Current state | Backend handoff and acceptance |
|---|---|---|
| P0 · BFR-028–029, 031 · Offer revision and deal | Offer create, counter, accept, reject, withdraw and participant summary exist. The submitted DTO covers listing, amount, expiry and acknowledgment. It omits the full prepared terms, intended dates and funding status. Accept performs a pre-save active-deal lookup. Deal list and workspace exist and permit several staff roles without an assignment check in the shown reads. | Return immutable offer history, current version, terms, permitted responder and actions. Validate expiry and stale revisions, and prove that offer acceptance is serialized at the transaction or database boundary. Limit sensitive deal workspace data to participants and authorized assigned staff. Acceptance is one deal from competing acceptances, old revisions rejected, and both parties seeing the same case before an invoice is issued. |
| P0 · BFR-032–038 · Evidence, agreement and handover | Workspace and agreement approvals return persisted records. Deal advancement checks some persisted evidence. The handover action still accepts readiness booleans from the client. The society checklist action returns a generated fallback without persisting it. | Return authorized evidence, named blockers, agreement version and approval, and registration and handover status. Derive completion from approved registration evidence, a signed handover record and persisted society status or audited acknowledgment. Acceptance is an ordered G2–G6 journey and server denial when any mandatory milestone is absent. |
| P0 when a service fee is due · BFR-041–043, 062, 087 · Payment | The order action validates payer and invoice status, then generates an `order_dev_` reference for the invoice total. Webhook verification and receipt endpoints exist. | Create a real provider sandbox order for the outstanding service-fee balance. Require configured provider credentials, authenticated payer scope, signed webhook processing, replay safety and a consistent invoice, payment and receipt read-back. Verify duplicate and out-of-order events. Property consideration stays outside JioGhar checkout. |

## Branches after the first path is green

- **Co-owner, representative and risk exception** — verify requester ownership, recipient eligibility, independent review and revision binding. The co-owner lookup currently selects by listing ID without visible participant scoping.
- **Loan-assisted purchase** — a loan application now persists and can be read by deal. Confirm effective lender choice, applicant role, referral disclosure version, scoped evidence and audited lender status updates. Verify that the loan outcome cannot mark property transfer complete.
- **Rent, possession follow-up and disputes** — cover rental-specific terms and deposits, renewal/exit, society item history, and reasoned dispute and support resolution. The persisted support case and Admin queue already provide a verified starting point.
- **Joint release** — finish mobile OTP refresh and revocation acceptance, secure document delivery, notification routing and consent, production provider configuration, and Android/iOS device verification against the BRD.

## Evidence needed from the backend team

1. Update [API_HANDOFF.md](API_HANDOFF.md) and [the canonical OpenAPI contract](../../contracts/openapi/jioghar-v1.yaml) with the exact request and response fields, permissions, status codes and version/idempotency behavior for this path.
2. Provide local test accounts for independent verification and, where needed, legal review and operations. Use the normal review and publication workflow to prepare the reference listing. Keep sandbox credentials in the local secrets store.
3. Provide the listing, lead, visit, offer, deal and invoice references from a successful dev run, with the stage reached and the relevant denial and concurrency test results.

Frontend implementation and live evidence are tracked in [FRONTEND_PROGRESS.md](FRONTEND_PROGRESS.md). Detailed API reconciliation is in [FRONTEND_API_REQUESTS.md](FRONTEND_API_REQUESTS.md).
