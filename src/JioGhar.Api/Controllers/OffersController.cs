using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record SubmitOfferRequest(Guid ListingId, long AmountPaise, DateTimeOffset ExpiresAtUtc, bool NonFinalTermsAcknowledged);
public sealed record CounterOfferRequest(long AmountPaise, DateTimeOffset ExpiresAtUtc);

[ApiController]
[Route("api/v1/offers")]
public sealed class OffersController(
    OffersAndDealsDbContext db,
    CatalogueDbContext catalogueDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Submit([FromBody] SubmitOfferRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();

        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == req.ListingId, ct);
        if (listing is null) return NotFound(new ProblemDetails { Title = "Listing not found", Status = 404 });
        if (listing.Status != ListingStatus.Published)
            return Conflict(new ProblemDetails { Title = "Listing not published", Status = 409, Detail = "Offers can only be submitted on published listings." });

        var offer = Offer.Create(
            listing.Id,
            listing.PropertyId,
            currentUser.UserId.Value,
            Money.FromPaise(req.AmountPaise),
            req.ExpiresAtUtc,
            req.NonFinalTermsAcknowledged);

        db.Offers.Add(offer);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/offers/{offer.Id}", new { offer.Id, Status = offer.Status.ToString() });
    }

    [HttpPost("{offerId:guid}/accept")]
    [Authorize]
    public async Task<IActionResult> Accept(Guid offerId, [FromQuery] int? expectedRevision, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var offer = await db.Offers.FirstOrDefaultAsync(o => o.Id == offerId, ct);
        if (offer is null) return NotFound();

        if (expectedRevision.HasValue && offer.RevisionNumber != expectedRevision.Value)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/STALE_OFFER_REVISION",
                Title = "Stale offer revision",
                Status = 409,
                Detail = $"Offer is currently at revision {offer.RevisionNumber}, expected {expectedRevision.Value}."
            });
        }

        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == offer.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value)
            return Forbid();

        var activeDealExists = await db.Deals.AsNoTracking()
            .AnyAsync(d => d.PropertyId == offer.PropertyId && d.Stage != DealStage.Cancelled, ct);

        if (activeDealExists)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/PROPERTY_ALREADY_RESERVED",
                Title = "Property already reserved",
                Status = 409,
                Detail = "Another offer has already been accepted for this property (BFR-029)."
            });
        }

        offer.Accept(dateTimeProvider.UtcNow);
        var caseRef = $"JG-D-{dateTimeProvider.TodayIst.Year}-{Random.Shared.Next(100000, 999999)}";
        var deal = Deal.CreateFromAcceptedOffer(offer, property.PrimaryOwnerUserId, caseRef);
        db.Deals.Add(deal);
        await db.SaveChangesAsync(ct);

        return Ok(new { DealId = deal.Id, deal.CaseReference, Stage = deal.Stage.ToString() });
    }

    [HttpGet("{offerId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetById(Guid offerId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var offer = await db.Offers.AsNoTracking().FirstOrDefaultAsync(o => o.Id == offerId, ct);
        if (offer is null) return NotFound();
        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == offer.PropertyId, ct);
        var isOwner = property is not null && property.PrimaryOwnerUserId == currentUser.UserId.Value;
        var isBuyer = offer.BuyerUserId == currentUser.UserId.Value;
        if (!isOwner && !isBuyer && !User.IsInRole("Administrator") && !User.IsInRole("OperationsManager"))
            return Forbid();

        var isOpen = offer.Status is OfferStatus.Submitted or OfferStatus.Countered;
        var allowed = !isOpen ? Array.Empty<string>()
            : isOwner ? new[] { "accept", "counter", "reject" }
            : isBuyer ? new[] { "counter", "withdraw" }
            : Array.Empty<string>();

        return Ok(new
        {
            offer.Id,
            offer.ListingId,
            offer.PropertyId,
            offer.BuyerUserId,
            offer.RevisionNumber,
            AmountPaise = offer.ProposedAmount.Paise,
            offer.ExpiresAtUtc,
            Status = offer.Status.ToString(),
            AllowedActions = allowed
        });
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyOffers(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;

        var ownedPropertyIds = await catalogueDb.Properties.AsNoTracking()
            .Where(p => p.PrimaryOwnerUserId == uid)
            .Select(p => p.Id)
            .ToListAsync(ct);

        var offers = await db.Offers.AsNoTracking()
            .Where(o => o.BuyerUserId == uid || ownedPropertyIds.Contains(o.PropertyId))
            .OrderByDescending(o => o.UpdatedAt)
            .Select(o => new
            {
                o.Id,
                o.ListingId,
                o.PropertyId,
                o.BuyerUserId,
                o.RevisionNumber,
                AmountPaise = o.ProposedAmount.Paise,
                o.ExpiresAtUtc,
                Status = o.Status.ToString()
            })
            .ToListAsync(ct);

        return Ok(offers);
    }

    [HttpPost("{offerId:guid}/counter")]
    [Authorize]
    public async Task<IActionResult> Counter(Guid offerId, [FromBody] CounterOfferRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var offer = await db.Offers.FirstOrDefaultAsync(o => o.Id == offerId, ct);
        if (offer is null) return NotFound();

        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == offer.PropertyId, ct);
        if (property is null || (property.PrimaryOwnerUserId != currentUser.UserId.Value && offer.BuyerUserId != currentUser.UserId.Value))
            return Forbid();

        offer.Counter(Money.FromPaise(req.AmountPaise), req.ExpiresAtUtc);
        await db.SaveChangesAsync(ct);
        return Ok(new { offer.Id, offer.RevisionNumber, AmountPaise = offer.ProposedAmount.Paise, Status = offer.Status.ToString() });
    }

    [HttpPost("{offerId:guid}/reject")]
    [Authorize]
    public async Task<IActionResult> Reject(Guid offerId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var offer = await db.Offers.FirstOrDefaultAsync(o => o.Id == offerId, ct);
        if (offer is null) return NotFound();

        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == offer.PropertyId, ct);
        if (property is null || property.PrimaryOwnerUserId != currentUser.UserId.Value)
            return Forbid();

        offer.Reject();
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{offerId:guid}/withdraw")]
    [Authorize]
    public async Task<IActionResult> Withdraw(Guid offerId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var offer = await db.Offers.FirstOrDefaultAsync(o => o.Id == offerId, ct);
        if (offer is null) return NotFound();

        if (offer.BuyerUserId != currentUser.UserId.Value)
            return Forbid();

        offer.Withdraw();
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
