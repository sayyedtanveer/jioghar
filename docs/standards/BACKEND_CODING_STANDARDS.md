# JioGhar — Backend Coding Standards (.NET 10 / C#)

1. **Controllers Only:** All HTTP endpoints inherit `ControllerBase`, use `[ApiController]`, `[Route("api/v1/...")]`, `[Authorize]`, and dispatch via `ICommandDispatcher` / `IQueryDispatcher`. Never use Minimal APIs for business endpoints.
2. **DDD Aggregates:** Private/protected parameterless constructors for EF Core; static factory methods or guarded constructors; domain methods enforce `IBusinessRule` via `CheckRule(...)`; no unrestricted public setters.
3. **CQRS & Validation:** Every command/query has a dedicated handler and `AbstractValidator<T>` (FluentValidation). Commands own the `IUnitOfWork` transaction boundary.
4. **Money & Time:** Use `Money` (`long Paise`, `string Currency = "INR"`), `DateTimeOffset` in UTC for instants, and `DateOnly` for legal milestone dates.
5. **No Secrets or PII in Logs:** Serilog destructuring policies redact tokens, OTPs, Aadhaar/PAN, bank details, and document contents.
