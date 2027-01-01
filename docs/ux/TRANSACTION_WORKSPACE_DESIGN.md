# JioGhar — Unified Transaction Workspace Design (`UX-016`, `UX-034`)

The Transaction Workspace is the single source of truth for Buyer/Tenant, Owner/Co-owner, and Assigned Staff (with role-scoped visibility).

## Required Sections
1. **Header & Current State:** Case reference (`JG-S-2027-000123`), current stage (`OfferAgreed`..`Closed`), **Named Next Action**, **Who Must Act Next**, **Due Date (IST)**, and **Blocking Reason** (if any).
2. **Gate Stepper (`G2`–`G6`):** Derived strictly from backend `GateEvaluation`—never a fabricated `%` slider.
3. **Accepted Commercial Snapshot:** Immutable accepted price/rent, deposit, dates, and separate company service-fee terms.
4. **Documents & Gates Tab:** Grouped into `Needed now`, `In review`, `Completed`, `Needed later`, showing exact `DOC-*` code, version, and reviewer role.
5. **Visits, Messages, External Funds & Handover Tabs:** Chronological activity, participant-scoped messages, separate external payment evidence vs company invoices, and `UX-020` handover checklist.
