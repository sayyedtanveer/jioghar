using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Visits.Domain;
using JioGhar.Modules.Visits.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record RequestVisitPayload(Guid ListingId, Guid PropertyId, DateTimeOffset SlotStartUtc, DateTimeOffset SlotEndUtc);
public sealed record RescheduleVisitPayload(DateTimeOffset SlotStartUtc, DateTimeOffset SlotEndUtc);
public sealed record CancelVisitPayload(string? Reason);
public sealed record ConfirmVisitPayload(Guid FieldExecUserId);
public sealed record RecordVisitOutcomePayload(VisitStatus Outcome, string? Notes, bool KeyIssued, bool KeyReturned);

[ApiController]
[Route("api/v1/visits")]
public sealed class VisitsController(
    VisitsDbContext db,
    CatalogueDbContext catalogueDb,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> RequestVisit([FromBody] RequestVisitPayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();

        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == req.ListingId, ct);
        if (listing is null) return NotFound(new ProblemDetails { Title = "Listing not found", Status = 404 });
        if (listing.Status != ListingStatus.Published)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/LISTING_NOT_PUBLISHED",
                Title = "Listing not published",
                Status = 409,
                Detail = "Visits can only be requested on published listings."
            });
        }

        var slotStartUtc = req.SlotStartUtc.ToUniversalTime();
        var slotEndUtc = req.SlotEndUtc.ToUniversalTime();
        var propertyId = listing.PropertyId;
        var conflict = await db.Visits.AsNoTracking().AnyAsync(v =>
            v.PropertyId == propertyId &&
            v.Status == VisitStatus.Confirmed &&
            v.SlotStartUtc < slotEndUtc &&
            slotStartUtc < v.SlotEndUtc, ct);

        if (conflict)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/SLOT_CONFLICT",
                Title = "Visit slot unavailable",
                Status = 409,
                Detail = "Another confirmed visit overlaps the requested slot (BFR-025)."
            });
        }

        var visit = Visit.Request(req.ListingId, propertyId, currentUser.UserId.Value, req.SlotStartUtc, req.SlotEndUtc);
        db.Visits.Add(visit);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/visits/{visit.Id}", new { visit.Id, Status = visit.Status.ToString() });
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyVisits(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var visits = await db.Visits.AsNoTracking()
            .Where(v => v.BuyerUserId == currentUser.UserId.Value)
            .OrderByDescending(v => v.SlotStartUtc)
            .Select(v => new { v.Id, v.ListingId, v.SlotStartUtc, v.SlotEndUtc, Status = v.Status.ToString() })
            .ToListAsync(ct);
        return Ok(visits);
    }

    [HttpPost("{visitId:guid}/confirm")]
    [Authorize(Roles = "RelationshipManager,OperationsManager")]
    public async Task<IActionResult> Confirm(Guid visitId, [FromBody] ConfirmVisitPayload req, CancellationToken ct)
    {
        var visit = await db.Visits.FirstOrDefaultAsync(v => v.Id == visitId, ct);
        if (visit is null) return NotFound();

        var conflict = await db.Visits.AsNoTracking().AnyAsync(v =>
            v.Id != visitId &&
            v.Status == VisitStatus.Confirmed &&
            (v.PropertyId == visit.PropertyId || v.AssignedFieldExecUserId == req.FieldExecUserId) &&
            v.SlotStartUtc < visit.SlotEndUtc &&
            visit.SlotStartUtc < v.SlotEndUtc, ct);

        if (conflict)
            return Conflict(new ProblemDetails { Title = "Slot conflict", Status = 409, Detail = "Property or field executive already booked." });

        visit.Confirm(req.FieldExecUserId);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{visitId:guid}/outcome")]
    [Authorize(Roles = "FieldExecutive")]
    public async Task<IActionResult> RecordOutcome(Guid visitId, [FromBody] RecordVisitOutcomePayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var visit = await db.Visits.FirstOrDefaultAsync(v => v.Id == visitId, ct);
        if (visit is null) return NotFound();

        visit.RecordOutcome(currentUser.UserId.Value, req.Outcome, req.Notes, req.KeyIssued, req.KeyReturned);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{visitId:guid}/reschedule")]
    [Authorize]
    public async Task<IActionResult> Reschedule(Guid visitId, [FromBody] RescheduleVisitPayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var visit = await db.Visits.FirstOrDefaultAsync(v => v.Id == visitId, ct);
        if (visit is null) return NotFound();

        var isStaff = User.IsInRole("RelationshipManager") || User.IsInRole("OperationsManager");
        if (visit.BuyerUserId != currentUser.UserId.Value && !isStaff)
            return Forbid();

        var conflict = await db.Visits.AsNoTracking().AnyAsync(v =>
            v.Id != visitId &&
            v.PropertyId == visit.PropertyId &&
            v.Status == VisitStatus.Confirmed &&
            v.SlotStartUtc < req.SlotEndUtc &&
            req.SlotStartUtc < v.SlotEndUtc, ct);
        if (conflict)
            return Conflict(new ProblemDetails { Type = "https://jioghar.in/errors/SLOT_CONFLICT", Title = "Visit slot unavailable", Status = 409 });

        visit.Reschedule(req.SlotStartUtc, req.SlotEndUtc);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{visitId:guid}/cancel")]
    [Authorize]
    public async Task<IActionResult> Cancel(Guid visitId, [FromBody] CancelVisitPayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var visit = await db.Visits.FirstOrDefaultAsync(v => v.Id == visitId, ct);
        if (visit is null) return NotFound();

        var isStaff = User.IsInRole("RelationshipManager") || User.IsInRole("OperationsManager");
        if (visit.BuyerUserId != currentUser.UserId.Value && !isStaff)
            return Forbid();

        visit.Cancel(req.Reason);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("field-agenda")]
    [Authorize(Roles = "FieldExecutive,OperationsManager")]
    public async Task<IActionResult> FieldAgenda(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var isOps = User.IsInRole("OperationsManager");
        var visits = await db.Visits.AsNoTracking()
            .Where(v => v.Status == VisitStatus.Confirmed && (isOps || v.AssignedFieldExecUserId == currentUser.UserId.Value))
            .OrderBy(v => v.SlotStartUtc)
            .Select(v => new { v.Id, v.ListingId, v.PropertyId, v.SlotStartUtc, v.SlotEndUtc, v.AssignedFieldExecUserId, Status = v.Status.ToString() })
            .ToListAsync(ct);
        return Ok(visits);
    }

    [HttpPost("{visitId:guid}/custody/issue")]
    [Authorize(Roles = "FieldExecutive,OperationsManager")]
    public async Task<IActionResult> IssueKey(Guid visitId, [FromQuery] Guid propertyId, [FromQuery] string keyDescription, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var visit = await db.Visits.AsNoTracking().FirstOrDefaultAsync(v => v.Id == visitId, ct);
        if (visit is null) return NotFound();
        if (visit.AssignedFieldExecUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("Administrator"))
            return Forbid();

        var custody = KeyCustodyRecord.Issue(visitId, visit.PropertyId, currentUser.UserId.Value, keyDescription, DateTimeOffset.UtcNow);
        db.KeyCustodyRecords.Add(custody);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/visits/{visitId}/custody/{custody.Id}", new { custody.Id });
    }

    [HttpPost("custody/{custodyId:guid}/return")]
    [Authorize(Roles = "FieldExecutive,OperationsManager")]
    public async Task<IActionResult> ReturnKey(Guid custodyId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var custody = await db.KeyCustodyRecords.FirstOrDefaultAsync(k => k.Id == custodyId, ct);
        if (custody is null) return NotFound();
        if (custody.CustodianUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("Administrator"))
            return Forbid();

        custody.MarkReturned(DateTimeOffset.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("listing/{listingId:guid}")]
    [Authorize]
    public async Task<IActionResult> VisitsForListing(Guid listingId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        var isOwner = property is not null && property.PrimaryOwnerUserId == currentUser.UserId.Value;
        var isStaff = User.IsInRole("RelationshipManager") || User.IsInRole("OperationsManager") || User.IsInRole("FieldExecutive");
        if (!isOwner && !isStaff) return Forbid();

        var visits = await db.Visits.AsNoTracking()
            .Where(v => v.ListingId == listingId)
            .OrderByDescending(v => v.SlotStartUtc)
            .Select(v => new { v.Id, v.SlotStartUtc, v.SlotEndUtc, Status = v.Status.ToString(), v.AssignedFieldExecUserId })
            .ToListAsync(ct);
        return Ok(visits);
    }

    [HttpGet("custody/unreturned")]
    [Authorize(Roles = "FieldExecutive,OperationsManager,Administrator")]
    public async Task<IActionResult> UnreturnedKeys(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var isManager = User.IsInRole("OperationsManager") || User.IsInRole("Administrator");
        var uid = currentUser.UserId.Value;

        var items = await db.KeyCustodyRecords.AsNoTracking()
            .Where(k => k.ReturnedAtUtc == null && (isManager || k.CustodianUserId == uid))
            .OrderBy(k => k.IssuedAtUtc)
            .Select(k => new { k.Id, k.VisitId, k.PropertyId, k.CustodianUserId, k.KeyDescription, k.IssuedAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("slots/{listingId:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetAvailableSlots(Guid listingId, CancellationToken ct)
    {
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();

        var now = DateTimeOffset.UtcNow;
        var booked = await db.Visits.AsNoTracking()
            .Where(v => v.PropertyId == listing.PropertyId && v.Status == VisitStatus.Confirmed && v.SlotStartUtc >= now)
            .Select(v => new { v.SlotStartUtc, v.SlotEndUtc })
            .ToListAsync(ct);

        var baseDay = new DateTimeOffset(now.Year, now.Month, now.Day, 5, 0, 0, TimeSpan.Zero).AddDays(1); // 10:30 IST
        var slots = new List<object>();
        for (var d = 0; d < 5; d++)
        {
            foreach (var hourOffset in new[] { 0, 3, 6 })
            {
                var start = baseDay.AddDays(d).AddHours(hourOffset);
                var end = start.AddHours(1);
                var conflict = booked.Any(b => b.SlotStartUtc < end && start < b.SlotEndUtc);
                if (!conflict) slots.Add(new { SlotStartUtc = start, SlotEndUtc = end });
            }
        }
        return Ok(slots);
    }
}
