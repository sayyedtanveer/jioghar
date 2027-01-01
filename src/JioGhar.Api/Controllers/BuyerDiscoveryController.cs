using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record SaveRequirementRequest(TransactionType TransactionType, string PreferredLocality, long MaxBudgetPaise, int MinBedrooms);

[ApiController]
[Route("api/v1/catalogue")]
public sealed class BuyerDiscoveryController(
    CatalogueDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("favorites")]
    [Authorize]
    public async Task<IActionResult> GetFavorites(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var ids = await db.SavedFavorites.AsNoTracking()
            .Where(f => f.UserId == currentUser.UserId.Value)
            .OrderByDescending(f => f.SavedAtUtc)
            .Select(f => new { f.ListingId, f.SavedAtUtc })
            .ToListAsync(ct);
        return Ok(ids);
    }

    [HttpPost("favorites/{listingId:guid}")]
    [Authorize]
    public async Task<IActionResult> SaveFavorite(Guid listingId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var exists = await db.SavedFavorites.AsNoTracking()
            .AnyAsync(f => f.UserId == currentUser.UserId.Value && f.ListingId == listingId, ct);
        if (!exists)
        {
            db.SavedFavorites.Add(SavedFavorite.Create(currentUser.UserId.Value, listingId, dateTimeProvider.UtcNow));
            await db.SaveChangesAsync(ct);
        }
        return NoContent();
    }

    [HttpDelete("favorites/{listingId:guid}")]
    [Authorize]
    public async Task<IActionResult> RemoveFavorite(Guid listingId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var fav = await db.SavedFavorites.FirstOrDefaultAsync(f => f.UserId == currentUser.UserId.Value && f.ListingId == listingId, ct);
        if (fav is not null)
        {
            db.SavedFavorites.Remove(fav);
            await db.SaveChangesAsync(ct);
        }
        return NoContent();
    }

    [HttpPost("requirements")]
    [Authorize]
    public async Task<IActionResult> SaveRequirement([FromBody] SaveRequirementRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var br = BuyerRequirement.Create(
            currentUser.UserId.Value, req.TransactionType, req.PreferredLocality,
            Money.FromPaise(req.MaxBudgetPaise), req.MinBedrooms);
        db.BuyerRequirements.Add(br);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/catalogue/requirements/{br.Id}", new { br.Id });
    }

    [HttpGet("requirements")]
    [Authorize]
    public async Task<IActionResult> GetRequirements(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.BuyerRequirements.AsNoTracking()
            .Where(r => r.BuyerUserId == currentUser.UserId.Value)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.Id,
                TransactionType = r.TransactionType.ToString(),
                r.PreferredLocality,
                MaxBudgetPaise = r.MaxBudget.Paise,
                r.MinBedrooms
            })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("compare")]
    [AllowAnonymous]
    public async Task<IActionResult> Compare([FromQuery] Guid[] ids, CancellationToken ct)
    {
        if (ids is null || ids.Length == 0) return BadRequest(new ProblemDetails { Title = "Provide 1 to 4 listing ids", Status = 400 });
        var targetIds = ids.Distinct().Take(4).ToArray();

        var items = await (from l in db.Listings.AsNoTracking()
                           join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                           where targetIds.Contains(l.Id) && l.Status == ListingStatus.Published
                           select new
                           {
                               l.Id,
                               TransactionType = l.TransactionType.ToString(),
                               Category = p.Category.ToString(),
                               p.Locality,
                               p.Pincode,
                               l.Headline,
                               AskingAmountPaise = l.AskingAmount.Paise,
                               SecurityDepositPaise = l.SecurityDeposit != null ? l.SecurityDeposit.Paise : (long?)null,
                               MonthlyMaintenancePaise = l.MonthlyMaintenance != null ? l.MonthlyMaintenance.Paise : (long?)null,
                               AreaValue = p.Area.Value,
                               AreaBasis = p.Area.Basis.ToString(),
                               AreaUnit = p.Area.Unit.ToString()
                           }).ToListAsync(ct);

        return Ok(items);
    }
}
