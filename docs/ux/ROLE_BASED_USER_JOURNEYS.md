# JioGhar — Role-Based User Journeys (15 Roles)

| Role | Entry Point | Core Journey Sequence | Failure / Exception Recovery |
|---|---|---|---|
| **Guest** | `/discover` | `UX-001` -> `UX-002`/`003` -> `UX-004` -> `UX-007` | Map outage -> list view; Save/Visit -> `UX-008` with return URL |
| **Buyer** | `/discover` or `/workspace` | `UX-008` -> `UX-010` -> `UX-011` -> `UX-014`/`015` -> `UX-016`/`017` -> `UX-020` | Slot conflict -> pick next slot; Gate blocked -> view `UX-017` reason |
| **Tenant** | `/discover?mode=rent` | `UX-002` -> `UX-011` -> `UX-014` -> `UX-016` -> `UX-020` -> `UX-057` | Deposit dispute -> `UX-057` / `UX-046` |
| **Property Owner** | `/owner/overview` | `UX-021` -> `UX-023` -> `UX-024` -> `UX-031` -> `UX-025` -> `UX-026`/`027` -> `UX-028`/`029`/`030` | Rejected doc -> `UX-029` v2 upload; Day-14 expiry -> reconfirm |
| **Co-owner** | Invite deep link | `UX-008` -> `UX-060` -> `UX-025`/`027` | Missing approval blocks `G1`/`G2` with named co-owner |
| **Authorized Rep** | Mandate invite | `UX-008` -> `UX-060` -> scoped `UX-023`/`028` | Expired POA reopens `AuthorityCase` |
| **Relationship Mgr** | `/pipeline` | `UX-032` -> `UX-033` -> `UX-034` -> `UX-039` -> `UX-040` | `G4` incomplete -> drag blocked with missing items |
| **Field Executive** | `/field/today` | `UX-041` -> `UX-042` -> `UX-061` | Offline -> local unsynced draft; unreturned key -> open task |
| **Verification Rev.** | `/reviews` | `UX-036` -> `UX-037` -> `UX-035` | Self-upload blocked; mismatch -> `NeedsCorrection` |
| **Legal Reviewer** | `/legal` | `UX-038` -> `UX-034` | Unresolved title/mortgage -> `OnHold` / `G3` blocked |
| **Finance User** | `/finance` | `UX-043` -> `UX-044` -> `UX-045` | Webhook mismatch -> reconciliation queue |
| **Ops Manager** | `/pipeline` | `UX-033` -> `UX-039` -> `UX-040` | Staff leave -> reassign preserving history |
| **Support Officer** | `/support` | `UX-046` -> `UX-053` | Ownership dispute -> escalate to Trust & freeze gate |
| **Administrator** | `/admin/config` | `UX-050` -> `UX-051` -> `UX-052` -> `UX-055` -> `UX-056` -> `UX-062` | Cannot bypass legal/financial gates |
| **Specialist Provider** | Scoped invite | `UX-059` -> `UX-058` / `UX-038` | Access expires on task closure |
