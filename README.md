# JioGhar

JioGhar is a company-managed property resale and rental platform for Mumbai. It connects owners and buyers or tenants with the staff who verify listings, coordinate visits, manage offers, and guide transactions through handover. The release target is one shared backend for Consumer Web, Consumer Mobile, and Staff/Admin Web.

The [JioGhar Master Implementation BRD V3.2](docs/brd/JioGhar_Master_Implementation_BRD_v3.2.md) is the authoritative specification. The [implementation tracker](docs/planning/IMPLEMENTATION_PROGRESS.md) records delivery progress and acceptance evidence.

## Applications

| Application | Who uses it | Local address |
| --- | --- | --- |
| Consumer Web | Owners, buyers, tenants and authorized representatives | http://localhost:4200 |
| Staff/Admin Web | Operations, relationship managers, field staff, reviewers, finance and administrators | http://localhost:4201 |
| Consumer Mobile | Android and iOS users, using a shared React Native codebase | Expo development server |
| JioGhar API | REST API for all clients | http://localhost:5000 |
| JioGhar Worker | Background processing and outbox handling | Local process |

## Technology and architecture

| Layer | Technology |
| --- | --- |
| API and background jobs | .NET 10 LTS, ASP.NET Core Controllers, dependency injection, CQRS, FluentValidation, Serilog and OpenTelemetry |
| Domain and persistence | Modular monolith, EF Core and PostgreSQL 17.5. PostGIS is optional for native local development |
| Web | Angular 19, strict TypeScript, standalone components, Signals, a mobile-first Consumer PWA and a responsive Staff portal. Shared UI, auth, API client, models and utilities |
| Mobile | React Native, Expo SDK, Expo Router, strict TypeScript, TanStack Query, React Hook Form, Zod and Expo SecureStore |
| Contracts and automation | OpenAPI, xUnit, Jest, frontend contract tests and GitHub Actions |

The twelve backend modules are Identity, Configuration, Catalogue, Trust and Verification, CRM, Visits, Offers and Deals, Documents, Service Billing, Communications, Support, and Reporting. Each module owns its domain and database writes. Modules collaborate through contracts and transactional outbox events. See the [solution architecture](docs/architecture/SOLUTION_ARCHITECTURE.md) and [module architecture](docs/architecture/MODULE_ARCHITECTURE.md).

## Business journeys

1. **Owner onboarding and publication.** Owner signs in by OTP, completes the listing wizard and saves resumable drafts. Ownership evidence, media and documents go through scanning and staff review. The owner can resolve corrections and approve the applicable quote or mandate. Publication depends on ownership verification and the relevant server gates.
2. **Discovery and visits.** Buyers search and review published listings, share requirements, and submit enquiries. CRM routes enquiries to eligible staff. The buyer and team coordinate availability and booking, and the field executive records the visit outcome.
3. **Offers and deal workspace.** Buyer and owner exchange offers and counteroffers. An accepted offer opens the deal workspace for authorized parties and staff. The workspace tracks documents, case status, milestones and next actions.
4. **Legal and registration.** The secure Document Room supports case-scoped evidence and independent review. Applicable agreement revisions go through party approvals and registration evidence is recorded.
5. **Billing and closure.** JioGhar manages its own service quote, invoice, payment and applicable refund workflow. The deal then moves through possession, society transfer and closure according to its gates. Property consideration and deposits stay outside JioGhar service-fee collection.
6. **Staff operations.** The Staff portal supports customer and owner management, acquisition and sourcing, verification, CRM and field visits, legal and document work, billing, configuration, growth, reporting, audit and support. Actions depend on staff role, assignment and record state.

This describes the intended flow. Use the [frontend progress tracker](docs/planning/FRONTEND_PROGRESS.md), [Admin completion tracker](docs/planning/ADMIN_FRONTEND_COMPLETION.md), and [backend progress tracker](docs/planning/BACKEND_PROGRESS.md) to distinguish implemented work from live acceptance and outstanding items.

## Local development

Install the .NET SDK version in [global.json](global.json), Node.js 24 or newer, npm 11 or newer, and native PostgreSQL 17.5. For Android device testing, install Android Studio and the Android SDK. Local iOS builds require macOS and Xcode.

From the repository root in PowerShell:

```powershell
.\scripts\setup-local.ps1
dotnet restore JioGhar.sln

Push-Location apps/jioghar-web
npm ci --legacy-peer-deps
Pop-Location

Push-Location apps/jioghar-mobile
npm ci
Pop-Location
```

Follow the [database execution order](database/EXECUTION_ORDER.md) to create and initialize a local `jioghar_dev` database. Follow that runbook for the applicable patch scripts and validation steps. Use a separate `jioghar_test` database for integration tests. Development seed data belongs only in local development.

Configure both hosts with .NET User Secrets. Replace the example placeholders with your local role and password.

```powershell
$connection = 'Host=localhost;Port=5432;Database=jioghar_dev;Username=<LOCAL_ROLE>;Password=<LOCAL_PASSWORD>'
dotnet user-secrets set 'ConnectionStrings:DefaultConnection' $connection --project src/JioGhar.Api
dotnet user-secrets set 'ConnectionStrings:DefaultConnection' $connection --project src/JioGhar.Worker
Remove-Variable connection
```

Start the API, Worker and both Angular apps from the repository root.

```powershell
.\scripts\start-all.ps1
```

Individual launch scripts are in [scripts](scripts). Check [liveness](http://localhost:5000/health/live), [readiness](http://localhost:5000/health/ready), and the development [Swagger UI](http://localhost:5000/swagger).

For the Android emulator, open a new PowerShell session:

```powershell
Set-Location apps/jioghar-mobile
$env:EXPO_PUBLIC_API_URL = 'http://10.0.2.2:5000'
npx expo start
```

Use `http://localhost:5000` for the iOS Simulator. For a physical device, use the development computer's LAN address and make the API reachable on your trusted network. See the [local development guide](docs/operations/LOCAL_DEVELOPMENT.md) and [configuration guide](docs/operations/CONFIGURATION_GUIDE.md).

### Development logins

Create the seeded accounts by following the development-only steps in the database execution guide. Use the seeded owner or buyer account on the consumer surfaces, and the relevant seeded staff role in the Staff portal. The fixed OTP and hint are provided by the API only under its Development environment. Use [API handoff](docs/planning/API_HANDOFF.md) for the current auth flow and request details.

## Testing

```powershell
# .NET build and tests, from repository root
dotnet build JioGhar.sln
dotnet test JioGhar.sln

# Web builds and contract tests
Push-Location apps/jioghar-web
npx ng build consumer-web
npx ng build staff-web
node --test (Get-ChildItem tests -Filter '*.contract.test.cjs').FullName
Pop-Location

# Mobile type checking and unit tests
Push-Location apps/jioghar-mobile
npx tsc --noEmit
npx jest --runInBand
Pop-Location
```

Set `JIOGHAR_TEST_CONNECTION` to your isolated test database for PostgreSQL-backed integration tests. Use the [screen audit](docs/planning/FRONTEND_SCREEN_AUDIT.md) and [requirement traceability](docs/planning/REQUIREMENT_TRACEABILITY.md) for acceptance checks. A build passing does not establish live end-to-end acceptance.

## Security and domain rules

- Web uses HTTP-only session cookies and CSRF protection. Mobile keeps the short-lived access token in memory and stores the rotating refresh token in Expo SecureStore.
- The server enforces role and case access, G0–G6 verification gates and independent approvals. Document upload, ownership authority and legal title clearance have distinct requirements.
- Private documents remain case-scoped. Approved public listing media follows a separate publishing workflow.
- Money uses integer INR paise. Timestamps are stored in UTC and displayed in IST. Legal milestone dates are date-only values.
- Keep database credentials, access tokens, signing keys, exports and real customer data out of Git. Review the [security architecture](docs/architecture/SECURITY_ARCHITECTURE.md) and [deployment guide](docs/operations/DEPLOYMENT_GUIDE.md) before configuring a shared environment.

## Repository map

| Path | Contents |
| --- | --- |
| [apps/jioghar-web](apps/jioghar-web) | Angular Consumer and Staff apps and shared libraries |
| [apps/jioghar-mobile](apps/jioghar-mobile) | Expo Router app, shared native components and mobile tests |
| [src](src) | API, Worker, shared building blocks and the twelve backend modules |
| [tests](tests) | .NET unit, integration and architecture tests |
| [database](database) | Ordered PostgreSQL scripts, validation and migration register |
| [contracts/openapi](contracts/openapi) | Canonical API contract |
| [docs](docs) | BRD, architecture decisions, UX inventory, progress and operations |
| [infra](infra) | Infrastructure assets |
| [.github/workflows](.github/workflows) | CI for .NET and Angular builds |

For repository conventions see [AGENTS.md](AGENTS.md). For integration gaps see [FRONTEND_API_REQUESTS.md](docs/planning/FRONTEND_API_REQUESTS.md).
