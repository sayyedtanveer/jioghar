using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.CRM.Domain;
using JioGhar.Modules.CRM.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateEnquiryRequest(Guid ListingId, string IntendedTimeline);
public sealed record AssignLeadRequest(Guid RmUserId);
public sealed record UpdateLeadStatusRequest(LeadStatus Status);

[ApiController]
[Route("api/v1/crm/leads")]
public sealed class LeadsController(
    CrmDbContext db,
    CatalogueDbContext catalogueDb,
    IdentityDbContext identityDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateEnquiry([FromBody] CreateEnquiryRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();

        // Deduplicate open lead per buyer-property (BFR-021)
        var existing = await db.Leads.AsNoTracking()
            .FirstOrDefaultAsync(l => l.ListingId == req.ListingId && l.BuyerUserId == currentUser.UserId.Value && l.Status != LeadStatus.Lost, ct);
        if (existing is not null)
        {
            return Ok(new { existing.Id, Status = existing.Status.ToString(), Deduplicated = true });
        }

        var lead = Lead.Create(req.ListingId, currentUser.UserId.Value, req.IntendedTimeline, dateTimeProvider.UtcNow);
        db.Leads.Add(lead);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/crm/leads/{lead.Id}", new { lead.Id, Status = lead.Status.ToString(), Deduplicated = false });
    }

    [HttpGet("{leadId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetLeadDetail(Guid leadId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var lead = await db.Leads.AsNoTracking().FirstOrDefaultAsync(l => l.Id == leadId, ct);
        if (lead is null) return NotFound();
        var isElevated = User.IsInRole("OperationsManager") || User.IsInRole("Administrator");
        var isAssignedRm = User.IsInRole("RelationshipManager") && lead.AssignedRmUserId == currentUser.UserId.Value;
        var isBuyer = lead.BuyerUserId == currentUser.UserId.Value;
        if (!isElevated && !isAssignedRm && !isBuyer)
            return Forbid();

        var activities = await db.LeadActivities.AsNoTracking()
            .Where(a => a.LeadId == leadId)
            .OrderByDescending(a => a.OccurredAtUtc)
            .Select(a => new { a.Id, a.ActorUserId, a.ActivityType, a.Notes, a.OccurredAtUtc })
            .ToListAsync(ct);

        return Ok(new
        {
            lead.Id,
            lead.ListingId,
            lead.BuyerUserId,
            lead.AssignedRmUserId,
            Status = lead.Status.ToString(),
            lead.IntendedTimeline,
            lead.SlaDueAtUtc,
            lead.CreatedAt,
            Activities = activities,
            AllowedActions = (isElevated || isAssignedRm) ? new[] { "assign", "activities", "status" } : Array.Empty<string>()
        });
    }

    [HttpGet("queue")]
    [Authorize(Roles = "RelationshipManager,OperationsManager,Administrator")]
    public async Task<IActionResult> Queue([FromQuery] LeadStatus? status = null, [FromQuery] bool assignedToMe = false, CancellationToken ct = default)
    {
        var q = db.Leads.AsNoTracking().AsQueryable();
        if (status.HasValue) q = q.Where(l => l.Status == status.Value);
        if (assignedToMe && currentUser.UserId.HasValue) q = q.Where(l => l.AssignedRmUserId == currentUser.UserId.Value);
        var leads = await q
            .OrderBy(l => l.SlaDueAtUtc)
            .Take(100)
            .Select(l => new { l.Id, l.ListingId, l.BuyerUserId, l.AssignedRmUserId, Status = l.Status.ToString(), l.IntendedTimeline, l.SlaDueAtUtc })
            .ToListAsync(ct);
        return Ok(leads);
    }

    [HttpPost("{leadId:guid}/assign")]
    [Authorize(Roles = "OperationsManager,RelationshipManager")]
    public async Task<IActionResult> Assign(Guid leadId, [FromBody] AssignLeadRequest req, CancellationToken ct)
    {
        var lead = await db.Leads.FirstOrDefaultAsync(l => l.Id == leadId, ct);
        if (lead is null) return NotFound();

        lead.AssignRm(req.RmUserId);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{leadId:guid}/activities")]
    [Authorize(Roles = "RelationshipManager,OperationsManager")]
    public async Task<IActionResult> AddActivity(Guid leadId, [FromBody] CreateEnquiryRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var lead = await db.Leads.AsNoTracking().FirstOrDefaultAsync(l => l.Id == leadId, ct);
        if (lead is null) return NotFound();
        if (lead.AssignedRmUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("Administrator"))
            return Forbid();

        var act = LeadActivity.Record(leadId, currentUser.UserId.Value, "NOTE", req.IntendedTimeline, dateTimeProvider.UtcNow);
        db.LeadActivities.Add(act);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/crm/leads/{leadId}/activities/{act.Id}", new { act.Id });
    }

    [HttpPost("{leadId:guid}/contact-release")]
    [Authorize]
    public async Task<IActionResult> GrantContactRelease(Guid leadId, [FromQuery] Guid recipientUserId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var lead = await db.Leads.AsNoTracking().FirstOrDefaultAsync(l => l.Id == leadId, ct);
        if (lead is null) return NotFound();
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == lead.ListingId, ct);
        if (listing is null) return NotFound();
        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null) return NotFound();

        if (property.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("Administrator"))
            return Forbid();
        if (recipientUserId != lead.BuyerUserId && recipientUserId != lead.AssignedRmUserId)
            return UnprocessableEntity(new ProblemDetails { Title = "Recipient must be the lead's buyer or assigned RM", Status = 422 });

        var grant = ContactReleaseGrant.Grant(leadId, property.PrimaryOwnerUserId, recipientUserId, "VisitAndDealCoordination", dateTimeProvider.UtcNow);
        db.ContactReleaseGrants.Add(grant);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/crm/leads/{leadId}/contact-release/{grant.Id}", new { grant.Id });
    }

    [HttpPost("contact-release/{grantId:guid}/revoke")]
    [Authorize]
    public async Task<IActionResult> RevokeContactRelease(Guid grantId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var grant = await db.ContactReleaseGrants.FirstOrDefaultAsync(g => g.Id == grantId, ct);
        if (grant is null) return NotFound();
        if (grant.OwnerUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("Administrator"))
            return Forbid();

        grant.Revoke(dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyLeads(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.Leads.AsNoTracking()
            .Where(l => l.BuyerUserId == currentUser.UserId.Value)
            .OrderByDescending(l => l.CreatedAt)
            .Select(l => new { l.Id, l.ListingId, Status = l.Status.ToString(), l.IntendedTimeline, l.AssignedRmUserId, l.CreatedAt })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("{leadId:guid}/status")]
    [Authorize(Roles = "RelationshipManager,OperationsManager")]
    public async Task<IActionResult> UpdateStatus(Guid leadId, [FromBody] UpdateLeadStatusRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var lead = await db.Leads.FirstOrDefaultAsync(l => l.Id == leadId, ct);
        if (lead is null) return NotFound();
        if (lead.AssignedRmUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("Administrator"))
            return Forbid();

        lead.UpdateStatus(req.Status);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("{leadId:guid}/activities")]
    [Authorize(Roles = "RelationshipManager,OperationsManager")]
    public async Task<IActionResult> GetActivities(Guid leadId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var lead = await db.Leads.AsNoTracking().FirstOrDefaultAsync(l => l.Id == leadId, ct);
        if (lead is null) return NotFound();
        if (lead.AssignedRmUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("Administrator"))
            return Forbid();

        var items = await db.LeadActivities.AsNoTracking()
            .Where(a => a.LeadId == leadId)
            .OrderByDescending(a => a.OccurredAtUtc)
            .Select(a => new { a.Id, a.ActorUserId, a.ActivityType, a.Notes, a.OccurredAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("/api/v1/crm/staff/eligible")]
    [Authorize(Roles = "OperationsManager,RelationshipManager,Administrator")]
    public async Task<IActionResult> EligibleStaff([FromQuery] string? role, CancellationToken ct)
    {
        var targetRoles = string.IsNullOrWhiteSpace(role)
            ? new[] { "RelationshipManager", "FieldExecutive" }
            : new[] { role.Trim() };

        var staff = await (from u in identityDb.Users.AsNoTracking()
                           join rg in identityDb.Set<JioGhar.Modules.Identity.Domain.RoleGrant>().AsNoTracking() on u.Id equals rg.UserId
                           where rg.RevokedAtUtc == null && targetRoles.Contains(rg.Role)
                           select new { u.Id, u.FullName, rg.Role, rg.ServiceZoneCode })
            .ToListAsync(ct);
        return Ok(staff);
    }
}
