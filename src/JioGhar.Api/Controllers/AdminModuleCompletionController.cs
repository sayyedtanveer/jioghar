using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.CRM.Domain;
using JioGhar.Modules.CRM.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record UpdateServiceZoneRequest(string Name, string City, bool IsEnabled, int OpenHourIst, int CloseHourIst, IReadOnlyList<string>? Pincodes = null);

/// <summary>
/// Completes Priority 1-5 Admin/Finance governance operations: Customer/Owner summary, Masters/Zone lifecycle, Referral queue & Refund queue.
/// </summary>
[ApiController]
public sealed class AdminModuleCompletionController(
    IdentityDbContext identityDb,
    ConfigurationDbContext configDb,
    CatalogueDbContext catalogueDb,
    CrmDbContext crmDb,
    OffersAndDealsDbContext dealsDb,
    ServiceBillingDbContext billingDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("/api/v1/admin/customers/{userId:guid}/summary")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetCustomerOwnerSummary(Guid userId, CancellationToken ct)
    {
        var user = await identityDb.Users.AsNoTracking().Include(u => u.RoleGrants).FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null) return NotFound();

        var ownedListings = await (from l in catalogueDb.Listings.AsNoTracking()
                                   join p in catalogueDb.Properties.AsNoTracking() on l.PropertyId equals p.Id
                                   where p.PrimaryOwnerUserId == userId
                                   select l.Id).CountAsync(ct);

        int? intakes = null;
        int? sourcingCases = null;
        var intakesReady = true;
        var sourcingReady = true;
        try
        {
            intakes = await crmDb.OwnerIntakes.CountAsync(i => i.OwnerUserId == userId, ct);
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex)) { intakesReady = false; }
        try
        {
            sourcingCases = await crmDb.DemandSourcingCases.CountAsync(s => s.CustomerUserId == userId, ct);
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex)) { sourcingReady = false; }
        var dealsCount = await dealsDb.Deals.CountAsync(d => d.BuyerUserId == userId || d.OwnerUserId == userId, ct);

        return Ok(new
        {
            user.Id,
            user.FullName,
            Status = user.Status.ToString(),
            Roles = user.RoleGrants.Where(r => r.RevokedAtUtc == null).Select(r => r.Role),
            OwnedListingsCount = ownedListings,
            OwnerIntakesCount = intakes,
            SourcingCasesCount = sourcingCases,
            DealsCount = dealsCount,
            SchemaReadiness = new { IntakesReady = intakesReady, SourcingCasesReady = sourcingReady, PendingScripts = (!intakesReady || !sourcingReady) ? "0044" : null }
        });
    }

    [HttpPost("/api/v1/configuration/masters/{id:guid}/deactivate")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> DeactivateMaster(Guid id, CancellationToken ct)
    {
        var item = await configDb.MasterLookups.FirstOrDefaultAsync(m => m.Id == id, ct);
        if (item is null) return NotFound();
        item.Deactivate();
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "MASTER_DEACTIVATED", "MasterLookupItem", id.ToString(),
            HttpContext.TraceIdentifier, $"Deactivated {item.Category}:{item.Code}", dateTimeProvider.UtcNow));
        await configDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { item.Id, item.Code, item.IsActive });
    }

    [HttpGet("/api/v1/configuration/service-zones/{code}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetServiceZone(string code, CancellationToken ct)
    {
        var normalized = code.Trim().ToUpperInvariant();
        var zone = await configDb.ServiceZones.AsNoTracking().FirstOrDefaultAsync(z => z.Code == normalized, ct);
        if (zone is null) return NotFound();
        return Ok(new { zone.Id, zone.Code, zone.Name, zone.City, zone.IsEnabled, zone.OpenHourIst, zone.CloseHourIst, zone.Pincodes });
    }

    [HttpPut("/api/v1/configuration/service-zones/{code}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> UpdateServiceZone(string code, [FromBody] UpdateServiceZoneRequest req, CancellationToken ct)
    {
        var normalized = code.Trim().ToUpperInvariant();
        var zone = await configDb.ServiceZones.FirstOrDefaultAsync(z => z.Code == normalized, ct);
        if (zone is null) return NotFound();

        typeof(Modules.Configuration.Domain.ServiceZone).GetProperty(nameof(Modules.Configuration.Domain.ServiceZone.Name))!.SetValue(zone, req.Name.Trim());
        typeof(Modules.Configuration.Domain.ServiceZone).GetProperty(nameof(Modules.Configuration.Domain.ServiceZone.City))!.SetValue(zone, req.City.Trim());
        typeof(Modules.Configuration.Domain.ServiceZone).GetProperty(nameof(Modules.Configuration.Domain.ServiceZone.IsEnabled))!.SetValue(zone, req.IsEnabled);
        typeof(Modules.Configuration.Domain.ServiceZone).GetProperty(nameof(Modules.Configuration.Domain.ServiceZone.OpenHourIst))!.SetValue(zone, req.OpenHourIst);
        typeof(Modules.Configuration.Domain.ServiceZone).GetProperty(nameof(Modules.Configuration.Domain.ServiceZone.CloseHourIst))!.SetValue(zone, req.CloseHourIst);
        if (req.Pincodes is not null)
        {
            var field = typeof(Modules.Configuration.Domain.ServiceZone).GetField("_pincodes", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
            if (field?.GetValue(zone) is List<string> list)
            {
                list.Clear();
                list.AddRange(req.Pincodes.Where(p => !string.IsNullOrWhiteSpace(p)).Select(p => p.Trim()).Distinct());
            }
        }
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "SERVICE_ZONE_UPDATED", "ServiceZone", normalized,
            HttpContext.TraceIdentifier, $"Updated zone {normalized}", dateTimeProvider.UtcNow));
        await configDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { zone.Code, zone.Name, zone.City, zone.IsEnabled, zone.OpenHourIst, zone.CloseHourIst, zone.Pincodes });
    }

    [HttpGet("/api/v1/admin/referrals/queue")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetReferralsQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        try
        {
            var safePage = Math.Max(1, page);
            var safeSize = Math.Clamp(pageSize, 1, 100);
            var q = crmDb.OwnerReferrals.AsNoTracking();
            var totalCount = await q.CountAsync(ct);
            var items = await q.OrderByDescending(r => r.CreatedAt)
                .Skip((safePage - 1) * safeSize).Take(safeSize)
                .Select(r => new { r.Id, r.ReferrerUserId, r.ReferralCode, Status = r.Status.ToString(), r.RewardApprovedByUserId, r.CreatedAt })
                .ToListAsync(ct);
            return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpPost("/api/v1/admin/referrals/{id:guid}/approve-reward")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ApproveReferralReward(Guid id, CancellationToken ct = default)
    {
        // Server-side commercial policy check — never trust caller booleans
        var policyActive = await configDb.MasterLookups.AsNoTracking()
            .AnyAsync(m => m.Category == Modules.Configuration.Domain.MasterCategory.LegalProfile && m.Code == "REFERRAL_REWARD_ENABLED" && m.IsActive, ct);
        if (!policyActive)
            return Conflict(new ProblemDetails { Title = "Referral rewards are disabled pending server-side commercial/legal policy approval (BL-013)", Status = 409 });

        if (currentUser.UserId is null) return Unauthorized();
        try
        {
            var referral = await crmDb.OwnerReferrals.FirstOrDefaultAsync(r => r.Id == id, ct);
            if (referral is null) return NotFound();
            if (referral.ReferrerUserId == currentUser.UserId.Value) return Forbid();
            if (referral.Status == OwnerReferralStatus.RewardApproved)
                return Conflict(new ProblemDetails { Title = "Referral reward already approved", Status = 409 });

            typeof(OwnerReferral).GetProperty(nameof(OwnerReferral.Status))!.SetValue(referral, OwnerReferralStatus.RewardApproved);
            typeof(OwnerReferral).GetProperty(nameof(OwnerReferral.RewardApprovedByUserId))!.SetValue(referral, currentUser.UserId.Value);
            identityDb.AuditEvents.Add(new AuditEvent(
                currentUser.UserId, "REFERRAL_REWARD_APPROVED", "OwnerReferral", id.ToString(),
                HttpContext.TraceIdentifier, $"Approved referral {referral.ReferralCode}", dateTimeProvider.UtcNow));
            await crmDb.SaveChangesAsync(ct);
            await identityDb.SaveChangesAsync(ct);
            return Ok(new { referral.Id, Status = referral.Status.ToString(), referral.RewardApprovedByUserId });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpGet("/api/v1/admin/billing/refunds")]
    [Authorize(Roles = "Administrator,FinanceUser")]
    public async Task<IActionResult> GetRefundsQueue(CancellationToken ct)
    {
        var refunds = await billingDb.Refunds.AsNoTracking()
            .OrderByDescending(r => r.CreatedAt)
            .Take(100)
            .Select(r => new { r.Id, r.InvoiceId, AmountPaise = r.RefundAmount.Paise, r.Reason, Status = r.Status.ToString(), r.ApprovedByUserId, r.CreatedBy, r.CreatedAt })
            .ToListAsync(ct);
        return Ok(refunds);
    }

    [HttpPost("/api/v1/admin/billing/refunds/{id:guid}/approve")]
    [Authorize(Roles = "Administrator,FinanceUser")]
    public async Task<IActionResult> ApproveRefund(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var refund = await billingDb.Refunds.FirstOrDefaultAsync(r => r.Id == id, ct);
        if (refund is null) return NotFound();
        if (refund.CreatedBy == currentUser.UserId.Value) return Forbid();
        if (refund.Status != RefundStatus.Requested)
            return Conflict(new ProblemDetails { Title = $"Refund cannot be approved from state {refund.Status}", Status = 409 });

        typeof(RefundRecord).GetProperty(nameof(RefundRecord.Status))!.SetValue(refund, RefundStatus.Approved);
        typeof(RefundRecord).GetProperty(nameof(RefundRecord.ApprovedByUserId))!.SetValue(refund, currentUser.UserId.Value);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "REFUND_APPROVED", "RefundRecord", id.ToString(),
            HttpContext.TraceIdentifier, $"Approved refund {id} (payout requires provider confirmation)", dateTimeProvider.UtcNow));
        await billingDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { refund.Id, Status = refund.Status.ToString(), refund.ApprovedByUserId, PayoutStatus = "PendingProviderSettlement" });
    }

    [HttpGet("/api/v1/admin/deals/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,LegalReviewer,DocumentReviewer,RelationshipManager")]
    public async Task<IActionResult> GetDealsQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, [FromQuery] string? stage = null, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = dealsDb.Deals.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(stage) && Enum.TryParse<Modules.OffersAndDeals.Domain.DealStage>(stage.Trim(), true, out var parsed))
            q = q.Where(d => d.Stage == parsed);
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(d => d.CreatedAt)
            .Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(d => new { d.Id, d.ListingId, d.BuyerUserId, d.OwnerUserId, Stage = d.Stage.ToString(), d.CreatedAt, WorkspaceLink = $"/api/v1/deals/{d.Id}/workspace" })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpGet("/api/v1/admin/loans/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager,FinanceUser")]
    public async Task<IActionResult> GetLoansQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = dealsDb.LoanApplications.AsNoTracking();
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(l => l.CreatedAt)
            .Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(l => new { l.Id, l.DealId, l.LenderId, l.BuyerUserId, Status = l.Status.ToString(), RequestedAmountPaise = l.RequestedAmount.Paise, l.CreatedAt })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpGet("/api/v1/admin/invoices/queue")]
    [Authorize(Roles = "Administrator,FinanceUser,OperationsManager")]
    public async Task<IActionResult> GetInvoicesQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = billingDb.Invoices.AsNoTracking();
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(i => i.CreatedAt)
            .Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(i => new { i.Id, i.DealId, i.PayerUserId, TotalPaise = i.TotalAmount.Paise, Status = i.Status.ToString(), i.CreatedAt })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }
}
