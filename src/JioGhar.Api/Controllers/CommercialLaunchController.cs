using System.Text.Json;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.CRM.Domain;
using JioGhar.Modules.CRM.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateAssistanceGrantRequest(Guid AssistantUserId, string Scope, string Purpose, int ExpiryHours = 72);
public sealed record CreateOwnerIntakeRequest(string VerifiedContact, string TransactionIntent, string Locality, string Pincode, string Configuration, long IndicativeAmountPaise, bool AssistanceRequested, string SourceChannel = "Direct", string? CampaignCode = null, bool ConsentRecorded = true);
public sealed record AssignIntakeRequest(Guid StaffUserId, DateTimeOffset FollowUpAtUtc);
public sealed record ScheduleIntakeRequest(DateTimeOffset VisitAtUtc, string? Notes);
public sealed record IntakeOutcomeRequest(OwnerIntakeStatus Status, string? Notes);
public sealed record CreateSourcingCaseRequest(Guid? ProfileId, string TransactionIntent, IReadOnlyList<string> Localities, long? MinBudgetPaise, long MaxBudgetPaise, string Configuration, string DesiredTiming, string ContactPreference, bool ConsentRecorded);
public sealed record AssignSourcingCaseRequest(Guid RmUserId, string Priority, DateTimeOffset NextFollowUpAtUtc);
public sealed record LinkSourcingMatchesRequest(IReadOnlyList<Guid> ListingIds);
public sealed record CloseSourcingCaseRequest(SourcingCaseStatus Status, string? Reason);
public sealed record CreateOutreachCampaignRequest(string CampaignCode, string SocietyName, string ServiceZoneCode, string PermissionEvidenceRef, string Channel, string LandingRoute, int PromotionQuota, long BudgetPaise, DateTimeOffset EffectiveFromUtc, DateTimeOffset EffectiveToUtc);
public sealed record CreateReferralRequest(string? ReferredContact);
public sealed record ClaimReferralRequest(string ReferralCode, string VerifiedContact, string TransactionIntent, string Locality, string Pincode, string Configuration, long IndicativeAmountPaise, bool ConsentRecorded);
public sealed record RecordOperatingCostRequest(Guid? CaseId, string? CampaignCode, string Category, bool IsVariableCost, long AmountPaise, string AllocationBasis, string Description, DateOnly IncurredDate);
public sealed record CorrectOperatingCostRequest(long NewAmountPaise, string Reason);

/// <summary>
/// BRD V3.2 Part VI (BL-001..BL-018): Public Home, Share, Assistance Grants, Owner Intakes, Find My Home Sourcing, Campaigns, Referrals & Opex.
/// </summary>
[ApiController]
public sealed class CommercialLaunchController(
    CatalogueDbContext catalogueDb,
    CrmDbContext crmDb,
    ConfigurationDbContext configDb,
    ServiceBillingDbContext billingDb,
    IdentityDbContext identityDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("/api/v1/catalogue/home")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicHome([FromQuery] string? zoneCode = null, CancellationToken ct = default)
    {
        var zones = await configDb.ServiceZones.AsNoTracking()
            .Where(z => z.IsEnabled)
            .Select(z => new { z.Code, z.Name, z.City })
            .ToListAsync(ct);

        var published = await (from l in catalogueDb.Listings.AsNoTracking()
                               join p in catalogueDb.Properties.AsNoTracking() on l.PropertyId equals p.Id
                               where l.Status == ListingStatus.Published
                               orderby l.CreatedAt descending
                               select new
                               {
                                   l.Id,
                                   l.Headline,
                                   TransactionType = l.TransactionType.ToString(),
                                   AskingAmountPaise = l.AskingAmount.Paise,
                                   p.Locality,
                                   p.Pincode,
                                   Category = p.Category.ToString(),
                                   AreaSqFt = p.Area.Value
                               })
            .Take(12)
            .ToListAsync(ct);

        return Ok(new
        {
            BrokerFreePolicy = "Direct owners & verified representatives only; zero independent brokers.",
            ActiveZones = zones,
            SelectedZoneCode = zoneCode ?? zones.FirstOrDefault()?.Code,
            HasEligibleInventory = published.Count > 0,
            FeaturedListings = published,
            EmptyStateRecovery = published.Count == 0
                ? new[] { "Expand locality", "Save requirement & alerts", "Request Find My Home sourcing", "List your property" }
                : Array.Empty<string>()
        });
    }

    [HttpGet("/api/v1/catalogue/share/{listingId:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicShareListing(Guid listingId, CancellationToken ct)
    {
        var row = await (from l in catalogueDb.Listings.AsNoTracking()
                         join p in catalogueDb.Properties.AsNoTracking() on l.PropertyId equals p.Id
                         where l.Id == listingId
                         select new { Listing = l, Property = p }).FirstOrDefaultAsync(ct);

        if (row is null || row.Listing.Status != ListingStatus.Published)
            return StatusCode(410, new ProblemDetails { Title = "Listing unavailable or withdrawn (BL-014)", Status = 410 });

        return Ok(new
        {
            row.Listing.Id,
            row.Listing.Headline,
            TransactionType = row.Listing.TransactionType.ToString(),
            AskingAmountPaise = row.Listing.AskingAmount.Paise,
            row.Property.Locality,
            row.Property.Pincode,
            Category = row.Property.Category.ToString(),
            AreaSqFt = row.Property.Area.Value,
            CanonicalUrl = $"/properties/{row.Listing.Id}"
        });
    }

    [HttpPost("/api/v1/listings/{listingId:guid}/assistance-grants")]
    [Authorize]
    public async Task<IActionResult> CreateAssistanceGrant(Guid listingId, [FromBody] CreateAssistanceGrantRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var prop = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null || prop.PrimaryOwnerUserId != currentUser.UserId.Value) return Forbid();

        var grant = OwnerAssistanceGrant.Grant(
            listingId, currentUser.UserId.Value, req.AssistantUserId, req.Scope, req.Purpose,
            dateTimeProvider.UtcNow.AddHours(Math.Clamp(req.ExpiryHours, 1, 720)));
        catalogueDb.OwnerAssistanceGrants.Add(grant);
        await catalogueDb.SaveChangesAsync(ct);
        return Created($"/api/v1/listings/{listingId}/assistance-grants", grant);
    }

    [HttpGet("/api/v1/listings/{listingId:guid}/assistance-grants")]
    [Authorize]
    public async Task<IActionResult> ListAssistanceGrants(Guid listingId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var prop = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null || (prop.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("Administrator") && !User.IsInRole("OperationsManager")))
            return Forbid();

        var grants = await catalogueDb.OwnerAssistanceGrants.AsNoTracking()
            .Where(g => g.ListingId == listingId)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync(ct);
        return Ok(grants);
    }

    [HttpPost("/api/v1/listings/{listingId:guid}/assistance-grants/{grantId:guid}/revoke")]
    [Authorize]
    public async Task<IActionResult> RevokeAssistanceGrant(Guid listingId, Guid grantId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var grant = await catalogueDb.OwnerAssistanceGrants.FirstOrDefaultAsync(g => g.Id == grantId && g.ListingId == listingId, ct);
        if (grant is null) return NotFound();
        if (grant.OwnerUserId != currentUser.UserId.Value) return Forbid();

        grant.Revoke(dateTimeProvider.UtcNow);
        await catalogueDb.SaveChangesAsync(ct);
        return Ok(new { grant.Id, grant.RevokedAtUtc });
    }

    [HttpPost("/api/v1/crm/owner-intakes")]
    [Authorize]
    public async Task<IActionResult> CreateOwnerIntake([FromBody] CreateOwnerIntakeRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!req.ConsentRecorded)
            return BadRequest(new ProblemDetails { Title = "Explicit consent is required (BL-004)", Status = 400 });

        var user = await identityDb.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == currentUser.UserId.Value, ct);
        if (user is null) return Unauthorized();
        var serverVerifiedContact = user.NormalizedMobile;

        var rawIdem = Request.Headers["Idempotency-Key"].FirstOrDefault();
        var idem = string.IsNullOrWhiteSpace(rawIdem)
            ? $"{currentUser.UserId}:intake:{req.Pincode}:{req.Configuration}:{req.TransactionIntent}"
            : $"{currentUser.UserId}:intake:{rawIdem.Trim()}";
        var existing = await crmDb.OwnerIntakes.AsNoTracking().FirstOrDefaultAsync(i => i.IdempotencyKey == idem, ct);
        if (existing is not null)
        {
            if (!string.Equals(existing.Pincode, req.Pincode.Trim(), StringComparison.Ordinal) ||
                !string.Equals(existing.TransactionIntent, req.TransactionIntent.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                return Conflict(new ProblemDetails { Title = "Idempotency-Key reused with different intake payload", Status = 409 });
            }
            return Ok(existing);
        }

        var intake = OwnerIntake.Create(
            currentUser.UserId.Value, serverVerifiedContact, req.TransactionIntent, req.Locality, req.Pincode,
            req.Configuration, req.IndicativeAmountPaise, req.AssistanceRequested, req.SourceChannel, req.CampaignCode,
            req.ConsentRecorded, idem);
        crmDb.OwnerIntakes.Add(intake);
        await crmDb.SaveChangesAsync(ct);
        return Created($"/api/v1/crm/owner-intakes/{intake.Id}", intake);
    }

    [HttpGet("/api/v1/crm/owner-intakes/my")]
    [Authorize]
    public async Task<IActionResult> GetMyOwnerIntakes(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        return Ok(await crmDb.OwnerIntakes.AsNoTracking()
            .Where(i => i.OwnerUserId == currentUser.UserId.Value)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(ct));
    }

    [HttpGet("/api/v1/crm/owner-intakes/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager,FieldExecutive")]
    public async Task<IActionResult> GetOwnerIntakeQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, [FromQuery] string? status = null, [FromQuery] string? search = null, [FromQuery] string? sort = null, CancellationToken ct = default)
    {
        try
        {
            var safePage = Math.Max(1, page);
            var safeSize = Math.Clamp(pageSize, 1, 100);
            var query = crmDb.OwnerIntakes.AsNoTracking();
            if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<OwnerIntakeStatus>(status.Trim(), true, out var parsedIntakeStatus))
                query = query.Where(i => i.Status == parsedIntakeStatus);
            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLowerInvariant();
                query = query.Where(i => i.Locality.ToLower().Contains(term) || i.Pincode.Contains(term) || i.Configuration.ToLower().Contains(term));
            }
            var totalCount = await query.CountAsync(ct);
            var ordered = string.Equals(sort, "followup", StringComparison.OrdinalIgnoreCase)
                ? query.OrderBy(i => i.FollowUpAtUtc ?? DateTimeOffset.MaxValue)
                : query.OrderByDescending(i => i.CreatedAt);
            var items = await ordered
                .Skip((safePage - 1) * safeSize).Take(safeSize)
                .Select(i => new
                {
                    i.Id,
                    i.OwnerUserId,
                    MaskedContact = i.VerifiedContact.Length > 4 ? "******" + i.VerifiedContact.Substring(i.VerifiedContact.Length - 4) : "****",
                    i.TransactionIntent,
                    i.Locality,
                    i.Pincode,
                    i.Configuration,
                    i.IndicativeAmountPaise,
                    i.AssistanceRequested,
                    i.SourceChannel,
                    i.CampaignCode,
                    Status = i.Status.ToString(),
                    i.AssignedStaffUserId,
                    i.FollowUpAtUtc,
                    i.NextAction,
                    i.CreatedAt
                })
                .ToListAsync(ct);
            return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpPost("/api/v1/crm/owner-intakes/{id:guid}/assign")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> AssignOwnerIntake(Guid id, [FromBody] AssignIntakeRequest req, CancellationToken ct)
    {
        var intake = await crmDb.OwnerIntakes.FirstOrDefaultAsync(i => i.Id == id, ct);
        if (intake is null) return NotFound();
        intake.Assign(req.StaffUserId, req.FollowUpAtUtc.ToUniversalTime());
        await crmDb.SaveChangesAsync(ct);
        return Ok(intake);
    }

    [HttpPost("/api/v1/crm/owner-intakes/{id:guid}/schedule")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager,FieldExecutive")]
    public async Task<IActionResult> ScheduleOwnerIntake(Guid id, [FromBody] ScheduleIntakeRequest req, CancellationToken ct)
    {
        var intake = await crmDb.OwnerIntakes.FirstOrDefaultAsync(i => i.Id == id, ct);
        if (intake is null) return NotFound();
        intake.ScheduleAssistance(req.VisitAtUtc.ToUniversalTime(), req.Notes);
        await crmDb.SaveChangesAsync(ct);
        return Ok(intake);
    }

    [HttpPost("/api/v1/crm/owner-intakes/{id:guid}/outcome")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager,FieldExecutive")]
    public async Task<IActionResult> RecordOwnerIntakeOutcome(Guid id, [FromBody] IntakeOutcomeRequest req, CancellationToken ct)
    {
        var intake = await crmDb.OwnerIntakes.FirstOrDefaultAsync(i => i.Id == id, ct);
        if (intake is null) return NotFound();
        intake.RecordOutcome(req.Status, req.Notes);
        await crmDb.SaveChangesAsync(ct);
        return Ok(intake);
    }

    [HttpPost("/api/v1/crm/sourcing-cases")]
    [Authorize]
    public async Task<IActionResult> CreateSourcingCase([FromBody] CreateSourcingCaseRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!req.ConsentRecorded)
            return BadRequest(new ProblemDetails { Title = "Explicit consent is required for Find My Home sourcing (BL-008)", Status = 400 });

        if (req.ProfileId.HasValue)
        {
            var profile = await catalogueDb.SavedRequirementProfiles.AsNoTracking().FirstOrDefaultAsync(p => p.Id == req.ProfileId.Value, ct);
            if (profile is null) return NotFound(new ProblemDetails { Title = "Linked requirement profile not found", Status = 404 });
            if (profile.UserId != currentUser.UserId.Value) return Forbid();
        }

        var rawIdem = Request.Headers["Idempotency-Key"].FirstOrDefault();
        var idem = string.IsNullOrWhiteSpace(rawIdem)
            ? $"{currentUser.UserId}:sourcing:{req.TransactionIntent}:{req.Configuration}:{req.MaxBudgetPaise}"
            : $"{currentUser.UserId}:sourcing:{rawIdem.Trim()}";
        var existing = await crmDb.DemandSourcingCases.AsNoTracking().FirstOrDefaultAsync(s => s.IdempotencyKey == idem, ct);
        if (existing is not null)
        {
            if (existing.MaxBudgetPaise != req.MaxBudgetPaise || !string.Equals(existing.TransactionIntent, req.TransactionIntent.Trim(), StringComparison.OrdinalIgnoreCase))
                return Conflict(new ProblemDetails { Title = "Idempotency-Key reused with different sourcing payload", Status = 409 });
            return Ok(existing);
        }

        var sc = DemandSourcingCase.Create(
            currentUser.UserId.Value, req.ProfileId, req.TransactionIntent, JsonSerializer.Serialize(req.Localities ?? []),
            req.MinBudgetPaise, req.MaxBudgetPaise, req.Configuration, req.DesiredTiming, req.ContactPreference,
            req.ConsentRecorded, idem);
        crmDb.DemandSourcingCases.Add(sc);
        await crmDb.SaveChangesAsync(ct);
        return Created($"/api/v1/crm/sourcing-cases/{sc.Id}", sc);
    }

    [HttpGet("/api/v1/crm/sourcing-cases/my")]
    [Authorize]
    public async Task<IActionResult> GetMySourcingCases(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        return Ok(await crmDb.DemandSourcingCases.AsNoTracking()
            .Where(s => s.CustomerUserId == currentUser.UserId.Value)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(ct));
    }

    [HttpGet("/api/v1/crm/sourcing-cases/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> GetSourcingQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, [FromQuery] string? status = null, [FromQuery] string? search = null, [FromQuery] string? sort = null, CancellationToken ct = default)
    {
        try
        {
            var safePage = Math.Max(1, page);
            var safeSize = Math.Clamp(pageSize, 1, 100);
            var query = crmDb.DemandSourcingCases.AsNoTracking();
            if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<SourcingCaseStatus>(status.Trim(), true, out var parsedSourcingStatus))
                query = query.Where(s => s.Status == parsedSourcingStatus);
            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLowerInvariant();
                query = query.Where(s => s.LocalitiesJson.ToLower().Contains(term) || s.Configuration.ToLower().Contains(term));
            }
            var totalCount = await query.CountAsync(ct);
            var ordered = string.Equals(sort, "followup", StringComparison.OrdinalIgnoreCase)
                ? query.OrderBy(s => s.NextFollowUpAtUtc ?? DateTimeOffset.MaxValue)
                : query.OrderByDescending(s => s.CreatedAt);
            var items = await ordered
                .Skip((safePage - 1) * safeSize).Take(safeSize)
                .Select(s => new
                {
                    s.Id,
                    s.CustomerUserId,
                    s.ProfileId,
                    s.TransactionIntent,
                    s.LocalitiesJson,
                    s.MinBudgetPaise,
                    s.MaxBudgetPaise,
                    s.Configuration,
                    s.DesiredTiming,
                    s.Status,
                    s.AssignedRmUserId,
                    s.Priority,
                    s.NextFollowUpAtUtc,
                    s.CreatedAt
                })
                .ToListAsync(ct);
            return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpPost("/api/v1/crm/sourcing-cases/{id:guid}/assign")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> AssignSourcingCase(Guid id, [FromBody] AssignSourcingCaseRequest req, CancellationToken ct)
    {
        var sc = await crmDb.DemandSourcingCases.FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sc is null) return NotFound();
        sc.Assign(req.RmUserId, req.Priority, req.NextFollowUpAtUtc.ToUniversalTime());
        await crmDb.SaveChangesAsync(ct);
        return Ok(sc);
    }

    [HttpPost("/api/v1/crm/sourcing-cases/{id:guid}/match-links")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> LinkSourcingMatches(Guid id, [FromBody] LinkSourcingMatchesRequest req, CancellationToken ct)
    {
        var sc = await crmDb.DemandSourcingCases.FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sc is null) return NotFound();

        var distinctIds = (req.ListingIds ?? []).Distinct().ToList();
        if (distinctIds.Count > 0)
        {
            var publishedCount = await catalogueDb.Listings.AsNoTracking()
                .CountAsync(l => distinctIds.Contains(l.Id) && l.Status == Modules.Catalogue.Domain.ListingStatus.Published, ct);
            if (publishedCount != distinctIds.Count)
                return UnprocessableEntity(new ProblemDetails { Title = "All sourcing match links must reference Published eligible listings", Status = 422 });
        }

        sc.LinkMatches(JsonSerializer.Serialize(distinctIds));
        await crmDb.SaveChangesAsync(ct);
        return Ok(sc);
    }

    [HttpPost("/api/v1/crm/sourcing-cases/{id:guid}/close")]
    [Authorize]
    public async Task<IActionResult> CloseSourcingCase(Guid id, [FromBody] CloseSourcingCaseRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var sc = await crmDb.DemandSourcingCases.FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sc is null) return NotFound();
        var isStaff = User.IsInRole("Administrator") || User.IsInRole("OperationsManager") || User.IsInRole("RelationshipManager");
        if (sc.CustomerUserId != currentUser.UserId.Value && !isStaff)
            return Forbid();
        if (!isStaff && req.Status is not (SourcingCaseStatus.Withdrawn or SourcingCaseStatus.ClosedUnmatched))
            return UnprocessableEntity(new ProblemDetails { Title = "Customer can only mark a sourcing case Withdrawn or ClosedUnmatched", Status = 422 });

        sc.UpdateStatus(req.Status, req.Reason);
        await crmDb.SaveChangesAsync(ct);
        return Ok(sc);
    }

    [HttpGet("/api/v1/configuration/outreach-campaigns")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ListCampaigns(CancellationToken ct)
    {
        try
        {
            return Ok(await configDb.OutreachCampaigns.AsNoTracking().OrderByDescending(c => c.CreatedAt).ToListAsync(ct));
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0045", ex);
        }
    }

    [HttpPost("/api/v1/configuration/outreach-campaigns")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> CreateCampaign([FromBody] CreateOutreachCampaignRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var camp = OutreachCampaign.Create(
            req.CampaignCode, req.SocietyName, req.ServiceZoneCode, req.PermissionEvidenceRef,
            req.Channel, req.LandingRoute, req.PromotionQuota, req.BudgetPaise,
            req.EffectiveFromUtc.ToUniversalTime(), req.EffectiveToUtc.ToUniversalTime(), currentUser.UserId.Value);
        configDb.OutreachCampaigns.Add(camp);
        await configDb.SaveChangesAsync(ct);
        return Created($"/api/v1/campaigns/{camp.CampaignCode}", camp);
    }

    [HttpPost("/api/v1/configuration/outreach-campaigns/{id:guid}/activate")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ActivateCampaign(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var camp = await configDb.OutreachCampaigns.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (camp is null) return NotFound();
        if (camp.CreatedByUserId == currentUser.UserId.Value && camp.CreatedByUserId != Guid.Empty) return Forbid();
        camp.Activate(currentUser.UserId.Value);
        await configDb.SaveChangesAsync(ct);
        return Ok(camp);
    }

    [HttpGet("/api/v1/campaigns/{code}")]
    [AllowAnonymous]
    public async Task<IActionResult> ResolveCampaignQr(string code, CancellationToken ct)
    {
        var normalized = code.Trim().ToUpperInvariant();
        var camp = await configDb.OutreachCampaigns.AsNoTracking().FirstOrDefaultAsync(c => c.CampaignCode == normalized, ct);
        var now = dateTimeProvider.UtcNow;
        if (camp is null || camp.Status != CampaignStatus.Active || camp.EffectiveToUtc < now)
            return Ok(new { Active = false, FallbackRoute = "/list-property", Message = "Campaign inactive; using standard intake." });

        var actor = currentUser.UserId?.ToString() ?? HttpContext.Connection.RemoteIpAddress?.ToString() ?? "anon";
        var dedupe = $"{normalized}:first:{actor}:{now:yyyyMMdd}";
        if (!await configDb.CampaignAttributionEvents.AnyAsync(e => e.DedupeKey == dedupe, ct))
        {
            configDb.CampaignAttributionEvents.Add(CampaignAttributionEvent.Record(normalized, "FirstTouch", camp.Channel, actor, dedupe, now));
            await configDb.SaveChangesAsync(ct);
        }

        return Ok(new { Active = true, camp.CampaignCode, camp.SocietyName, camp.ServiceZoneCode, camp.LandingRoute, camp.Channel });
    }

    [HttpGet("/api/v1/crm/referrals/my")]
    [Authorize]
    public async Task<IActionResult> GetMyReferrals(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        return Ok(await crmDb.OwnerReferrals.AsNoTracking()
            .Where(r => r.ReferrerUserId == currentUser.UserId.Value)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(ct));
    }

    [HttpPost("/api/v1/crm/referrals")]
    [Authorize]
    public async Task<IActionResult> CreateReferral([FromBody] CreateReferralRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var code = $"JG-REF-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}";
        var referral = OwnerReferral.Create(currentUser.UserId.Value, code, req.ReferredContact);
        crmDb.OwnerReferrals.Add(referral);
        await crmDb.SaveChangesAsync(ct);
        return Created($"/api/v1/crm/referrals/my", referral);
    }

    [HttpPost("/api/v1/crm/referrals/claim")]
    [Authorize]
    public async Task<IActionResult> ClaimReferral([FromBody] ClaimReferralRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!req.ConsentRecorded) return BadRequest(new ProblemDetails { Title = "Consent required", Status = 400 });

        var referral = await crmDb.OwnerReferrals.FirstOrDefaultAsync(r => r.ReferralCode == req.ReferralCode.Trim().ToUpperInvariant(), ct);
        if (referral is null) return NotFound();
        if (referral.ReferrerUserId == currentUser.UserId.Value)
            return UnprocessableEntity(new ProblemDetails { Title = "Self-referral prohibited (BL-013)", Status = 422 });

        var intake = OwnerIntake.Create(
            currentUser.UserId.Value, req.VerifiedContact, req.TransactionIntent, req.Locality, req.Pincode,
            req.Configuration, req.IndicativeAmountPaise, true, "Referral", referral.ReferralCode, true,
            $"ref:{referral.ReferralCode}:{currentUser.UserId}");
        crmDb.OwnerIntakes.Add(intake);
        referral.ClaimByReferredOwner(currentUser.UserId.Value, intake.Id);
        await crmDb.SaveChangesAsync(ct);
        return Ok(new { referral.ReferralCode, IntakeId = intake.Id, Status = referral.Status.ToString(), RewardsEnabled = false });
    }

    [HttpGet("/api/v1/billing/operating-costs")]
    [Authorize(Roles = "Administrator,FinanceUser,OperationsManager")]
    public async Task<IActionResult> ListOperatingCosts([FromQuery] int page = 1, [FromQuery] int pageSize = 50, CancellationToken ct = default)
    {
        try
        {
            var safePage = Math.Max(1, page);
            var safeSize = Math.Clamp(pageSize, 1, 100);
            var query = billingDb.OperatingCosts.AsNoTracking();
            var totalCount = await query.CountAsync(ct);
            var items = await query.OrderByDescending(c => c.IncurredDate)
                .Skip((safePage - 1) * safeSize).Take(safeSize).ToListAsync(ct);
            return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0046", ex);
        }
    }

    [HttpPost("/api/v1/billing/operating-costs")]
    [Authorize(Roles = "Administrator,FinanceUser,OperationsManager")]
    public async Task<IActionResult> RecordOperatingCost([FromBody] RecordOperatingCostRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var rec = OperatingCostRecord.Record(
            req.CaseId, req.CampaignCode, req.Category, req.IsVariableCost,
            req.AmountPaise, req.AllocationBasis, req.Description, req.IncurredDate, currentUser.UserId.Value);
        billingDb.OperatingCosts.Add(rec);
        await billingDb.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/operating-costs", rec);
    }

    [HttpPost("/api/v1/billing/operating-costs/{id:guid}/approve")]
    [Authorize(Roles = "Administrator,FinanceUser")]
    public async Task<IActionResult> ApproveOperatingCost(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var rec = await billingDb.OperatingCosts.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (rec is null) return NotFound();
        if (rec.RecordedByUserId == currentUser.UserId.Value && rec.RecordedByUserId != Guid.Empty) return Forbid();
        rec.Approve(currentUser.UserId.Value);
        await billingDb.SaveChangesAsync(ct);
        return Ok(rec);
    }

    [HttpPost("/api/v1/billing/operating-costs/{id:guid}/correct")]
    [Authorize(Roles = "Administrator,FinanceUser")]
    public async Task<IActionResult> CorrectOperatingCost(Guid id, [FromBody] CorrectOperatingCostRequest req, CancellationToken ct)
    {
        var rec = await billingDb.OperatingCosts.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (rec is null) return NotFound();
        rec.Correct(req.NewAmountPaise, req.Reason);
        await billingDb.SaveChangesAsync(ct);
        return Ok(rec);
    }
}
