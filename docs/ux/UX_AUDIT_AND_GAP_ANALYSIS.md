# JioGhar — UX Audit & Gap Analysis

> Reviewed all 62 production screens (`UX-001`..`UX-062`), 61 business requirements (`BFR-001`..`BFR-061`), 20 document controls (`DWF-001`..`DWF-020`), and 15 roles from `OwnerBridge_Implementation_BRD.pdf` (v1.0).

## 1. Identified UX & Interaction Gaps in BRD Screen Inventory
1. **Missing Prototype Companion (`OwnerBridge_UI_Prototype.html`):** Referenced in Section E.2 & I.1, not present in workspace. Visual direction is preserved from Section E.4 tokens & Section F concept boards (pages 67–70).
2. **Dead-End & Recovery States:** Several "Build" screens (`UX-008` OTP, `UX-019` Payment, `UX-029` Upload, `UX-031` Mandate) require explicit session-expiry draft recovery, offline unsynced banners (Field Exec `UX-042`), and `412 VERSION_CONFLICT` reload-and-compare dialogs.
3. **Co-owner & Representative Flow (`UX-060` vs `UX-023`/`UX-027`):** Sequential co-owner approvals (`PendingPartyAcceptance`) need an explicit approval-status tracker inside `UX-023` and `UX-027` so the primary owner sees who hasn't signed yet.
4. **Mobile Filter & Comparison (`UX-002`, `UX-007`):** Desktop sidebars and 3-column comparison tables break at `320px–390px`. Must use bottom filter sheets (`UX-002`) and sticky-header horizontal-swipe attribute cards (`UX-007`).
5. **Document Gate Clarity (`UX-016`, `UX-028`, `UX-034`):** Must never show fabricated `%` progress bars; must show `Needed now`, `In review`, `Completed`, `Needed later`, plus exact gate (`G0`–`G6`) and blocking reason.
6. **Guest-to-Auth Return Path (`UX-008`):** Guests clicking "Save", "Enquire", or "Request a visit" must preserve `returnUrl` + intended action and resume seamlessly after OTP verification.
