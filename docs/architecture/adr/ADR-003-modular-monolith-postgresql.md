# ADR-003: .NET 10 LTS Modular Monolith with PostgreSQL + PostGIS

- **Status:** Accepted
- **Date:** 2026-12-29
- **Context:** JioGhar requires strong transactional consistency (atomic offer acceptance, visit slot exclusion, G0–G6 document gates) without premature distributed infrastructure cost.
- **Decision:** Implement a 12-module Modular Monolith on **.NET 10 LTS** with ASP.NET Core Controllers, **PostgreSQL + PostGIS**, and module-owned schemas. Defer microservices, Kafka, Redis, and Elasticsearch until measured telemetry justifies them.
- **Consequences:** Single-transaction ACID guarantees for critical invariants, low operational cost, and clean extraction seams via `Contracts/` and outbox events.
