using JioGhar.Application.Abstractions;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateMasterLookupRequest(
    MasterCategory Category,
    string Code,
    string DisplayName,
    string MetadataJson,
    DateOnly EffectiveFrom);

public sealed record UpdateMasterLookupRequest(
    string DisplayName,
    string MetadataJson,
    DateOnly EffectiveFrom);

[ApiController]
[Route("api/v1/configuration/masters")]
public sealed class MasterConfigurationController(
    ConfigurationDbContext db,
    Modules.Identity.Infrastructure.Persistence.IdentityDbContext identityDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> List([FromQuery] MasterCategory? category, [FromQuery] bool includeInactive = false, CancellationToken ct = default)
    {
        var q = db.MasterLookups.AsNoTracking();
        if (!includeInactive) q = q.Where(x => x.IsActive);
        if (category.HasValue) q = q.Where(x => x.Category == category.Value);

        var items = await q.OrderBy(x => x.Category).ThenBy(x => x.DisplayName)
            .Select(x => new { x.Id, Category = x.Category.ToString(), x.Code, x.DisplayName, x.MetadataJson, x.EffectiveFrom, x.IsActive })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> Create([FromBody] CreateMasterLookupRequest req, CancellationToken ct)
    {
        var item = MasterLookupItem.Create(req.Category, req.Code, req.DisplayName, req.MetadataJson, req.EffectiveFrom);
        db.MasterLookups.Add(item);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/configuration/masters/{item.Id}", new { item.Id, item.Code, Category = item.Category.ToString() });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateMasterLookupRequest req, CancellationToken ct)
    {
        var item = await db.MasterLookups.FirstOrDefaultAsync(m => m.Id == id, ct);
        if (item is null) return NotFound();

        typeof(MasterLookupItem).GetProperty(nameof(MasterLookupItem.DisplayName))!.SetValue(item, req.DisplayName.Trim());
        typeof(MasterLookupItem).GetProperty(nameof(MasterLookupItem.MetadataJson))!.SetValue(item, string.IsNullOrWhiteSpace(req.MetadataJson) ? "{}" : req.MetadataJson);
        typeof(MasterLookupItem).GetProperty(nameof(MasterLookupItem.EffectiveFrom))!.SetValue(item, req.EffectiveFrom);
        identityDb.AuditEvents.Add(new Modules.Identity.Domain.AuditEvent(
            currentUser.UserId, "MASTER_UPDATED", "MasterLookupItem", id.ToString(),
            HttpContext.TraceIdentifier, $"Updated {item.Category}:{item.Code}", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { item.Id, Category = item.Category.ToString(), item.Code, item.DisplayName, item.MetadataJson, item.EffectiveFrom, item.IsActive });
    }

    [HttpPost("{id:guid}/reactivate")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> Reactivate(Guid id, CancellationToken ct)
    {
        var item = await db.MasterLookups.FirstOrDefaultAsync(m => m.Id == id, ct);
        if (item is null) return NotFound();
        typeof(MasterLookupItem).GetProperty(nameof(MasterLookupItem.IsActive))!.SetValue(item, true);
        identityDb.AuditEvents.Add(new Modules.Identity.Domain.AuditEvent(
            currentUser.UserId, "MASTER_REACTIVATED", "MasterLookupItem", id.ToString(),
            HttpContext.TraceIdentifier, $"Reactivated {item.Category}:{item.Code}", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { item.Id, item.Code, item.IsActive });
    }
}
