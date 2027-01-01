# JioGhar — API Standards

1. **Versioning:** URI path `/api/v1/...`.
2. **Status Codes:** `200 OK`, `201 Created` (with `Location`), `202 Accepted`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `412 Precondition Failed`, `422 Unprocessable Entity`, `429 Too Many Requests`, `503 Service Unavailable`.
3. **ProblemDetails:** Every error returns `application/problem+json` with `code`, `traceId`, and optional `fieldErrors` / `blockingRequirements`.
4. **Concurrency & Idempotency:** `ETag` + `If-Match` on updates; `Idempotency-Key` on state-creating commands.
5. **Enumeration Protection:** Return `404 RESOURCE_NOT_FOUND` when disclosing existence of another user's private deal/document would leak information.
