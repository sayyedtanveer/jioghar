# JioGhar — Local Development Guide (Native Windows, No Docker Required)

## Prerequisites
- **.NET 10 SDK** (`10.0.404`+)
- **Node.js `v24+`** & **npm `11+`** (set `$env:NODE_OPTIONS = "--use-system-ca"` if npm encounters `UNABLE_TO_VERIFY_LEAF_SIGNATURE`)
- **PostgreSQL 17.5** running natively on `localhost:5432` (PostGIS optional via Stack Builder; non-spatial modules & lat/lng bounding-box queries work without it)

## 1. Configure Local Database Credentials Safely
Never commit database passwords. Store your local connection string in .NET User Secrets:
```powershell
dotnet user-secrets init --project src/JioGhar.Api/JioGhar.Api.csproj
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=jioghar_dev;Username=jioghar;Password=<YOUR_LOCAL_PASSWORD>" --project src/JioGhar.Api/JioGhar.Api.csproj
```
For integration tests, set `JIOGHAR_TEST_CONNECTION` to a separate `jioghar_test` database.

## 2. Native Startup Scripts (`scripts/`)
- `.\scripts\setup-local.ps1` — Validates prerequisites, ports, and `dotnet`/`node` tooling
- `.\scripts\migrate-database.ps1` — Applies EF Core migrations to `jioghar_dev`
- `.\scripts\start-all.ps1` — Launches `JioGhar.Api` (`5000`), `JioGhar.Worker`, `consumer-web` (`4200`), and `staff-web` (`4201`)
- `.\scripts\run-tests.ps1` — Runs `.NET` Unit, Architecture, and Integration tests
- `.\scripts\check-health.ps1` — Probes `/health/live` and `/health/ready`
