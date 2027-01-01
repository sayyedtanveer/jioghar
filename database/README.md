# JioGhar — Manual PostgreSQL Database Setup & Execution Guide

> **Native Windows PostgreSQL 17.5** (No Docker required per `ADR-005`).  
> **Important:** Do NOT run `0015_seed_development_data.sql` against production. Never commit real passwords.

## 1. Setup `jioghar_dev` (Development Database)
1. Connect as `postgres` (superuser) to the `postgres` maintenance database in **pgAdmin 4** or `psql`:
   - Execute `00_prerequisites/0001_create_development_database.sql` (must run outside a transaction block).
   - Edit `<SET_STRONG_LOCAL_PASSWORD>` in `00_prerequisites/0002_create_application_role.sql` and execute it.
2. **Switch connection** to database **`jioghar_dev`** (still as `postgres` superuser):
   - Execute `00_prerequisites/0003_enable_required_extensions.sql`.
     - Note: PostGIS is optional in local dev (`ADR-005`). If you install PostGIS via PostgreSQL Stack Builder, uncomment `CREATE EXTENSION IF NOT EXISTS postgis;`.
   - Execute `00_prerequisites/0004_create_module_schemas.sql`.
3. **Switch connection** to database **`jioghar_dev`** as role **`jioghar`** (or `postgres`):
   - Execute scripts `0005` through `0015` in exact numerical order (see `EXECUTION_ORDER.md`).
4. **Validate:** Execute `16_validation/0016_validation_checks.sql`.

## 2. Setup `jioghar_test` (Isolated Integration Test Database)
1. Create `jioghar_test` (same as `0001`, substituting `jioghar_test`) and grant connect/schema ownership to `jioghar`.
2. Execute `0003` through `0014` (omit `0015` dev seed unless a test requires it) on `jioghar_test`.
3. Set environment variable `JIOGHAR_TEST_CONNECTION` to `jioghar_test`.

## 3. Configure .NET User Secrets & Start API
```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<YOUR_PASSWORD>" --project src/JioGhar.Api/JioGhar.Api.csproj
.\scripts\start-api.ps1
.\scripts\check-health.ps1
```
