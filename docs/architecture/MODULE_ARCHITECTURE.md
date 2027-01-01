# JioGhar — Module Architecture & Dependency Map

## 1. The 12 Business Modules

| # | Module | PostgreSQL Schema | Primary Responsibility |
|---|---|---|---|
| 1 | `Identity` | `identity` | Users, OTP verification, sessions, roles, staff profiles, assignments, consents, privacy rights |
| 2 | `Configuration` | `configuration` | Service zones, pincodes, plans, tax rules, checklist templates, SLA/holiday calendars, CMS |
| 3 | `Catalogue` | `catalogue` | Canonical properties, duplicate detection, listings, versions, media, search, shortlists, requirements |
| 4 | `TrustAndVerification` | `verification` | Identity cases, ownership authority, co-owner/POA mandates, publication moderation, fraud signals |
| 5 | `CRM` | `crm` | Buyer enquiries, deduplicated leads, RM assignment, SLA clocks, conversations, contact-release grants |
| 6 | `Visits` | `visits` | Staff calendars, capacity, travel buffers, atomic slot holds, visit outcomes, key custody |
| 7 | `OffersAndDeals` | `deals` | Versioned offers, counters, atomic exclusive deal reservation, deal workspace, handover, rental renewal/exit |
| 8 | `Documents` | `documents` | Checklist engine, immutable document versions, scan/quarantine, reviews, G0–G6 gates, 60s sharing grants |
| 9 | `ServiceBilling` | `billing` | Fee quotes, invoices, payment orders, webhook verification, refunds, credit notes, reconciliation |
| 10 | `Communications` | `communications` | Transactional notifications, template versions, deduplication, retries, delivery fallback |
| 11 | `Support` | `support` | Support tickets, complaints, disputes, legal holds, appeals |
| 12 | `Reporting` | `reporting` | Read-only operational projections, KPI metrics, scoped CSV/PDF exports |

---

## 2. Module Dependency Graph

```mermaid
flowchart TD
    CFG["Configuration"]
    IDN["Identity"]
    DOC["Documents"]
    CAT["Catalogue"]
    TVR["TrustAndVerification"]
    CRM["CRM"]
    VIS["Visits"]
    OAD["OffersAndDeals"]
    BIL["ServiceBilling"]
    COM["Communications"]
    SUP["Support"]
    REP["Reporting"]

    IDN --> CFG
    CAT --> CFG
    CAT --> IDN
    TVR --> IDN
    TVR --> CAT
    TVR --> DOC
    DOC --> CFG
    DOC --> IDN
    CRM --> IDN
    CRM --> CAT
    CRM --> CFG
    VIS --> IDN
    VIS --> CAT
    VIS --> CFG
    OAD --> CAT
    OAD --> IDN
    OAD --> DOC
    OAD --> CFG
    BIL --> OAD
    BIL --> CFG
    BIL --> IDN
    SUP --> IDN
    SUP --> OAD
    SUP --> DOC
    SUP --> BIL
    COM --> IDN
    COM --> CFG
    REP -.->|Outbox Events| IDN
    REP -.->|Outbox Events| CAT
    REP -.->|Outbox Events| OAD
    REP -.->|Outbox Events| BIL
```

## 3. Dependency Enforcement Rules
1. Modules may only reference another module's `Contracts` assembly/namespace—never `Domain` or `Infrastructure`.
2. `SharedKernel` and `Application.Abstractions` have zero dependencies on any module or EF Core.
3. Automated `NetArchTest` rules in `tests/JioGhar.ArchitectureTests` fail the build on any forbidden dependency or circular reference.
