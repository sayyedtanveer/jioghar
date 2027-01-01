# JioGhar — API Architecture

## 1. Core Standards
- **Style:** ASP.NET Core Controller-based REST Web API (no Minimal APIs for business endpoints).
- **Base Path:** `/api/v1/...`
- **Format:** JSON (`camelCase`), UUID IDs, ISO-8601 UTC timestamps, integer `paise` for money.
- **Pagination:** Cursor-based (`cursor`, `limit` default 20, max 100) for feeds/search; deterministic sorting.
- **Concurrency:** `ETag` response header and `If-Match` request header on mutable aggregates; stale versions return `412 Precondition Failed` (`VERSION_CONFLICT`).
- **Idempotency:** `Idempotency-Key` required on high-value mutations (visits, offers, deals, invoices, payment orders, refunds). Body mismatch returns `409 Conflict`.
- **Errors:** `application/problem+json` (RFC 9457) with `type`, `title`, `status`, `code`, `detail`, `traceId`, optional `fieldErrors`, optional `blockingRequirements`.
- **Standard Error Codes:** `AUTH_REQUIRED`, `ACCESS_DENIED`, `INVALID_INPUT`, `VERSION_CONFLICT`, `RESOURCE_NOT_FOUND`, `LISTING_UNAVAILABLE`, `SLOT_CONFLICT`, `OFFER_EXPIRED`, `PROPERTY_ALREADY_RESERVED`, `DOCUMENT_SCAN_PENDING`, `DOCUMENT_ACCESS_EXPIRED`, `GATE_BLOCKED`, `PAYMENT_UNCONFIRMED`, `PROVIDER_UNAVAILABLE`.
- **OpenAPI:** Generated via `Microsoft.AspNetCore.OpenApi` / Swashbuckle and synced to `contracts/openapi.v1.yaml` and `apps/jioghar-web/projects/api-client/`.
