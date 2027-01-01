# JioGhar — Database Architecture

## 1. Engine & Conventions
- **DBMS:** PostgreSQL 16+ with **PostGIS** extension.
- **ORM:** Entity Framework Core 10 (`Npgsql.EntityFrameworkCore.PostgreSQL` + `NetTopologySuite`).
- **Schema Isolation:** 12 module-owned schemas (`identity`, `configuration`, `catalogue`, `verification`, `crm`, `visits`, `deals`, `documents`, `billing`, `communications`, `support`, `reporting`) + `shared` for outbox/inbox/audit if centralized per module.
- **Primary Keys:** `uuid` (`Guid`).
- **Money:** `bigint` (integer paise). Percentages: `numeric(9,4)`.
- **Dates/Times:** `timestamptz` stored in UTC; legal milestone dates stored as `date`.
- **Concurrency:** `version` (`integer` or `bigint` concurrency token mapped to `IsConcurrencyToken()`).

## 2. Critical Database-Enforced Constraints
1. **Atomic Exclusive Deal (`deals`):** Partial unique index on `(property_id)` where `status NOT IN ('Cancelled')` guarantees at most one active exclusive deal per physical property unit.
2. **Visit Slot Collision (`visits`):** PostgreSQL range exclusion constraint (`EXCLUDE USING gist`) on confirmed staff/property time ranges (including travel buffer) prevents double booking.
3. **Immutable Audit & Financial Records (`billing`, `documents`, `identity`):** No physical `DELETE` on issued invoices, accepted offers/mandates, document versions, or audit events.
4. **Idempotency Store:** Unique index on `(actor_id, operation, idempotency_key)` with request body SHA-256 hash.
5. **Outbox/Inbox:** Transactional outbox table in each module's schema (or shared outbox table with module discriminator) committed in the same `DbContext` transaction as the aggregate mutation.
