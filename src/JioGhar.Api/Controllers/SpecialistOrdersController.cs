using JioGhar.Application.Abstractions;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateSpecialistOrderRequest(Guid ListingId, Guid PlanId, string ServiceScopeNotes, bool ReferralDisclosureAccepted);

/// <summary>
/// Specialist service catalogue & orders (BFR-016: photography, legal check, valuation, society transfer).
/// </summary>
[ApiController]
[Route("api/v1/specialist-orders")]
public sealed class SpecialistOrdersController(
    ServiceBillingDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("catalogue")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCatalogue(CancellationToken ct)
    {
        var plans = await db.Plans.AsNoTracking()
            .Where(p => p.IsApprovedForProduction)
            .Select(p => new
            {
                p.Id, p.Code, p.Name, p.TransactionType, p.PayerRole,
                BaseFeePaise = p.BaseFee.Paise, p.TaxRatePercent,
                ReferralDisclosure = "Specialist service fees are separate from property consideration."
            })
            .ToListAsync(ct);
        return Ok(plans);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateOrder([FromBody] CreateSpecialistOrderRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!req.ReferralDisclosureAccepted)
            return BadRequest(new ProblemDetails { Title = "Referral disclosure must be accepted (BFR-016)", Status = 400 });

        var plan = await db.Plans.AsNoTracking().FirstOrDefaultAsync(p => p.Id == req.PlanId, ct);
        if (plan is null) return NotFound(new ProblemDetails { Title = "Service plan not found", Status = 404 });

        var quote = ServiceQuote.CreateSnapshot(req.ListingId, plan, currentUser.UserId.Value, dateTimeProvider.UtcNow);
        quote.Accept(currentUser.UserId.Value, dateTimeProvider.UtcNow);
        db.Quotes.Add(quote);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/specialist-orders/{quote.Id}", new
        {
            OrderId = quote.Id,
            quote.ListingId,
            BaseFeePaise = quote.BaseFeeSnapshot.Paise,
            TaxPaise = quote.TaxSnapshot.Paise,
            Status = quote.Status.ToString(),
            req.ServiceScopeNotes
        });
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyOrders(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.Quotes.AsNoTracking()
            .Where(q => q.CreatedBy == currentUser.UserId.Value)
            .OrderByDescending(q => q.CreatedAt)
            .Select(q => new { OrderId = q.Id, q.ListingId, BaseFeePaise = q.BaseFeeSnapshot.Paise, TaxPaise = q.TaxSnapshot.Paise, Status = q.Status.ToString(), q.AcceptedAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }
}
