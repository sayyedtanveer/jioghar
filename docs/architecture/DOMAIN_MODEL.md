# JioGhar — Domain Model & Lifecycle

## 1. Shared Kernel Building Blocks
- `Entity<TId>` (UUID primary keys, equality by ID)
- `AggregateRoot<TId>` (optimistic concurrency `Version`, audit fields `CreatedAt`, `UpdatedAt`, `CreatedBy`, `UpdatedBy`, domain events collection)
- `ValueObject` (`Money` in integer `long Paise` + `INR`, `PropertyArea` with `AreaBasis` + `Unit`, `DateRange`, `IndianMobile`, `Address`)
- `IDomainEvent` / `DomainEvent`
- `IBusinessRule` (checked via `CheckRule(...)` throwing `BusinessRuleValidationException`)
- `Result` / `Result<T>` & `Error` (explicit expected failures without exception overhead)

## 2. Transaction & Gate Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Verification: G0 Intake Complete
    Verification --> ChangesRequested: Correction Needed
    ChangesRequested --> Verification: Resubmitted
    Verification --> Published: G1 Identity + Authority + Mandate + Content Approved
    Published --> UnderOffer: Atomic Offer Acceptance
    UnderOffer --> Published: Deal Cancelled & Relist Approved
    Published --> Paused: Day-14 Availability Expiry / Hold
    UnderOffer --> Closed: G6 Handover Complete
```

## 3. Deal & Document Gate Progression (`G2`–`G6`)

```mermaid
flowchart LR
    G2["G2: OfferAgreed -> DueDiligence\n(Buyer ID, Accepted Offer, Fee Terms, Sharing Consent)"]
    G3["G3: DueDiligence -> AgreementReady\n(Advocate Memo, Queries Closed, Title/Mortgage/Tax Prereqs)"]
    G4["G4: AgreementReady -> RegistrationPending\n(Approved Draft, Stamp/Reg Assessment, Appointments)"]
    G5["G5: RegistrationPending -> HandoverPending\n(Official Reg Evidence Reviewed, Milestone Payments)"]
    G6["G6: HandoverPending -> Closed\n(Keys, Inventory, Meters, Custody, Party Acknowledgements)"]

    G2 --> G3 --> G4 --> G5 --> G6
```
