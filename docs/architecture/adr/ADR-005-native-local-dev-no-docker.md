# ADR-005: Native Windows Local Development Without Docker

- **Status:** Accepted
- **Date:** 2026-12-29
- **Context:** Docker Desktop and WSL are not installed in the current local development environment, while PostgreSQL 17.5 is installed and running natively on `localhost:5432`.
- **Decision:** Use native Windows execution (`dotnet run`, `npx ng serve`, local PostgreSQL 17.5, and a dev-only private filesystem `IPrivateObjectStore`) for local development and testing (`jioghar_dev` and `jioghar_test`). Keep `docker-compose.yml` optional for future containerized deployments. Use lat/lng bounding-box & SQL distance queries until PostGIS is installed via PostgreSQL Stack Builder.
- **Consequences:** Zero container dependency for local development and automated testing; production still requires Azure Blob Storage and rejects dev adapters via `AllowDemoAdapters = false`.
