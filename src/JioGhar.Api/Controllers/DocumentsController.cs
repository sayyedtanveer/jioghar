using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.Documents.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record DocumentReviewPayload(bool Accepted, string? Reason);
public sealed record WaiveRequirementRequest(string Reason);
public sealed record GenerateChecklistRequest(Guid CaseId, bool IsSale, bool HasCoOwners, bool HasRepresentative, bool HasMortgage, bool IsNri, bool IsRestrictedTenure);
public sealed record RecordScanResultRequest(bool IsClean);
public sealed record ShareDocumentRequest(Guid DocumentVersionId, Guid RecipientUserId, string Purpose, int ValidMinutes = 60);

[ApiController]
[Route("api/v1/documents")]
public sealed class DocumentsController(
    DocumentsDbContext db,
    CatalogueDbContext catalogueDb,
    OffersAndDealsDbContext dealsDb,
    IPrivateObjectStore objectStore,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("catalog")]
    [Authorize]
    public IActionResult GetCatalog([FromQuery] bool isSale = true)
    {
        var items = ChecklistEngine.Generate(Guid.Empty, isSale, true, true, true, true, true)
            .Select(i => new { i.DocumentCode, i.Title, Gate = i.RequiredGate.ToString(), Basis = i.Basis.ToString() })
            .ToList();
        return Ok(new { TotalCount = items.Count, Items = items });
    }

    [HttpPost("checklist/generate")]
    [Authorize]
    public async Task<IActionResult> GenerateChecklist([FromBody] GenerateChecklistRequest req, CancellationToken ct)
    {
        if (!await CanAccessCaseAsync(req.CaseId, ct)) return Forbid();
        var items = ChecklistEngine.Generate(req.CaseId, req.IsSale, req.HasCoOwners, req.HasRepresentative, req.HasMortgage, req.IsNri, req.IsRestrictedTenure);
        db.ChecklistRequirements.AddRange(items);
        await db.SaveChangesAsync(ct);
        return Ok(items.Select(i => new { i.Id, i.DocumentCode, i.Title, Gate = i.RequiredGate.ToString(), Basis = i.Basis.ToString(), Status = i.Status.ToString() }));
    }

    [HttpGet("checklist/{caseId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetChecklist(Guid caseId, CancellationToken ct)
    {
        if (!await CanAccessCaseAsync(caseId, ct)) return Forbid();
        var items = await db.ChecklistRequirements.AsNoTracking()
            .Where(r => r.CaseId == caseId)
            .OrderBy(r => r.RequiredGate).ThenBy(r => r.DocumentCode)
            .Select(r => new { r.Id, r.DocumentCode, r.Title, Gate = r.RequiredGate.ToString(), Basis = r.Basis.ToString(), Status = r.Status.ToString(), r.NotApplicableReason })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("checklist/{requirementId:guid}/waive")]
    [Authorize(Roles = "LegalReviewer,VerificationReviewer")]
    public async Task<IActionResult> WaiveRequirement(Guid requirementId, [FromBody] WaiveRequirementRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var item = await db.ChecklistRequirements.FirstOrDefaultAsync(r => r.Id == requirementId, ct);
        if (item is null) return NotFound();

        item.MarkNotApplicable(currentUser.UserId.Value, req.Reason);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("gates/{caseId:guid}")]
    [Authorize]
    public async Task<IActionResult> EvaluateGates(Guid caseId, [FromQuery] DocumentGate gate, CancellationToken ct)
    {
        if (!await CanAccessCaseAsync(caseId, ct)) return Forbid();
        var items = await db.ChecklistRequirements.AsNoTracking()
            .Where(r => r.CaseId == caseId && r.RequiredGate <= gate && r.Basis != RequirementBasis.Optional && r.Basis != RequirementBasis.NotApplicable)
            .ToListAsync(ct);

        if (items.Count == 0)
        {
            return Ok(new
            {
                CaseId = caseId,
                Gate = gate.ToString(),
                Passed = false,
                Blockers = new[] { new { DocumentCode = "CHECKLIST_MISSING", Title = "No checklist requirements generated for this case.", Gate = gate.ToString(), Status = "Missing" } }
            });
        }

        var blockers = items.Where(i => i.Status != RequirementSatisfactionStatus.Accepted)
            .Select(i => new { i.DocumentCode, i.Title, Gate = i.RequiredGate.ToString(), Status = i.Status.ToString() })
            .ToList();

        return Ok(new { CaseId = caseId, Gate = gate.ToString(), Passed = blockers.Count == 0, Blockers = blockers });
    }

    [HttpPost("{documentVersionId:guid}/scan")]
    [Authorize(Roles = "Administrator,OperationsManager,VerificationReviewer")]
    public async Task<IActionResult> RecordScan(Guid documentVersionId, [FromBody] RecordScanResultRequest req, CancellationToken ct)
    {
        var doc = await db.DocumentVersions.FirstOrDefaultAsync(d => d.Id == documentVersionId, ct);
        if (doc is null) return NotFound();
        doc.RecordScanResult(req.IsClean);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("share")]
    [Authorize]
    public async Task<IActionResult> Share([FromBody] ShareDocumentRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var doc = await db.DocumentVersions.AsNoTracking().FirstOrDefaultAsync(d => d.Id == req.DocumentVersionId, ct);
        if (doc is null) return NotFound();

        var isStaff = User.IsInRole("Administrator") || User.IsInRole("OperationsManager") || User.IsInRole("VerificationReviewer") || User.IsInRole("LegalReviewer");
        if (doc.UploadedByUserId != currentUser.UserId.Value && !isStaff)
            return Forbid();

        var validMinutes = Math.Clamp(req.ValidMinutes, 1, 1440);
        var grant = DocumentAccessGrant.Grant(req.DocumentVersionId, req.RecipientUserId, req.Purpose, dateTimeProvider.UtcNow, TimeSpan.FromMinutes(validMinutes));
        db.AccessGrants.Add(grant);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/documents/grants/{grant.Id}", new { grant.Id, grant.ExpiresAtUtc, MaxDeliveryUrlSeconds = 60 });
    }

    [HttpGet("grants/{grantId:guid}/view")]
    [Authorize]
    public async Task<IActionResult> ViewByGrant(Guid grantId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var grant = await db.AccessGrants.AsNoTracking().FirstOrDefaultAsync(g => g.Id == grantId, ct);
        if (grant is null) return NotFound();

        if (grant.RecipientUserId != currentUser.UserId.Value && !User.IsInRole("Administrator") && !User.IsInRole("LegalReviewer"))
            return Forbid();

        if (!grant.IsActive(dateTimeProvider.UtcNow))
            return StatusCode(403, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/GRANT_EXPIRED_OR_REVOKED",
                Title = "Document access grant expired or revoked",
                Status = 403,
                Detail = "The time-limited access grant is no longer active (DWF-009)."
            });

        var doc = await db.DocumentVersions.AsNoTracking().FirstOrDefaultAsync(d => d.Id == grant.DocumentVersionId, ct);
        if (doc is null) return NotFound();

        return Ok(new
        {
            GrantId = grant.Id,
            doc.Id,
            doc.DocumentCode,
            doc.VersionNumber,
            Status = doc.Status.ToString(),
            grant.Purpose,
            grant.ExpiresAtUtc,
            DeliveryTokenValidSeconds = 60
        });
    }

    [HttpPost("grants/{grantId:guid}/revoke")]
    [Authorize]
    public async Task<IActionResult> RevokeGrant(Guid grantId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var grant = await db.AccessGrants.FirstOrDefaultAsync(g => g.Id == grantId, ct);
        if (grant is null) return NotFound();

        var doc = await db.DocumentVersions.AsNoTracking().FirstOrDefaultAsync(d => d.Id == grant.DocumentVersionId, ct);
        var isStaff = User.IsInRole("Administrator") || User.IsInRole("OperationsManager") || User.IsInRole("LegalReviewer");
        if (doc is not null && doc.UploadedByUserId != currentUser.UserId.Value && !isStaff)
            return Forbid();

        grant.Revoke(dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
    [HttpPost("upload")]
    [Authorize]
    [RequestSizeLimit(20 * 1024 * 1024)]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Upload(
        [FromForm] Guid caseId,
        [FromForm] string documentCode,
        IFormFile file,
        CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (caseId == Guid.Empty) return BadRequest(new ProblemDetails { Title = "caseId is required", Status = 400 });
        if (!await CanAccessCaseAsync(caseId, ct)) return Forbid();
        if (file is null || file.Length == 0) return BadRequest(new ProblemDetails { Title = "Empty file", Status = 400 });

        await using var stream = file.OpenReadStream();
        var key = await objectStore.SaveQuarantineAsync(file.FileName, file.ContentType, stream, cancellationToken: ct);

        var normalizedCode = documentCode.Trim().ToUpperInvariant();
        var existingCount = await db.DocumentVersions.CountAsync(
            d => d.DocumentCode == normalizedCode && d.UploadedByUserId == currentUser.UserId.Value, ct);

        var version = DocumentVersion.CreateUpload(normalizedCode, existingCount + 1, currentUser.UserId.Value, key, caseId);
        db.DocumentVersions.Add(version);

        var reqItem = await db.ChecklistRequirements.FirstOrDefaultAsync(
            r => r.CaseId == caseId && r.DocumentCode == normalizedCode, ct);
        reqItem?.MarkInReview();

        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/documents/{version.Id}", new { version.Id, CaseId = caseId, version.DocumentCode, version.VersionNumber, Status = version.Status.ToString() });
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyDocuments(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var docs = await db.DocumentVersions.AsNoTracking()
            .Where(d => d.UploadedByUserId == currentUser.UserId.Value)
            .OrderByDescending(d => d.CreatedAt)
            .Take(100)
            .Select(d => new { d.Id, d.CaseId, d.DocumentCode, d.VersionNumber, Status = d.Status.ToString(), d.RejectionReason, d.CreatedAt })
            .ToListAsync(ct);
        return Ok(docs);
    }

    [HttpGet("grants/my")]
    [Authorize]
    public async Task<IActionResult> MyGrants(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var grants = await db.AccessGrants.AsNoTracking()
            .Where(g => g.RecipientUserId == uid || g.CreatedBy == uid)
            .OrderByDescending(g => g.CreatedAt)
            .Take(100)
            .Select(g => new { g.Id, g.DocumentVersionId, g.RecipientUserId, g.Purpose, g.ExpiresAtUtc, g.RevokedAtUtc })
            .ToListAsync(ct);
        return Ok(grants);
    }

    [HttpGet("queue")]
    [Authorize(Roles = "VerificationReviewer,LegalReviewer,OperationsManager")]
    public async Task<IActionResult> ReviewQueue(CancellationToken ct)
    {
        var docs = await db.DocumentVersions.AsNoTracking()
            .Where(d => d.Status == DocumentVersionStatus.ScanPending || d.Status == DocumentVersionStatus.ReviewPending)
            .OrderBy(d => d.CreatedAt)
            .Take(100)
            .Select(d => new { d.Id, d.CaseId, d.DocumentCode, d.VersionNumber, d.UploadedByUserId, Status = d.Status.ToString(), d.CreatedAt })
            .ToListAsync(ct);
        return Ok(docs);
    }

    [HttpPost("{documentVersionId:guid}/replace")]
    [Authorize]
    [RequestSizeLimit(20 * 1024 * 1024)]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Replace(Guid documentVersionId, IFormFile file, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (file is null || file.Length == 0) return BadRequest(new ProblemDetails { Title = "Empty file", Status = 400 });

        var prior = await db.DocumentVersions.FirstOrDefaultAsync(d => d.Id == documentVersionId, ct);
        if (prior is null) return NotFound();
        if (prior.UploadedByUserId != currentUser.UserId.Value) return Forbid();

        await using var stream = file.OpenReadStream();
        var key = await objectStore.SaveQuarantineAsync(file.FileName, file.ContentType, stream, cancellationToken: ct);
        var replacement = DocumentVersion.CreateUpload(prior.DocumentCode, prior.VersionNumber + 1, currentUser.UserId.Value, key, prior.CaseId);
        db.DocumentVersions.Add(replacement);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/documents/{replacement.Id}", new { replacement.Id, replacement.DocumentCode, replacement.VersionNumber, Status = replacement.Status.ToString() });
    }

    [HttpPost("{documentVersionId:guid}/review")]
    [Authorize(Roles = "VerificationReviewer,LegalReviewer")]
    public async Task<IActionResult> Review(Guid documentVersionId, [FromBody] DocumentReviewPayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var doc = await db.DocumentVersions.FirstOrDefaultAsync(d => d.Id == documentVersionId, ct);
        if (doc is null) return NotFound();

        doc.Review(currentUser.UserId.Value, req.Accepted, req.Reason);

        if (req.Accepted && doc.CaseId.HasValue)
        {
            var checklistItem = await db.ChecklistRequirements.FirstOrDefaultAsync(
                r => r.CaseId == doc.CaseId.Value && r.DocumentCode == doc.DocumentCode, ct);
            checklistItem?.MarkAccepted();
        }

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("{documentVersionId:guid}/download")]
    [Authorize]
    public async Task<IActionResult> Download(Guid documentVersionId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var doc = await db.DocumentVersions.AsNoTracking().FirstOrDefaultAsync(d => d.Id == documentVersionId, ct);
        if (doc is null) return NotFound();

        var isStaff = User.IsInRole("Administrator") || User.IsInRole("OperationsManager") || User.IsInRole("VerificationReviewer") || User.IsInRole("LegalReviewer");
        var hasGrant = await db.AccessGrants.AsNoTracking()
            .AnyAsync(g => g.DocumentVersionId == documentVersionId && g.RecipientUserId == currentUser.UserId.Value && g.RevokedAtUtc == null && g.ExpiresAtUtc > dateTimeProvider.UtcNow, ct);
        if (doc.UploadedByUserId != currentUser.UserId.Value && !isStaff && !hasGrant)
            return Forbid();

        var stream = await objectStore.OpenReadAsync(doc.PrivateObjectKey, ct);
        return File(stream, "application/octet-stream", $"{doc.DocumentCode}_v{doc.VersionNumber}");
    }

    private async Task<bool> CanAccessCaseAsync(Guid caseId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return false;
        if (User.IsInRole("Administrator") || User.IsInRole("OperationsManager") || User.IsInRole("VerificationReviewer") || User.IsInRole("LegalReviewer") || User.IsInRole("RelationshipManager"))
            return true;

        var uid = currentUser.UserId.Value;
        var ownsListing = await (from l in catalogueDb.Listings.AsNoTracking()
                                 join p in catalogueDb.Properties.AsNoTracking() on l.PropertyId equals p.Id
                                 where l.Id == caseId && p.PrimaryOwnerUserId == uid
                                 select l.Id).AnyAsync(ct);
        if (ownsListing) return true;

        return await dealsDb.Deals.AsNoTracking().AnyAsync(d => d.Id == caseId && (d.BuyerUserId == uid || d.OwnerUserId == uid), ct);
    }
}
