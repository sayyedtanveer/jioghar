using JioGhar.Application.Abstractions;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateServicePlanRequest(
    string Code, string Name, string TransactionType, string PayerRole,
    long BaseFeePaise, decimal TaxRatePercent, string FeeTriggerMilestone, bool IsApprovedForProduction,
    bool IsFreeTier = false, int VisitAllowance = 0, string EntitlementsJson = "[]", string AdditionalChargesJson = "[]",
    string? CancellationPolicy = null, string? RefundPolicy = null, DateTimeOffset? EffectiveFromUtc = null, DateTimeOffset? EffectiveToUtc = null);
public sealed record CreatePromoRuleRequest(string PromoCode, string Description, decimal DiscountPercent, long MaxDiscountPaise, int UsageQuota, DateTimeOffset EffectiveFromUtc, DateTimeOffset EffectiveToUtc);
public sealed record CreateQuoteRequest(Guid ListingId, Guid PlanId);
public sealed record UpgradeQuoteRequest(Guid TargetPlanId);
public sealed record AcceptMandateRequest(Guid ListingId, Guid QuoteId, bool IsExclusive, DateOnly ValidUntil);

[ApiController]
[Route("api/v1/billing/quotes")]
public sealed class QuotesController(
    ServiceBillingDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("plans")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPlans(CancellationToken ct)
    {
        var now = dateTimeProvider.UtcNow;
        try
        {
            var plans = await db.Plans.AsNoTracking()
                .Where(p => p.IsApprovedForProduction && !p.IsRetired
                    && (p.EffectiveFromUtc == null || p.EffectiveFromUtc <= now)
                    && (p.EffectiveToUtc == null || p.EffectiveToUtc > now))
                .Select(p => new
                {
                    p.Id, p.Code, p.Name, p.TransactionType, p.PayerRole,
                    BaseFeePaise = p.BaseFee.Paise, p.TaxRatePercent, p.FeeTriggerMilestone,
                    p.IsApprovedForProduction, p.IsFreeTier, p.VisitAllowance, p.EntitlementsJson,
                    p.AdditionalChargesJson, p.CancellationPolicy, p.RefundPolicy, p.EffectiveFromUtc, p.EffectiveToUtc
                })
                .ToListAsync(ct);
            return Ok(plans);
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            var legacy = await db.Plans.AsNoTracking()
                .Where(p => p.IsApprovedForProduction)
                .Select(p => new
                {
                    p.Id, p.Code, p.Name, p.TransactionType, p.PayerRole,
                    BaseFeePaise = p.BaseFee.Paise, p.TaxRatePercent, p.FeeTriggerMilestone,
                    p.IsApprovedForProduction
                })
                .ToListAsync(ct);
            return Ok(legacy);
        }
    }

    [HttpGet("plans/staff")]
    [Authorize(Roles = "FinanceUser,Administrator,OperationsManager")]
    public async Task<IActionResult> GetStaffPlans(CancellationToken ct)
    {
        try
        {
            var plans = await db.Plans.AsNoTracking()
                .OrderByDescending(p => p.Version)
                .Select(p => new
                {
                    p.Id, p.Code, p.Name, p.TransactionType, p.PayerRole,
                    BaseFeePaise = p.BaseFee.Paise, p.TaxRatePercent, p.FeeTriggerMilestone,
                    p.IsApprovedForProduction, p.IsRetired, p.Version,
                    p.IsFreeTier, p.VisitAllowance, p.EntitlementsJson,
                    p.AdditionalChargesJson, p.CancellationPolicy, p.RefundPolicy,
                    p.EffectiveFromUtc, p.EffectiveToUtc
                })
                .ToListAsync(ct);
            return Ok(plans);
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0048", ex);
        }
    }

    [HttpPost("plans")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> CreatePlan([FromBody] CreateServicePlanRequest req, CancellationToken ct)
    {
        var plan = ServicePlan.Create(
            req.Code, req.Name, req.TransactionType, req.PayerRole,
            Money.FromPaise(req.BaseFeePaise), req.TaxRatePercent, req.FeeTriggerMilestone, req.IsApprovedForProduction,
            req.IsFreeTier, req.VisitAllowance, req.EntitlementsJson, req.AdditionalChargesJson,
            req.CancellationPolicy, req.RefundPolicy, req.EffectiveFromUtc?.ToUniversalTime(), req.EffectiveToUtc?.ToUniversalTime());
        db.Plans.Add(plan);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/quotes/plans/{plan.Id}", new { plan.Id, plan.Code });
    }

    [HttpPut("plans/{planId:guid}")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> UpdatePlan(Guid planId, [FromBody] CreateServicePlanRequest req, CancellationToken ct)
    {
        var plan = await db.Plans.FirstOrDefaultAsync(p => p.Id == planId, ct);
        if (plan is null) return NotFound();
        plan.UpdateCommercialTerms(
            req.Name, req.PayerRole, Money.FromPaise(req.BaseFeePaise), req.TaxRatePercent, req.FeeTriggerMilestone,
            req.IsFreeTier, req.VisitAllowance, req.EntitlementsJson, req.AdditionalChargesJson,
            req.CancellationPolicy, req.RefundPolicy, req.EffectiveFromUtc?.ToUniversalTime(), req.EffectiveToUtc?.ToUniversalTime());
        await db.SaveChangesAsync(ct);
        return Ok(new { plan.Id, plan.Code, plan.Version });
    }

    [HttpPost("plans/{planId:guid}/approve")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> ApprovePlan(Guid planId, CancellationToken ct)
    {
        var plan = await db.Plans.FirstOrDefaultAsync(p => p.Id == planId, ct);
        if (plan is null) return NotFound();
        plan.ApproveForProduction();
        await db.SaveChangesAsync(ct);
        return Ok(new { plan.Id, plan.IsApprovedForProduction });
    }

    [HttpPost("plans/{planId:guid}/retire")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> RetirePlan(Guid planId, CancellationToken ct)
    {
        var plan = await db.Plans.FirstOrDefaultAsync(p => p.Id == planId, ct);
        if (plan is null) return NotFound();
        plan.Retire();
        await db.SaveChangesAsync(ct);
        return Ok(new { plan.Id, plan.IsRetired });
    }

    [HttpGet("promos")]
    [Authorize(Roles = "FinanceUser,Administrator,OperationsManager")]
    public async Task<IActionResult> ListPromos(CancellationToken ct)
    {
        try
        {
            return Ok(await db.PromoRules.AsNoTracking().OrderByDescending(p => p.CreatedAt).ToListAsync(ct));
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return StatusCode(503, new { error = "SCHEMA_MIGRATION_PENDING", message = "Run 0048_billing_v32_commercial_packages_promos.sql" });
        }
    }

    [HttpPost("promos")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> CreatePromo([FromBody] CreatePromoRuleRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var promo = CommercialPromoRule.Create(
            req.PromoCode, req.Description, req.DiscountPercent, req.MaxDiscountPaise, req.UsageQuota,
            req.EffectiveFromUtc.ToUniversalTime(), req.EffectiveToUtc.ToUniversalTime(), currentUser.UserId.Value);
        db.PromoRules.Add(promo);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/quotes/promos", promo);
    }

    [HttpPost("promos/{promoId:guid}/activate")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> ActivatePromo(Guid promoId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var promo = await db.PromoRules.FirstOrDefaultAsync(p => p.Id == promoId, ct);
        if (promo is null) return NotFound();
        if (promo.CreatedByUserId == currentUser.UserId.Value && promo.CreatedByUserId != Guid.Empty) return Forbid();
        promo.Activate(currentUser.UserId.Value);
        await db.SaveChangesAsync(ct);
        return Ok(promo);
    }

    [HttpPost("{quoteId:guid}/upgrade")]
    [Authorize]
    public async Task<IActionResult> UpgradeQuote(Guid quoteId, [FromBody] UpgradeQuoteRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var existing = await db.Quotes.AsNoTracking().FirstOrDefaultAsync(q => q.Id == quoteId, ct);
        if (existing is null) return NotFound();
        if (existing.OwnerUserId != currentUser.UserId.Value) return Forbid();

        var targetPlan = await db.Plans.AsNoTracking().FirstOrDefaultAsync(p => p.Id == req.TargetPlanId && !p.IsRetired, ct);
        if (targetPlan is null) return NotFound();

        var upgraded = ServiceQuote.CreateSnapshot(existing.ListingId, targetPlan, currentUser.UserId.Value, dateTimeProvider.UtcNow);
        db.Quotes.Add(upgraded);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/quotes/{upgraded.Id}", new { upgraded.Id, UpgradedFromQuoteId = quoteId, BaseFeePaise = upgraded.BaseFeeSnapshot.Paise });
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateQuote([FromBody] CreateQuoteRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var plan = await db.Plans.AsNoTracking().FirstOrDefaultAsync(p => p.Id == req.PlanId, ct);
        if (plan is null) return NotFound();

        var quote = ServiceQuote.CreateSnapshot(req.ListingId, plan, currentUser.UserId.Value, dateTimeProvider.UtcNow);
        db.Quotes.Add(quote);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/billing/quotes/{quote.Id}", new
        {
            quote.Id, quote.ListingId,
            BaseFeePaise = quote.BaseFeeSnapshot.Paise,
            TaxPaise = quote.TaxSnapshot.Paise,
            quote.PayerDisclosure, quote.ExpiresAtUtc, Status = quote.Status.ToString()
        });
    }

    [HttpPost("{quoteId:guid}/accept")]
    [Authorize]
    public async Task<IActionResult> AcceptQuote(Guid quoteId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var quote = await db.Quotes.FirstOrDefaultAsync(q => q.Id == quoteId, ct);
        if (quote is null) return NotFound();

        quote.Accept(currentUser.UserId.Value, dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("mandates")]
    [Authorize]
    public async Task<IActionResult> AcceptMandate([FromBody] AcceptMandateRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var mandate = MandateAcceptance.Accept(req.ListingId, req.QuoteId, currentUser.UserId.Value, req.IsExclusive, req.ValidUntil, dateTimeProvider.UtcNow);
        db.Mandates.Add(mandate);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/billing/quotes/mandates/{mandate.Id}", new { mandate.Id, mandate.ListingId, mandate.IsExclusive, mandate.ValidUntil });
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyQuotes(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.Quotes.AsNoTracking()
            .Where(q => q.CreatedBy == currentUser.UserId.Value)
            .OrderByDescending(q => q.CreatedAt)
            .Select(q => new { q.Id, q.ListingId, BaseFeePaise = q.BaseFeeSnapshot.Paise, TaxPaise = q.TaxSnapshot.Paise, Status = q.Status.ToString(), q.ExpiresAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("mandates/{listingId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetMandate(Guid listingId, CancellationToken ct)
    {
        var mandate = await db.Mandates.AsNoTracking()
            .Where(m => m.ListingId == listingId)
            .OrderByDescending(m => m.AcceptedAtUtc)
            .Select(m => new { m.Id, m.ListingId, m.QuoteId, m.AcceptedByUserId, m.IsExclusive, m.ValidUntil, m.AcceptedAtUtc })
            .FirstOrDefaultAsync(ct);
        return mandate is null ? NotFound() : Ok(mandate);
    }
}
