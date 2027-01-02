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

## Render API hosting

Create a Render Web Service from the JioGhar repository using the Docker runtime and the root [Dockerfile](../../Dockerfile). Render builds the image and the production API listens on port `10000`. Set the health check to `/health/live`. Configure these values in the service environment before triggering the first deploy.

| Environment key | Value |
| --- | --- |
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ConnectionStrings__DefaultConnection` | Npgsql connection string for the dedicated hosted JioGhar PostgreSQL database. Use the database provider's TLS settings. |
| `Storage__Provider` | `CloudflareR2` |
| `Storage__CloudflareR2__AccountId` | Cloudflare account ID |
| `Storage__CloudflareR2__BucketName` | Private JioGhar R2 bucket name |
| `Storage__CloudflareR2__AccessKeyId` | R2 access key scoped to the private bucket |
| `Storage__CloudflareR2__SecretAccessKey` | Matching R2 secret key |
| `Cors__AllowedOrigins__0` | `https://jioghar.vercel.app` |

Apply the approved production database schema before testing data-backed routes. Skip the development account and test-data scripts. `/health/live` confirms that the hosted process is responding. Verify the database separately with a successful data-backed public read. Verify the production OTP delivery path and authenticated access before connecting public login traffic.

The hosted Angular client sends API requests to its own origin. Configure a Vercel rewrite for `/api/v1/:path*` to the verified Render API HTTPS origin so web cookie authentication and CSRF use the existing same-origin flow. The background worker is a separate host with its own service configuration.

## Backup & Restore (`NFR-005`: RPO <= 15m, RTO <= 4h)
- Continuous PITR on PostgreSQL + versioned Blob Storage with soft-delete.
- Restore rehearsal (`TAT-020`) must replay deletion tombstones and access revocations before serving traffic, and verify outbox idempotency.

## Hosted QA OTP allowlist (not production)

In an explicitly named QA environment, the existing `Security__QaOtp__Target` setting accepts
one to ten distinct, comma-separated exact mobile targets. Use canonical international format
matching the seeded test accounts, with no quotes or backticks. A single target remains supported.
Do not include real customer accounts, wildcards, or duplicate entries. The existing
`Security__QaOtp__Code` stays in secret configuration; never commit or disclose its value.
The override is disabled outside QA, and must be disabled before production deployment.
Removing a target invalidates its outstanding QA challenges. Normal role checks, OTP expiry,
attempt limits, replay protection, and document/publication gates are unchanged.

Before release verify separate owner, reviewer, buyer/tenant and operations roles. Submit only
labelled synthetic QA listings through the owner workflow; require genuine QA evidence, independent
review, owner approval, mandate and compliance gates before publishing. No direct database
status overrides. The test records must not be presented as genuine market listings.
