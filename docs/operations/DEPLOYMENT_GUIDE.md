# JioGhar — Deployment, Configuration & Backup/Restore Guides

## Deployment Targets (Azure-Ready)
- `consumer-web` & `staff-web`: Azure Static Web Apps / Storage + CDN.
- `JioGhar.Api` & `JioGhar.Worker`: Azure Container Apps.
- Database: Azure Database for PostgreSQL Flexible Server (PostGIS enabled).
- Storage & Secrets: Private Azure Blob Storage + Azure Key Vault.
- IaC: `infra/bicep/` (parameterized for `dev`, `test`, `staging`, `prod`).

## Configuration & Startup Safety
- Production startup rejects demo adapters, default passwords, and seeded demo accounts (`BFR-061`).
- All fee plans, tax rules (`Form 141` / GST), service zones, and retention schedules are effective-dated configuration in `Configuration`.

## Backup & Restore (`NFR-005`: RPO <= 15m, RTO <= 4h)
- Continuous PITR on PostgreSQL + versioned Blob Storage with soft-delete.
- Restore rehearsal (`TAT-020`) must replay deletion tombstones and access revocations before serving traffic, and verify outbox idempotency.
