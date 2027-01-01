# JioGhar — Backup & Restore Guide (`NFR-005`, `TAT-020`)

- **Targets:** RPO <= 15 minutes; RTO <= 4 hours.
- **PostgreSQL:** Automated WAL archiving + daily logical `pg_dump` verification.
- **Private Object Store:** Versioning + soft-delete + geo-redundant replication in production.
- **Mandatory Post-Restore Sequence (before opening traffic):**
  1. Restore database to point-in-time and verify PostGIS + all 12 schemas.
  2. Restore private object store and verify `DocumentVersion` checksums.
  3. Replay deletion tombstones and session/grant revocations (`DWF-016`, `BFR-049`).
  4. Verify outbox/inbox deduplication state so no duplicate payment/refund/notification fires.
