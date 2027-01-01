# JioGhar — Configuration Guide

All environment-specific settings use ASP.NET Core `IConfiguration` + Azure Key Vault in non-local environments. Never commit secrets to Git.

## Required Configuration Sections
- `ConnectionStrings:DefaultConnection` (PostgreSQL + PostGIS)
- `Security:CookieAuth` (`CookieName`, `SessionLifetimeMinutes`, `CsrfHeaderName`)
- `Security:StartupGuard` (`AllowDemoAdapters`: `false` in Production)
- `Storage:PrivateBlob` (`ContainerName`, `QuarantineContainerName`, `SignedUrlMaxSeconds`: `60`)
- `BusinessClock` (`TimeZoneId`: `Asia/Kolkata`, `OpenHour`: `9`, `CloseHour`: `19`, `AvailabilityRefreshDays`: `14`)
- `OpenTelemetry` (`ServiceName`: `JioGhar.Api`, `OtlpEndpoint`)
