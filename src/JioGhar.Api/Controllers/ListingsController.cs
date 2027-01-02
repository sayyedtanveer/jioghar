using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Contracts;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.Documents.Infrastructure.Persistence;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.Modules.TrustAndVerification.Domain;
using JioGhar.Modules.TrustAndVerification.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record UpdateListingDraftRequest(
    int DraftStep,
    string? DraftPayloadJson,
    string? Headline,
    long? AskingAmountPaise,
    string? ChangeSummary = null);

public sealed record RequestListingChangesRequest(string Reason);

public sealed record CreateListingDraftRequest(
    string BuildingOrSocietyName,
    string Locality,
    string Pincode,
    string PrivateUnitNumber,
    PropertyCategory Category,
    decimal AreaValue,
    AreaBasis AreaBasis,
    AreaUnit AreaUnit,
    double ApproxLatitude,
    double ApproxLongitude,
    TransactionType TransactionType,
    long AskingAmountPaise,
    string Headline,
    long? SecurityDepositPaise = null,
    long? MonthlyMaintenancePaise = null);

public sealed record PublicListingSummaryDto(
    Guid ListingId,
    string TransactionType,
    string Category,
    string Locality,
    string Pincode,
    string Headline,
    long AskingAmountPaise,
    decimal AreaValue,
    string AreaBasis,
    string AreaUnit,
    double ApproxLatitude,
    double ApproxLongitude,
    string Status);

[ApiController]
[Route("api/v1/listings")]
public sealed class ListingsController(
    CatalogueDbContext db,
    DocumentsDbContext documentsDb,
    TrustAndVerificationDbContext trustDb,
    ServiceBillingDbContext billingDb,
    ConfigurationDbContext configDb,
    IPrivateObjectStore objectStore,
    IConfigurationQueries configQueries,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    /// <summary>
    /// Staff-scoped all-status property directory (Draft, Verification, Published, Paused, Withdrawn, etc.).
    /// Never exposes PrivateUnitNumber.
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Administrator,OperationsManager,ListingModerator,DocumentReviewer,LegalReviewer,RelationshipManager,FieldExecutive")]
    public async Task<IActionResult> StaffDirectory(
        [FromQuery] ListingStatus? status = null,
        [FromQuery] string? locality = null,
        [FromQuery] string? pincode = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 25,
        CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var query = from l in db.Listings.AsNoTracking()
                    join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                    select new { l, p };

        if (status.HasValue)
            query = query.Where(x => x.l.Status == status.Value);
        if (!string.IsNullOrWhiteSpace(locality))
            query = query.Where(x => x.p.Locality.ToLower().Contains(locality.Trim().ToLower()));
        if (!string.IsNullOrWhiteSpace(pincode))
            query = query.Where(x => x.p.Pincode == pincode.Trim());
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(x => x.l.Headline.ToLower().Contains(term) || x.p.BuildingOrSocietyName.ToLower().Contains(term) || x.p.Locality.ToLower().Contains(term));
        }

        var totalCount = await query.CountAsync(ct);
        var rows = await query.OrderByDescending(x => x.l.UpdatedAt)
            .Skip((safePage - 1) * safeSize).Take(safeSize)
            .ToListAsync(ct);

        var items = rows.Select(x => new
        {
            ListingId = x.l.Id,
            x.l.PropertyId,
            x.p.PrimaryOwnerUserId,
            x.p.BuildingOrSocietyName,
            x.p.Locality,
            x.p.Pincode,
            Category = x.p.Category.ToString(),
            TransactionType = x.l.TransactionType.ToString(),
            x.l.Headline,
            AskingAmountPaise = x.l.AskingAmount.Paise,
            Status = x.l.Status.ToString(),
            x.l.Version,
            x.l.OwnerApprovedCurrentRevision,
            x.l.CreatedAt,
            AllowedActions = x.l.Status switch
            {
                ListingStatus.Verification or ListingStatus.ReadyForOwnerApproval => new[] { "request-changes", "publish", "staff-detail" },
                ListingStatus.Published => x.p.PrimaryOwnerUserId == currentUser.UserId ? new[] { "pause", "withdraw", "staff-detail" } : new[] { "staff-detail" },
                _ => new[] { "staff-detail" }
            }
        });

        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    // Submitted listings must be discoverable before a broker-risk case has been scored.
    // Drafts and published records are intentionally excluded; this grants no approval authority.
    [HttpGet("review-queue")]
    [Authorize(Roles = "VerificationReviewer,OperationsManager")]
    public async Task<IActionResult> ReviewQueue(CancellationToken ct)
    {
        var rows = await (from l in db.Listings.AsNoTracking()
                          join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                          where l.Status == ListingStatus.Verification ||
                                l.Status == ListingStatus.ReadyForOwnerApproval
                          orderby l.UpdatedAt descending, l.Id
                          select new { l, p }).Take(100).ToListAsync(ct);
        return Ok(rows.Select(x => new
        {
            ListingId = x.l.Id,
            x.l.Headline,
            x.p.Locality,
            x.p.Pincode,
            Category = x.p.Category.ToString(),
            TransactionType = x.l.TransactionType.ToString(),
            AskingAmountPaise = x.l.AskingAmount.Paise,
            Status = x.l.Status.ToString(),
            x.l.Version,
            x.l.UpdatedAt
        }));
    }

    [HttpGet("{listingId:guid}/staff-detail")]
    [Authorize(Roles = "Administrator,OperationsManager,ListingModerator,DocumentReviewer,LegalReviewer,RelationshipManager,FieldExecutive")]
    public async Task<IActionResult> StaffDetail(Guid listingId, CancellationToken ct)
    {
        var row = await (from l in db.Listings.AsNoTracking()
                         join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                         where l.Id == listingId
                         select new { l, p }).FirstOrDefaultAsync(ct);
        if (row is null) return NotFound();

        return Ok(new
        {
            ListingId = row.l.Id,
            row.l.PropertyId,
            row.p.PrimaryOwnerUserId,
            row.p.BuildingOrSocietyName,
            row.p.Locality,
            row.p.Pincode,
            Category = row.p.Category.ToString(),
            TransactionType = row.l.TransactionType.ToString(),
            row.l.Headline,
            AskingAmountPaise = row.l.AskingAmount.Paise,
            Status = row.l.Status.ToString(),
            row.l.Version,
            row.l.OwnerApprovedCurrentRevision,
            row.l.DraftStep,
            row.l.CreatedAt,
            row.l.UpdatedAt
        });
    }

    /// <summary>
    /// Public search of Published listings only. Never exposes PrivateUnitNumber (BFR-018).
    /// </summary>
    [HttpGet("search")]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<PublicListingSummaryDto>>> SearchPublished(
        [FromQuery] TransactionType? transactionType,
        [FromQuery] string? locality,
        [FromQuery] string? pincode,
        CancellationToken ct)
    {
        var query = from l in db.Listings.AsNoTracking()
                    join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                    where l.Status == ListingStatus.Published
                    select new { l, p };

        if (transactionType.HasValue)
            query = query.Where(x => x.l.TransactionType == transactionType.Value);
        if (!string.IsNullOrWhiteSpace(locality))
            query = query.Where(x => EF.Functions.ILike(x.p.Locality, $"%{locality.Trim()}%"));
        if (!string.IsNullOrWhiteSpace(pincode))
            query = query.Where(x => x.p.Pincode == pincode.Trim());

        var results = await query
            .OrderByDescending(x => x.l.AvailabilityConfirmedAtUtc)
            .Take(50)
            .Select(x => new PublicListingSummaryDto(
                x.l.Id,
                x.l.TransactionType.ToString(),
                x.p.Category.ToString(),
                x.p.Locality,
                x.p.Pincode,
                x.l.Headline,
                x.l.AskingAmount.Paise,
                x.p.Area.Value,
                x.p.Area.Basis.ToString(),
                x.p.Area.Unit.ToString(),
                x.p.ApproxLatitude,
                x.p.ApproxLongitude,
                x.l.Status.ToString()))
            .ToListAsync(ct);

        return Ok(results);
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyListings(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();

        var items = await (from l in db.Listings.AsNoTracking()
                           join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                           where p.PrimaryOwnerUserId == currentUser.UserId.Value
                           orderby l.UpdatedAt descending
                           select new
                           {
                               l.Id,
                               l.PropertyId,
                               p.BuildingOrSocietyName,
                               p.Locality,
                               p.Pincode,
                               TransactionType = l.TransactionType.ToString(),
                               l.Headline,
                               AskingAmountPaise = l.AskingAmount.Paise,
                               Status = l.Status.ToString(),
                               l.OwnerApprovedCurrentRevision,
                               l.Version
                           }).ToListAsync(ct);

        return Ok(items);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateDraft([FromBody] CreateListingDraftRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();

        var isServed = await configQueries.IsPincodeServedAsync(req.Pincode, ct);
        if (!isServed)
        {
            return UnprocessableEntity(new ProblemDetails
            {
                Title = "Service zone unavailable",
                Status = 422,
                Detail = $"Pincode {req.Pincode} is not yet enabled for JioGhar managed service (BFR-007)."
            });
        }

        var duplicateExists = await db.Properties.AsNoTracking().AnyAsync(p =>
            p.Pincode == req.Pincode.Trim() &&
            p.BuildingOrSocietyName == req.BuildingOrSocietyName.Trim() &&
            p.PrivateUnitNumber == req.PrivateUnitNumber.Trim(), ct);
        if (duplicateExists)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/DUPLICATE_PROPERTY",
                Title = "Duplicate property detected",
                Status = 409,
                Detail = "A property with this pincode, building/society, and unit number is already registered (BFR-008)."
            });
        }

        var property = Property.Create(
            currentUser.UserId.Value,
            req.BuildingOrSocietyName,
            req.Locality,
            req.Pincode,
            req.PrivateUnitNumber,
            req.Category,
            new PropertyArea(req.AreaValue, req.AreaBasis, req.AreaUnit),
            req.ApproxLatitude,
            req.ApproxLongitude);

        var listing = Listing.CreateDraft(
            property.Id,
            req.TransactionType,
            Money.FromPaise(req.AskingAmountPaise),
            req.Headline,
            req.SecurityDepositPaise.HasValue ? Money.FromPaise(req.SecurityDepositPaise.Value) : null,
            req.MonthlyMaintenancePaise.HasValue ? Money.FromPaise(req.MonthlyMaintenancePaise.Value) : null);

        db.Properties.Add(property);
        db.Listings.Add(listing);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/listings/{listing.Id}", new { listing.Id, PropertyId = property.Id, Status = listing.Status.ToString() });
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();

        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null) return NotFound();

        var isOwnerOrStaff = currentUser.UserId.HasValue &&
            (property.PrimaryOwnerUserId == currentUser.UserId.Value ||
             User.IsInRole("VerificationReviewer") ||
             User.IsInRole("OperationsManager") ||
             User.IsInRole("Administrator"));

        if (listing.Status != ListingStatus.Published && !isOwnerOrStaff)
            return NotFound();

        var media = await db.MediaAssets.AsNoTracking()
            .Where(m => m.ListingId == id)
            .OrderBy(m => m.SortOrder)
            .Select(m => new { m.Id, m.MediaKind, m.Caption, m.SortOrder, m.IsCover })
            .ToListAsync(ct);

        Response.Headers.ETag = $"\"{listing.Version}\"";
        return Ok(new
        {
            listing.Id,
            listing.PropertyId,
            TransactionType = listing.TransactionType.ToString(),
            Category = property.Category.ToString(),
            property.BuildingOrSocietyName,
            property.Locality,
            property.Pincode,
            PrivateUnitNumber = isOwnerOrStaff ? property.PrivateUnitNumber : null,
            listing.Headline,
            AskingAmountPaise = listing.AskingAmount.Paise,
            SecurityDepositPaise = listing.SecurityDeposit?.Paise,
            MonthlyMaintenancePaise = listing.MonthlyMaintenance?.Paise,
            AreaValue = property.Area.Value,
            AreaBasis = property.Area.Basis.ToString(),
            AreaUnit = property.Area.Unit.ToString(),
            property.ApproxLatitude,
            property.ApproxLongitude,
            Status = listing.Status.ToString(),
            listing.Version,
            listing.OwnerApprovedCurrentRevision,
            listing.AvailabilityConfirmedAtUtc,
            DraftStep = isOwnerOrStaff ? listing.DraftStep : (int?)null,
            DraftPayloadJson = isOwnerOrStaff ? listing.DraftPayloadJson : null,
            Media = media
        });
    }

    [HttpPut("{id:guid}/draft")]
    [Authorize]
    public async Task<IActionResult> UpdateDraft(Guid id, [FromBody] UpdateListingDraftRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();

        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value)
            return Forbid();

        var ifMatch = Request.Headers.IfMatch.FirstOrDefault()?.Trim().Trim('"');
        if (string.IsNullOrWhiteSpace(ifMatch))
        {
            return StatusCode(428, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/IF_MATCH_REQUIRED",
                Title = "If-Match header is required",
                Status = 428,
                Detail = $"Supply If-Match: \"{listing.Version}\" when updating a listing draft."
            });
        }
        if (ifMatch != listing.Version.ToString())
        {
            return StatusCode(412, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/PRECONDITION_FAILED",
                Title = "Stale listing version",
                Status = 412,
                Detail = $"If-Match version {ifMatch} does not match current listing version {listing.Version}."
            });
        }

        listing.UpdateDraft(
            req.DraftStep,
            req.DraftPayloadJson,
            req.Headline,
            req.AskingAmountPaise.HasValue ? Money.FromPaise(req.AskingAmountPaise.Value) : null);

        var revCount = await db.ListingRevisions.CountAsync(r => r.ListingId == id, ct);
        db.ListingRevisions.Add(ListingRevision.Record(
            id,
            revCount + 1,
            currentUser.UserId.Value,
            req.ChangeSummary ?? $"Updated draft step {listing.DraftStep}",
            req.DraftPayloadJson,
            dateTimeProvider.UtcNow));

        await db.SaveChangesAsync(ct);
        Response.Headers.ETag = $"\"{listing.Version}\"";
        return Ok(new { listing.Id, listing.Version, listing.DraftStep, listing.OwnerApprovedCurrentRevision, Status = listing.Status.ToString() });
    }

    [HttpGet("{id:guid}/revisions")]
    [Authorize]
    public async Task<IActionResult> GetRevisions(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();
        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || (property.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("VerificationReviewer") && !User.IsInRole("OperationsManager")))
            return Forbid();

        var revs = await db.ListingRevisions.AsNoTracking()
            .Where(r => r.ListingId == id)
            .OrderByDescending(r => r.RevisionNumber)
            .Select(r => new { r.Id, r.RevisionNumber, r.EditedByUserId, r.ChangeSummary, r.RecordedAtUtc })
            .ToListAsync(ct);
        return Ok(revs);
    }

    [HttpPost("{id:guid}/media")]
    [Authorize]
    [RequestSizeLimit(15 * 1024 * 1024)]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadMedia(
        Guid id,
        [FromForm] string mediaKind,
        [FromForm] string? caption,
        [FromForm] int sortOrder,
        [FromForm] bool isCover,
        IFormFile file,
        CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (file is null || file.Length == 0) return BadRequest(new ProblemDetails { Title = "Empty media file", Status = 400 });

        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();
        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value)
            return Forbid();

        var ifMatch = Request.Headers.IfMatch.FirstOrDefault()?.Trim().Trim('"');
        if (string.IsNullOrWhiteSpace(ifMatch))
        {
            return StatusCode(428, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/IF_MATCH_REQUIRED",
                Title = "If-Match header is required",
                Status = 428,
                Detail = $"Supply If-Match: \"{listing.Version}\" when updating a listing draft."
            });
        }
        if (ifMatch != listing.Version.ToString())
        {
            return StatusCode(412, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/PRECONDITION_FAILED",
                Title = "Stale listing version",
                Status = 412,
                Detail = $"If-Match version {ifMatch} does not match current listing version {listing.Version}."
            });
        }

        await using var stream = file.OpenReadStream();
        var key = await objectStore.SaveQuarantineAsync(file.FileName, file.ContentType, stream, cancellationToken: ct);
        var asset = MediaAsset.Create(id, currentUser.UserId.Value, key, mediaKind, caption, sortOrder, isCover, dateTimeProvider.UtcNow);
        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/listings/{id}/media/{asset.Id}", new { asset.Id, asset.MediaKind, asset.SortOrder, asset.IsCover });
    }

    [HttpGet("{id:guid}/media")]
    [AllowAnonymous]
    public async Task<IActionResult> GetMedia(Guid id, CancellationToken ct)
    {
        var items = await db.MediaAssets.AsNoTracking()
            .Where(m => m.ListingId == id)
            .OrderBy(m => m.SortOrder)
            .Select(m => new { m.Id, m.MediaKind, m.Caption, m.SortOrder, m.IsCover, m.UploadedAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("{id:guid}/pause")]
    [Authorize]
    public async Task<IActionResult> Pause(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();
        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value) return Forbid();

        listing.Pause();
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/withdraw")]
    [Authorize]
    public async Task<IActionResult> Withdraw(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();
        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value) return Forbid();

        listing.Withdraw();
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/reconfirm")]
    [Authorize]
    public async Task<IActionResult> Reconfirm(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();
        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value) return Forbid();

        listing.ReconfirmAvailability(dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/request-changes")]
    [Authorize(Roles = "VerificationReviewer,OperationsManager")]
    public async Task<IActionResult> RequestChanges(Guid id, [FromBody] RequestListingChangesRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();

        listing.RequestChanges();
        var revCount = await db.ListingRevisions.CountAsync(r => r.ListingId == id, ct);
        db.ListingRevisions.Add(ListingRevision.Record(
            id, revCount + 1, currentUser.UserId.Value,
            $"Correction requested: {req.Reason.Trim()}", null, dateTimeProvider.UtcNow));

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("{id:guid}/corrections")]
    [Authorize]
    public async Task<IActionResult> GetCorrections(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();
        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        var isStaff = User.IsInRole("VerificationReviewer") || User.IsInRole("OperationsManager") || User.IsInRole("Administrator");
        if ((property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value) && !isStaff)
            return Forbid();

        var items = await db.ListingRevisions.AsNoTracking()
            .Where(r => r.ListingId == id && r.ChangeSummary.StartsWith("Correction requested:"))
            .OrderByDescending(r => r.RevisionNumber)
            .Select(r => new { r.Id, r.RevisionNumber, r.EditedByUserId, r.ChangeSummary, r.RecordedAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("{id:guid}/owner-approve")]
    [Authorize]
    public async Task<IActionResult> OwnerApprove(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();

        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value)
            return Forbid();

        var ifMatch = Request.Headers.IfMatch.FirstOrDefault()?.Trim().Trim('"');
        if (string.IsNullOrWhiteSpace(ifMatch))
        {
            return StatusCode(428, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/IF_MATCH_REQUIRED",
                Title = "If-Match header is required",
                Status = 428,
                Detail = $"Supply If-Match: \"{listing.Version}\" when updating a listing draft."
            });
        }
        if (ifMatch != listing.Version.ToString())
        {
            return StatusCode(412, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/PRECONDITION_FAILED",
                Title = "Stale listing version",
                Status = 412,
                Detail = $"If-Match version {ifMatch} does not match current listing version {listing.Version}."
            });
        }

        listing.ApproveOwnerRevision();
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/submit")]
    [Authorize]
    public async Task<IActionResult> Submit(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();

        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value)
            return Forbid();

        var ifMatch = Request.Headers.IfMatch.FirstOrDefault()?.Trim().Trim('"');
        if (string.IsNullOrWhiteSpace(ifMatch))
        {
            return StatusCode(428, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/IF_MATCH_REQUIRED",
                Title = "If-Match header is required",
                Status = 428,
                Detail = $"Supply If-Match: \"{listing.Version}\" when updating a listing draft."
            });
        }
        if (ifMatch != listing.Version.ToString())
        {
            return StatusCode(412, new ProblemDetails
            {
                Type = "https://jioghar.in/errors/PRECONDITION_FAILED",
                Title = "Stale listing version",
                Status = 412,
                Detail = $"If-Match version {ifMatch} does not match current listing version {listing.Version}."
            });
        }

        listing.SubmitForVerification();
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/publish")]
    [Authorize(Roles = "VerificationReviewer,OperationsManager")]
    public async Task<IActionResult> Publish(Guid id, CancellationToken ct)
    {
        var listing = await db.Listings.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (listing is null) return NotFound();

        var g1Reqs = await documentsDb.ChecklistRequirements.AsNoTracking()
            .Where(r => r.CaseId == id && r.RequiredGate <= DocumentGate.G1 && r.Basis != RequirementBasis.Optional && r.Basis != RequirementBasis.NotApplicable)
            .ToListAsync(ct);

        if (g1Reqs.Count == 0 || g1Reqs.Any(r => r.Status != RequirementSatisfactionStatus.Accepted))
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/G1_PUBLICATION_GATE_BLOCKED",
                Title = "G1 publication gate blocked",
                Status = 409,
                Detail = "Mandatory G0/G1 checklist must be generated and all required documents accepted before publication."
            });
        }

        var affirmativelyCleared = await trustDb.BrokerRiskCases.AsNoTracking().AnyAsync(
            c => c.ListingId == listing.Id &&
                 (c.Decision == RiskCaseDecision.ClearedVerifiedFamily || c.Decision == RiskCaseDecision.ClearedLegitimateOwner), ct);
        if (!affirmativelyCleared)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/BROKER_RISK_UNRESOLVED",
                Title = "Affirmative broker-risk clearance required",
                Status = 409,
                Detail = "Listing must have an affirmative broker-risk clearance before publication (BFR-065)."
            });
        }

        var hasMandate = await billingDb.Mandates.AsNoTracking().AnyAsync(m => m.ListingId == listing.Id, ct);
        if (!hasMandate)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/MANDATE_REQUIRED",
                Title = "Service mandate required",
                Status = 409,
                Detail = "Owner must accept a service quote and mandate before publication (BFR-016)."
            });
        }

        var today = dateTimeProvider.TodayIst;
        var mandatoryCompliance = await configDb.CompanyComplianceItems.AsNoTracking()
            .Where(c => c.IsMandatoryForPaidTransactions).ToListAsync(ct);
        if (mandatoryCompliance.Count == 0 || mandatoryCompliance.Any(c => !c.IsCurrentlyValid(today)))
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/COMPLIANCE_BLOCKED",
                Title = "Company compliance invalid",
                Status = 409,
                Detail = "Mandatory company compliance items must be valid before publication (BFR-062)."
            });
        }

        listing.MarkVerificationAndRiskPassed(dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
