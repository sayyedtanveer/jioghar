using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.Modules.TrustAndVerification.Domain;
using JioGhar.Modules.TrustAndVerification.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record MandateReviewRequest(Guid ListingId, bool ScopeAndValidityVerified, string Notes);
public sealed record OwnerConfirmRepresentationRequest(Guid ListingId, bool Confirmed);
public sealed record CapacityOverrideRequest(Guid RepresentativeUserId, int ApprovedMaxProperties, string Reason);

[ApiController]
[Route("api/v1/representative")]
public sealed class RepresentativeController(
    TrustAndVerificationDbContext db,
    CatalogueDbContext catalogueDb,
    IdentityDbContext identityDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    /// <summary>
    /// Legal reviewer verifies mandate/POA scope, validity & property match (BFR-071).
    /// </summary>
    [HttpPost("mandate/review")]
    [Authorize(Roles = "LegalReviewer")]
    public async Task<IActionResult> ReviewMandate([FromBody] MandateReviewRequest req, CancellationToken ct)
    {
        var riskCase = await db.BrokerRiskCases.FirstOrDefaultAsync(r => r.ListingId == req.ListingId, ct);
        if (riskCase is null) return NotFound();

        var decision = req.ScopeAndValidityVerified
            ? RiskCaseDecision.ClearedLegitimateOwner
            : RiskCaseDecision.PendingReview;

        riskCase.Resolve(currentUser.UserId ?? Guid.Empty, decision, $"Mandate legal review: {req.Notes}");
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    /// <summary>
    /// Owner independently confirms a representative-submitted listing (BFR-068, BFR-073).
    /// </summary>
    [HttpPost("owner-confirm")]
    [Authorize]
    public async Task<IActionResult> OwnerConfirm([FromBody] OwnerConfirmRepresentationRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == req.ListingId, ct);
        if (listing is null) return NotFound(new ProblemDetails { Title = "Listing not found", Status = 404 });

        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value)
            return Forbid();

        var riskCase = await db.BrokerRiskCases.FirstOrDefaultAsync(r => r.ListingId == req.ListingId, ct);
        if (riskCase is null) return NotFound(new ProblemDetails { Title = "Risk case not found", Status = 404 });

        riskCase.RecordOwnerConfirmation(req.Confirmed, listing.Version, dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);

        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId.Value,
            "OWNER_REPRESENTATION_CONFIRMATION",
            "Listing",
            req.ListingId.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier,
            $"Confirmed={req.Confirmed} at listing version {listing.Version}",
            dateTimeProvider.UtcNow));
        await identityDb.SaveChangesAsync(ct);

        return Ok(new
        {
            req.ListingId,
            OwnerConfirmed = riskCase.OwnerIndependentlyConfirmed,
            riskCase.ConfirmedListingVersion,
            riskCase.OwnerConfirmedAtUtc
        });
    }

    /// <summary>
    /// Returns representative capacity count vs effective limit (default 2 or persisted override, BFR-072).
    /// </summary>
    [HttpGet("capacity")]
    [Authorize]
    public async Task<IActionResult> GetCapacity(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var activeCount = await db.BrokerRiskCases.AsNoTracking()
            .CountAsync(r => r.SubmittedByUserId == uid && r.Decision != RiskCaseDecision.SuspendedSuspectedBroker, ct);

        var latestOverride = await db.CapacityOverrides.AsNoTracking()
            .Where(o => o.RepresentativeUserId == uid)
            .OrderByDescending(o => o.ApprovedAtUtc)
            .FirstOrDefaultAsync(ct);

        var effectiveLimit = latestOverride?.ApprovedMaxProperties ?? 2;
        return Ok(new
        {
            UserId = uid,
            ActiveRepresentedProperties = activeCount,
            DefaultLimit = 2,
            EffectiveLimit = effectiveLimit,
            RequiresManualReview = activeCount >= effectiveLimit
        });
    }

    [HttpPost("capacity/override")]
    [Authorize(Roles = "OperationsManager,LegalReviewer")]
    public async Task<IActionResult> OverrideCapacity([FromBody] CapacityOverrideRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var item = RepresentativeCapacityOverride.Grant(
            req.RepresentativeUserId, req.ApprovedMaxProperties, req.Reason, currentUser.UserId.Value, dateTimeProvider.UtcNow);
        db.CapacityOverrides.Add(item);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/representative/capacity/{item.Id}", new
        {
            item.Id,
            item.RepresentativeUserId,
            item.ApprovedMaxProperties,
            item.ApprovedByUserId,
            item.Reason,
            item.ApprovedAtUtc
        });
    }
}
