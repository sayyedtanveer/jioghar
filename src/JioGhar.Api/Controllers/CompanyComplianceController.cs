using JioGhar.Application.Abstractions;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record ComplianceStatusResponse(
    bool CanAcceptPaidTransactions,
    IReadOnlyList<string> BlockingReasons,
    IReadOnlyList<ComplianceItemResponse> Items);

public sealed record ComplianceItemResponse(
    Guid Id,
    string Kind,
    string LegalEntityName,
    string? RegistrationNumber,
    string PermittedGeography,
    DateOnly? EffectiveFrom,
    DateOnly? ExpiresOn,
    bool IsMandatoryForPaidTransactions,
    string Status,
    string? EvidenceReference);

public sealed record UploadComplianceEvidenceRequest(string EvidenceReference);
public sealed record CreateComplianceItemRequest(
    ComplianceDocumentKind Kind,
    string LegalEntityName,
    string? RegistrationNumber,
    string PermittedGeography,
    DateOnly? EffectiveFrom,
    DateOnly? ExpiresOn,
    bool IsMandatoryForPaidTransactions);
public sealed record CheckClaimsRequest(string Text);

[ApiController]
[Route("api/v1/company/compliance")]
public sealed class CompanyComplianceController(
    ConfigurationDbContext db,
    IdentityDbContext identityDb,
    IDateTimeProvider dateTimeProvider,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "Administrator,OperationsManager,LegalReviewer")]
    public async Task<ActionResult<IReadOnlyList<ComplianceItemResponse>>> GetAll(CancellationToken ct)
    {
        var items = await db.CompanyComplianceItems.AsNoTracking()
            .OrderBy(x => x.Kind)
            .Select(x => new ComplianceItemResponse(
                x.Id, x.Kind.ToString(), x.LegalEntityName, x.RegistrationNumber,
                x.PermittedGeography, x.EffectiveFrom, x.ExpiresOn,
                x.IsMandatoryForPaidTransactions, x.Status.ToString(), x.EvidenceReference))
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("status")]
    [AllowAnonymous]
    public async Task<ActionResult<ComplianceStatusResponse>> GetStatus(CancellationToken ct)
    {
        var today = dateTimeProvider.TodayIst;
        var items = await db.CompanyComplianceItems.AsNoTracking().ToListAsync(ct);
        var mandatory = items.Where(x => x.IsMandatoryForPaidTransactions).ToList();

        var blockers = new List<string>();
        if (mandatory.Count == 0)
        {
            blockers.Add("No mandatory company RERA / compliance profile configured.");
        }
        else
        {
            foreach (var item in mandatory.Where(m => !m.IsCurrentlyValid(today)))
            {
                blockers.Add($"Mandatory compliance item {item.Kind} is {item.Status} (expires {item.ExpiresOn?.ToString("yyyy-MM-dd") ?? "unset"}).");
            }
        }

        var mapped = items.Select(x => new ComplianceItemResponse(
            x.Id, x.Kind.ToString(), x.LegalEntityName, x.RegistrationNumber,
            x.PermittedGeography, x.EffectiveFrom, x.ExpiresOn,
            x.IsMandatoryForPaidTransactions, x.Status.ToString(), x.EvidenceReference)).ToList();

        return Ok(new ComplianceStatusResponse(blockers.Count == 0, blockers, mapped));
    }

    [HttpPost]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> CreateItem([FromBody] CreateComplianceItemRequest req, CancellationToken ct)
    {
        var item = CompanyComplianceItem.Create(
            req.Kind, req.LegalEntityName, req.RegistrationNumber, req.PermittedGeography,
            req.EffectiveFrom, req.ExpiresOn, req.IsMandatoryForPaidTransactions);
        db.CompanyComplianceItems.Add(item);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/company/compliance/{item.Id}", new { item.Id, Kind = item.Kind.ToString(), Status = item.Status.ToString() });
    }

    [HttpPost("{id:guid}/upload")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> UploadEvidence(Guid id, [FromBody] UploadComplianceEvidenceRequest request, CancellationToken ct)
    {
        var item = await db.CompanyComplianceItems.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (item is null) return NotFound();

        item.AttachEvidence(request.EvidenceReference);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/verify")]
    [Authorize(Roles = "Administrator,LegalReviewer")]
    public async Task<IActionResult> VerifyItem(Guid id, CancellationToken ct)
    {
        var item = await db.CompanyComplianceItems.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (item is null) return NotFound();

        var reviewerId = currentUser.UserId ?? Guid.Empty;
        item.Verify(reviewerId, dateTimeProvider.UtcNow, dateTimeProvider.TodayIst);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    /// <summary>
    /// Audit-ready regulatory export (BFR-088).
    /// </summary>
    [HttpGet("export")]
    [Authorize(Roles = "Administrator,LegalReviewer,OperationsManager")]
    public async Task<IActionResult> Export([FromQuery] string reason, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(reason))
            return BadRequest(new ProblemDetails { Title = "Export reason is required (BFR-088)", Status = 400 });

        var items = await db.CompanyComplianceItems.AsNoTracking()
            .OrderBy(x => x.Kind)
            .ToListAsync(ct);

        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId ?? Guid.Empty,
            "COMPLIANCE_EXPORT",
            "CompanyCompliance",
            "ALL",
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier,
            $"Reason: {reason.Trim()}",
            dateTimeProvider.UtcNow));
        await identityDb.SaveChangesAsync(ct);

        return Ok(new
        {
            ExportedAtUtc = dateTimeProvider.UtcNow,
            RequestedByUserId = currentUser.UserId,
            Reason = reason.Trim(),
            ItemCount = items.Count,
            Items = items.Select(x => new
            {
                x.Id, Kind = x.Kind.ToString(), x.LegalEntityName, x.RegistrationNumber,
                x.PermittedGeography, x.EffectiveFrom, x.ExpiresOn, Status = x.Status.ToString()
            })
        });
    }
}

[ApiController]
[Route("api/v1/content")]
public sealed class MarketingClaimsController : ControllerBase
{
    [HttpGet("claims-policy")]
    [AllowAnonymous]
    public IActionResult GetPolicy() => Ok(new
    {
        PolicyVersion = "2026.12.v2",
        RequiredPositioning = "Direct owner-buyer connection, company-managed E2E service, registered real estate agent.",
        ProhibitedClaims = new[] { "no brokerage", "zero brokerage", "we are not a broker", "clear title guaranteed", "police noc" }
    });

    [HttpPost("claims-check")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public IActionResult CheckClaims([FromBody] CheckClaimsRequest request)
    {
        var violations = MarketingClaimsPolicy.CheckViolations(request.Text);
        return Ok(new { Passed = violations.Count == 0, Violations = violations });
    }
}
