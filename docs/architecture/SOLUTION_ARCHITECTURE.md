# JioGhar — Solution Architecture

> **Source Specification:** `docs/brd/JioGhar_Master_Implementation_BRD_v3.0.md` (v3.0, 30 Dec 2026)  
> **Platform Brand:** JioGhar (ADR-002)  
> **Web Stack:** Angular 19 + TypeScript Strict Mode (ADR-001)  
> **Mobile Stack:** React Native + Expo + TypeScript Strict Mode (ADR-006)  
> **Backend Stack:** .NET 10 LTS Modular Monolith + Native PostgreSQL 17.5 (ADR-003, ADR-005)

---

## 1. Executive Architectural Overview

JioGhar is a company-managed Mumbai property sale and rental platform operated by one accountable company. External brokers cannot register, publish listings, or receive leads. The platform enforces strict server-side verification, authority checks, document gates (`G0`–`G6`), atomic deal reservation, and separation of company service fees from direct-party property consideration.

### Container Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Applications (Joint MVP: Web + Android + iOS)"]
        CW["JioGhar Consumer Web\n(Angular 19 PWA)"]
        CM["JioGhar Consumer Mobile\n(React Native + Expo, Android & iOS)"]
        SW["JioGhar Staff Web\n(Angular 19 Responsive)"]
    end

    subgraph AzureCompute["Backend Compute (.NET 10 LTS)"]
        API["JioGhar.Api\nASP.NET Core Controllers (/api/v1)\nSignalR Hubs, Auth, ProblemDetails, OpenTelemetry"]
        WRK["JioGhar.Worker\nOutbox Processor, Scheduled Jobs (IST),\nReminders, Availability Expiry, Retention"]
    end

    subgraph Data["Data & Private Storage"]
        PG["PostgreSQL + PostGIS\n12 Module-Owned Schemas\nTransactional Outbox & Audit"]
        BLOB["Private Object Storage\n(Azure Blob / S3-compatible)\nQuarantine -> Accepted Vault (60s SAS)"]
    end

    subgraph External["External Providers (Adapter Boundaries)"]
        KYC["Identity / KYC Provider"]
        PAY["Payment Gateway (Razorpay)"]
        MSG["SMS / WhatsApp / Email"]
        MAP["Maps / Geocoding"]
    end

    CW -->|HTTPS / BFF Cookie + CSRF| API
    CM -->|HTTPS / Memory JWT + SecureStore Refresh| API
    SW -->|HTTPS / Staff MFA + Cookie| API
    API -->|EF Core Npgsql| PG
    WRK -->|EF Core Npgsql| PG
    API -->|Short-lived Signed URLs| BLOB
    WRK -->|Malware Scan / Purge| BLOB
    API --> KYC
    API --> PAY
    WRK --> MSG
    API --> MAP
```

---

## 2. Core Architectural Tenets

1. **Modular Monolith First:** 12 bounded-context modules in one deployable API (`JioGhar.Api`) and one worker (`JioGhar.Worker`). No microservices, Kafka, Redis, or Elasticsearch unless justified by measured telemetry and a formal ADR.
2. **Strict Schema Ownership:** Each module owns its PostgreSQL schema. Cross-module communication uses `Contracts/` interfaces or transactional outbox domain events—never direct cross-schema SQL or EF Core joins.
3. **Server-Enforced Invariants:** Document gates (`G0`–`G6`), co-owner approvals, self-approval prevention (`DWF-006`), atomic offer acceptance (`BFR-029`), and visit slot exclusion (`BFR-025`) are enforced in the backend domain/database layer.
4. **Financial & Legal Separation:** Company service invoices (`ServiceBilling`) are strictly isolated from property consideration/deposits (`OffersAndDeals` external funds evidence). No internal wallet or escrow.
5. **Security & Privacy by Design:** Private documents never cached by PWA service workers; raw Aadhaar/PAN not stored in general CRM fields; 60-second max signed download URLs; audit events tamper-evident.

---

## 3. Solution Structure

```text
jioghar/
├── JioGhar.sln
├── global.json
├── Directory.Build.props
├── Directory.Packages.props
├── docker-compose.yml
├── AGENTS.md
├── src/
│   ├── JioGhar.Api/
│   ├── JioGhar.Worker/
│   ├── BuildingBlocks/
│   │   ├── JioGhar.SharedKernel/
│   │   ├── JioGhar.Application.Abstractions/
│   │   └── JioGhar.Infrastructure.Shared/
│   └── Modules/
│       ├── Identity/
│       ├── Catalogue/
│       ├── TrustAndVerification/
│       ├── CRM/
│       ├── Visits/
│       ├── OffersAndDeals/
│       ├── Documents/
│       ├── ServiceBilling/
│       ├── Communications/
│       ├── Support/
│       ├── Reporting/
│       └── Configuration/
├── apps/
│   ├── jioghar-web/
│   └── jioghar-mobile/
├── contracts/
├── tests/
├── infra/
└── docs/
```
