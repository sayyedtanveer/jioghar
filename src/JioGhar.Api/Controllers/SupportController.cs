using JioGhar.Application.Abstractions;
using JioGhar.Modules.Support.Domain;
using JioGhar.Modules.Support.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateSupportTicketRequest(Guid? LinkedDealId, TicketCategory Category, string Subject, string Description);
public sealed record AssignTicketRequest(Guid StaffUserId);
public sealed record ResolveTicketRequest(string ResolutionNotes);

[ApiController]
[Route("api/v1/support/tickets")]
public sealed class SupportController(
    SupportDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CreateSupportTicketRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var ticket = SupportTicket.Create(currentUser.UserId.Value, req.LinkedDealId, req.Category, req.Subject, req.Description, dateTimeProvider.UtcNow);
        db.Tickets.Add(ticket);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/support/tickets/{ticket.Id}", new { ticket.Id, Status = ticket.Status.ToString(), ticket.SlaDueAtUtc });
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyTickets(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.Tickets.AsNoTracking()
            .Where(t => t.RaisedByUserId == currentUser.UserId.Value)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new { t.Id, t.Subject, Category = t.Category.ToString(), Status = t.Status.ToString(), t.SlaDueAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> GetTicketDetail(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var t = await db.Tickets.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (t is null) return NotFound();
        var isStaff = User.IsInRole("OperationsManager") || User.IsInRole("Administrator") || User.IsInRole("SupportOfficer") || User.IsInRole("SupportAgent");
        if (t.RaisedByUserId != currentUser.UserId.Value && !isStaff)
            return Forbid();

        return Ok(new
        {
            t.Id,
            t.RaisedByUserId,
            t.LinkedDealId,
            t.Subject,
            t.Description,
            Category = t.Category.ToString(),
            Status = t.Status.ToString(),
            t.AssignedStaffUserId,
            t.SlaDueAtUtc,
            t.ResolutionNotes,
            t.CreatedAt,
            AllowedActions = !isStaff ? Array.Empty<string>() : t.Status == TicketStatus.Resolved ? new[] { "reopen" } : new[] { "assign", "resolve", "escalate" }
        });
    }

    [HttpGet("queue")]
    [Authorize(Roles = "OperationsManager,Administrator,SupportOfficer,SupportAgent")]
    public async Task<IActionResult> Queue(
        [FromQuery] TicketStatus? status = null,
        [FromQuery] TicketCategory? category = null,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var q = db.Tickets.AsNoTracking().AsQueryable();
        if (status.HasValue) q = q.Where(t => t.Status == status.Value);
        if (category.HasValue) q = q.Where(t => t.Category == category.Value);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            q = q.Where(t => t.Subject.ToLower().Contains(term) || t.Description.ToLower().Contains(term));
        }

        var items = await q
            .OrderBy(t => t.SlaDueAtUtc)
            .Take(100)
            .Select(t => new { t.Id, t.RaisedByUserId, t.LinkedDealId, t.Subject, t.Description, Category = t.Category.ToString(), Status = t.Status.ToString(), t.AssignedStaffUserId, t.SlaDueAtUtc, t.ResolutionNotes })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("{id:guid}/assign")]
    [Authorize(Roles = "OperationsManager,Administrator,SupportOfficer,SupportAgent")]
    public async Task<IActionResult> Assign(Guid id, [FromBody] AssignTicketRequest req, CancellationToken ct)
    {
        var ticket = await db.Tickets.FirstOrDefaultAsync(t => t.Id == id, ct);
        if (ticket is null) return NotFound();
        ticket.Assign(req.StaffUserId);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/resolve")]
    [Authorize(Roles = "OperationsManager,Administrator,SupportOfficer,SupportAgent")]
    public async Task<IActionResult> Resolve(Guid id, [FromBody] ResolveTicketRequest req, CancellationToken ct)
    {
        var ticket = await db.Tickets.FirstOrDefaultAsync(t => t.Id == id, ct);
        if (ticket is null) return NotFound();
        ticket.Resolve(req.ResolutionNotes);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
