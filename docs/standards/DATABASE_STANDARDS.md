# JioGhar — Database Standards (PostgreSQL + PostGIS)

1. **Schema Ownership:** Every module uses `HasDefaultSchema("<module>")` and `__EFMigrationsHistory` scoped to its schema (`HistoryRepository.DefaultTableName` in `<module>`).
2. **Naming:** `snake_case` for tables, columns, indexes (`ix_...`), foreign keys (`fk_...`), unique constraints (`ux_...`), check constraints (`ck_...`).
3. **Required Audit & Concurrency Columns:** `id (uuid)`, `version (integer)`, `created_at (timestamptz)`, `updated_at (timestamptz)`, `created_by (uuid?)`, `updated_by (uuid?)`.
4. **Immutability:** Financial ledgers, accepted offers/mandates, document versions, and audit logs are append-only/versioned; never `DELETE` them.
5. **Migrations:** Expand/contract pattern; no destructive `DROP` in production without explicit approval and backup verification.
