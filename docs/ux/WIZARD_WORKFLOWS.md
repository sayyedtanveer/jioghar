# JioGhar — Guided Wizard Workflows

## Mandatory Wizards
1. **Property Listing & Ownership (`UX-023`, `UX-060`):**
   - Step 1: Sale/Rent & Pincode Eligibility Check (server-validated against `Configuration` service zones)
   - Step 2: Property Facts & Carpet Area Basis
   - Step 3: Ownership Capacity (Sole / Joint / POA / Inherited / Company / NRI / MHADA / SRA) -> generates server-driven co-owner/document checklist
   - Step 4: Disclosures (Mortgage, Occupancy, Disputes)
   - Step 5: Media & Privacy Settings
   - Step 6: Review, Mandate Acceptance (`UX-031`) & Submit for `G0`/`G1`
2. **Document Submission & Replacement (`UX-029`):** Camera/Gallery -> Multi-page reorder -> Upload progress -> `ScanPending` -> `ReviewPending` -> Correction loop (`v1` preserved, `v2` created).
3. **Visit Scheduling (`UX-011`)**, **Offer Creation (`UX-014`)**, **Handover (`UX-020`)**, **Rental Renewal/Exit (`UX-057`)**, **Data Import (`UX-056`)**.

## Common Wizard Invariants
- Every wizard supports **Back/Next**, **Save & Exit** (server draft), **Resume from last valid step**, **Session-expiry recovery**, **Idempotency-Key** against duplicate submission, and explicit **Blocked progression reasons**.
