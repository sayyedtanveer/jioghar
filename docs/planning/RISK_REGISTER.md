# JioGhar — Risk Register

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| `RSK-001` | Missing companion files (`api_contract.yaml`, `document_checklists.csv`, `OwnerBridge_UI_Prototype.html`, etc.) referenced in BRD Section I | Medium | Reconstruct OpenAPI contract & checklist seed directly from BRD Sections B, C, D, E, G without inventing unapproved rules; log in `DECISION_LOG.md`. |
| `RSK-002` | Docker & local `psql` not installed/on PATH in current dev environment | Medium | Configure `docker-compose.yml` for standard PostgreSQL+PostGIS; run unit/architecture tests immediately and document DB integration test prerequisite. |
| `RSK-003` | Concurrent offer acceptance or double-booked visit slots under load | High | Enforce PostgreSQL partial unique index (deals) + range exclusion constraint (visits) + `If-Match` optimistic concurrency. |
| `RSK-004` | Private document leakage via PWA cache or `localStorage` | Critical | Strict `ngsw-config.json` excluding `/api/v1/` and blob URLs; `HttpOnly` cookie sessions; 60s max signed URLs. |
