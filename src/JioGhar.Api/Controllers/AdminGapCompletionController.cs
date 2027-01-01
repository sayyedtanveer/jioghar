using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.CRM.Domain;
using JioGhar.Modules.CRM.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.Modules.Support.Domain;
using JioGhar.Modules.Support.Infrastructure.Persistence;
using JioGhar.Modules.TrustAndVerification.Infrastructure.Persistence;
using JioGhar.Modules.Visits.Domain;
using JioGhar.Modules.Visits.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace JioGhar.Api.Controllers;

public sealed record UpdatePoiRequest(string Category, string Name, string Locality, double Latitude, double Longitude, string SourceAttribution);
public sealed record UpdatePromoRuleRequest(string Description, decimal DiscountPercent, long MaxDiscountPaise, int UsageQuota, DateTimeOffset EffectiveFromUtc, DateTimeOffset EffectiveToUtc);
public sealed record UpdateOutreachCampaignRequest(string SocietyName, string ServiceZoneCode, string LandingRoute, int PromotionQuota, long BudgetPaise, DateTimeOffset EffectiveFromUtc, DateTimeOffset EffectiveToUtc);
public sealed record DeclineReferralRequest(string Reason);
public sealed record AssignVisitFieldRequest(Guid FieldExecUserId);
public sealed record AdminRentalExitRequest(DateOnly ActualExitDate, long DepositClaimPaise, string ClaimReason);
public sealed record SupportEscalateRequest(string Reason);

/// <summary>
/// Completes remaining Admin & Staff management endpoints from ADMIN_MANAGEMENT_GAP_AUDIT.md.
/// </summary>
[ApiController]
public sealed class AdminGapCompletionController(
    IdentityDbContext identityDb,
    ConfigurationDbContext configDb,
    CatalogueDbContext catalogueDb,
    CrmDbContext crmDb,
    VisitsDbContext visitsDb,
    OffersAndDealsDbContext dealsDb,
    ServiceBillingDbContext billingDb,
    SupportDbContext supportDb,
    TrustAndVerificationDbContext trustDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    // --- Batch 1: POI Edit / Deactivate ---
    [HttpPut("/api/v1/admin/content/pois/{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> UpdatePoi(Guid id, [FromBody] UpdatePoiRequest req, CancellationToken ct)
    {
        var poi = await catalogueDb.LocalityPois.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (poi is null) return NotFound();
        typeof(LocalityPoi).GetProperty(nameof(LocalityPoi.Category))!.SetValue(poi, req.Category.Trim());
        typeof(LocalityPoi).GetProperty(nameof(LocalityPoi.Name))!.SetValue(poi, req.Name.Trim());
        typeof(LocalityPoi).GetProperty(nameof(LocalityPoi.Locality))!.SetValue(poi, req.Locality.Trim());
        typeof(LocalityPoi).GetProperty(nameof(LocalityPoi.Latitude))!.SetValue(poi, req.Latitude);
        typeof(LocalityPoi).GetProperty(nameof(LocalityPoi.Longitude))!.SetValue(poi, req.Longitude);
        typeof(LocalityPoi).GetProperty(nameof(LocalityPoi.SourceAttribution))!.SetValue(poi, req.SourceAttribution.Trim());
        await catalogueDb.SaveChangesAsync(ct);
        return Ok(poi);
    }

    [HttpDelete("/api/v1/admin/content/pois/{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> DeletePoi(Guid id, CancellationToken ct)
    {
        var poi = await catalogueDb.LocalityPois.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (poi is null) return NotFound();
        catalogueDb.LocalityPois.Remove(poi);
        await catalogueDb.SaveChangesAsync(ct);
        return NoContent();
    }

    // --- Batch 2: Unified My Tasks & Verification Queues ---
    [HttpGet("/api/v1/admin/tasks/my")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager,FieldExecutive,SupportAgent,DocumentReviewer,LegalReviewer,ListingModerator")]
    public async Task<IActionResult> GetMyTasks(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var leads = await crmDb.Leads.AsNoTracking().Where(l => l.AssignedRmUserId == uid)
            .OrderByDescending(l => l.CreatedAt).Take(25)
            .Select(l => new { TaskType = "CrmLead", l.Id, Title = $"Lead {l.Id}", Status = l.Status.ToString(), DueAtUtc = l.CreatedAt }).ToListAsync(ct);
        var visits = await visitsDb.Visits.AsNoTracking().Where(v => v.AssignedFieldExecUserId == uid && v.Status == VisitStatus.Confirmed)
            .OrderBy(v => v.SlotStartUtc).Take(25)
            .Select(v => new { TaskType = "FieldVisit", v.Id, Title = $"Visit {v.ListingId}", Status = v.Status.ToString(), DueAtUtc = v.SlotStartUtc }).ToListAsync(ct);
        var tickets = await supportDb.Tickets.AsNoTracking().Where(t => t.AssignedStaffUserId == uid && t.Status != TicketStatus.Resolved)
            .OrderBy(t => t.SlaDueAtUtc).Take(25)
            .Select(t => new { TaskType = "SupportTicket", t.Id, Title = t.Subject, Status = t.Status.ToString(), DueAtUtc = t.SlaDueAtUtc }).ToListAsync(ct);

        var items = leads.Concat(visits).Concat(tickets).OrderBy(x => x.DueAtUtc).ToList();
        return Ok(new { totalCount = items.Count, items });
    }

    [HttpGet("/api/v1/admin/verification/identity-queue")]
    [Authorize(Roles = "Administrator,OperationsManager,VerificationReviewer")]
    public async Task<IActionResult> GetIdentityVerificationQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = trustDb.IdentityVerificationCases.AsNoTracking();
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(v => v.Id).Skip((safePage - 1) * safeSize).Take(safeSize).ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    // --- Batch 3: Acquisition, Campaigns, Promos, Referrals & Operating Costs ---
    [HttpGet("/api/v1/crm/owner-intakes/{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager,FieldExecutive")]
    public async Task<IActionResult> GetOwnerIntakeDetail(Guid id, CancellationToken ct)
    {
        try
        {
            var i = await crmDb.OwnerIntakes.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
            if (i is null) return NotFound();
            var isElevated = User.IsInRole("Administrator") || User.IsInRole("OperationsManager");
            if (!isElevated && i.AssignedStaffUserId.HasValue && i.AssignedStaffUserId != currentUser.UserId)
                return Forbid();

            var isTerminal = i.Status is OwnerIntakeStatus.Withdrawn or OwnerIntakeStatus.Duplicate or OwnerIntakeStatus.Ineligible or OwnerIntakeStatus.Published;
            return Ok(new
            {
                i.Id,
                i.OwnerUserId,
                MaskedContact = i.VerifiedContact.Length > 4 ? "******" + i.VerifiedContact[^4..] : "****",
                i.TransactionIntent,
                i.Locality,
                i.Pincode,
                i.Configuration,
                i.IndicativeAmountPaise,
                i.AssistanceRequested,
                Status = i.Status.ToString(),
                i.AssignedStaffUserId,
                i.LinkedListingId,
                i.SourceChannel,
                i.CampaignCode,
                i.NextAction,
                i.FollowUpAtUtc,
                i.OutcomeNotes,
                i.Version,
                i.CreatedAt,
                AllowedActions = isTerminal ? Array.Empty<string>() : new[] { "assign", "schedule", "outcome", "cancel" }
            });
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpPost("/api/v1/crm/owner-intakes/{id:guid}/cancel")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> CancelOwnerIntake(Guid id, [FromBody] DeclineReferralRequest req, CancellationToken ct)
    {
        try
        {
            var intake = await crmDb.OwnerIntakes.FirstOrDefaultAsync(i => i.Id == id, ct);
            if (intake is null) return NotFound();
            intake.RecordOutcome(OwnerIntakeStatus.Withdrawn, req.Reason);
            await crmDb.SaveChangesAsync(ct);
            return Ok(new { intake.Id, Status = intake.Status.ToString() });
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpGet("/api/v1/crm/sourcing-cases/{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> GetSourcingCaseDetail(Guid id, CancellationToken ct)
    {
        try
        {
            var sc = await crmDb.DemandSourcingCases.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
            if (sc is null) return NotFound();
            var isElevated = User.IsInRole("Administrator") || User.IsInRole("OperationsManager");
            if (!isElevated && sc.AssignedRmUserId.HasValue && sc.AssignedRmUserId != currentUser.UserId)
                return Forbid();

            var isTerminal = sc.Status is SourcingCaseStatus.Withdrawn or SourcingCaseStatus.ClosedUnmatched or SourcingCaseStatus.Converted or SourcingCaseStatus.Expired;
            return Ok(new
            {
                sc.Id,
                sc.CustomerUserId,
                sc.ProfileId,
                sc.TransactionIntent,
                sc.LocalitiesJson,
                sc.MinBudgetPaise,
                sc.MaxBudgetPaise,
                sc.Configuration,
                sc.DesiredTiming,
                Status = sc.Status.ToString(),
                sc.AssignedRmUserId,
                sc.Priority,
                sc.NextFollowUpAtUtc,
                sc.LinkedListingIdsJson,
                sc.OutcomeReason,
                sc.Version,
                sc.CreatedAt,
                AllowedActions = isTerminal ? Array.Empty<string>() : new[] { "assign", "match-links", "close" }
            });
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpPut("/api/v1/configuration/outreach-campaigns/{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> UpdateCampaignDraft(Guid id, [FromBody] UpdateOutreachCampaignRequest req, CancellationToken ct)
    {
        try
        {
            var camp = await configDb.OutreachCampaigns.FirstOrDefaultAsync(c => c.Id == id, ct);
            if (camp is null) return NotFound();
            if (camp.Status != CampaignStatus.Draft)
                return Conflict(new ProblemDetails { Title = "Only Draft campaigns can be edited", Status = 409 });
            if (req.EffectiveToUtc <= req.EffectiveFromUtc)
                return BadRequest(new ProblemDetails { Title = "EffectiveToUtc must be after EffectiveFromUtc", Status = 400 });
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.SocietyName))!.SetValue(camp, req.SocietyName.Trim());
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.ServiceZoneCode))!.SetValue(camp, req.ServiceZoneCode.Trim().ToUpperInvariant());
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.LandingRoute))!.SetValue(camp, req.LandingRoute.Trim());
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.PromotionQuota))!.SetValue(camp, req.PromotionQuota);
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.BudgetPaise))!.SetValue(camp, req.BudgetPaise);
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.EffectiveFromUtc))!.SetValue(camp, req.EffectiveFromUtc.ToUniversalTime());
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.EffectiveToUtc))!.SetValue(camp, req.EffectiveToUtc.ToUniversalTime());
            await configDb.SaveChangesAsync(ct);
            return Ok(camp);
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0045", ex);
        }
    }

    [HttpPost("/api/v1/configuration/outreach-campaigns/{id:guid}/pause")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> PauseCampaign(Guid id, CancellationToken ct)
    {
        try
        {
            var camp = await configDb.OutreachCampaigns.FirstOrDefaultAsync(c => c.Id == id, ct);
            if (camp is null) return NotFound();
            typeof(OutreachCampaign).GetProperty(nameof(OutreachCampaign.Status))!.SetValue(camp, CampaignStatus.Paused);
            await configDb.SaveChangesAsync(ct);
            return Ok(new { camp.Id, Status = camp.Status.ToString() });
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0045", ex);
        }
    }

    [HttpPut("/api/v1/billing/quotes/promos/{promoId:guid}")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> UpdatePromoDraft(Guid promoId, [FromBody] UpdatePromoRuleRequest req, CancellationToken ct)
    {
        try
        {
            var promo = await billingDb.PromoRules.FirstOrDefaultAsync(p => p.Id == promoId, ct);
            if (promo is null) return NotFound();
            if (promo.IsActive) return Conflict(new ProblemDetails { Title = "Active promo cannot be edited", Status = 409 });
            if (req.EffectiveToUtc <= req.EffectiveFromUtc)
                return BadRequest(new ProblemDetails { Title = "EffectiveToUtc must be after EffectiveFromUtc", Status = 400 });
            typeof(CommercialPromoRule).GetProperty(nameof(CommercialPromoRule.Description))!.SetValue(promo, req.Description.Trim());
            typeof(CommercialPromoRule).GetProperty(nameof(CommercialPromoRule.DiscountPercent))!.SetValue(promo, req.DiscountPercent);
            typeof(CommercialPromoRule).GetProperty(nameof(CommercialPromoRule.MaxDiscountPaise))!.SetValue(promo, req.MaxDiscountPaise);
            typeof(CommercialPromoRule).GetProperty(nameof(CommercialPromoRule.UsageQuota))!.SetValue(promo, req.UsageQuota);
            typeof(CommercialPromoRule).GetProperty(nameof(CommercialPromoRule.EffectiveFromUtc))!.SetValue(promo, req.EffectiveFromUtc.ToUniversalTime());
            typeof(CommercialPromoRule).GetProperty(nameof(CommercialPromoRule.EffectiveToUtc))!.SetValue(promo, req.EffectiveToUtc.ToUniversalTime());
            await billingDb.SaveChangesAsync(ct);
            return Ok(promo);
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0048", ex);
        }
    }

    [HttpPost("/api/v1/billing/quotes/promos/{promoId:guid}/retire")]
    [Authorize(Roles = "FinanceUser,Administrator")]
    public async Task<IActionResult> RetirePromo(Guid promoId, CancellationToken ct)
    {
        try
        {
            var promo = await billingDb.PromoRules.FirstOrDefaultAsync(p => p.Id == promoId, ct);
            if (promo is null) return NotFound();
            typeof(CommercialPromoRule).GetProperty(nameof(CommercialPromoRule.IsActive))!.SetValue(promo, false);
            await billingDb.SaveChangesAsync(ct);
            return Ok(new { promo.Id, promo.IsActive });
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0048", ex);
        }
    }

    [HttpPost("/api/v1/admin/referrals/{id:guid}/decline")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> DeclineReferral(Guid id, [FromBody] DeclineReferralRequest req, CancellationToken ct)
    {
        try
        {
            var referral = await crmDb.OwnerReferrals.FirstOrDefaultAsync(r => r.Id == id, ct);
            if (referral is null) return NotFound();
            typeof(OwnerReferral).GetProperty(nameof(OwnerReferral.Status))!.SetValue(referral, OwnerReferralStatus.RewardBlockedPolicy);
            identityDb.AuditEvents.Add(new AuditEvent(
                currentUser.UserId, "REFERRAL_DECLINED", "OwnerReferral", id.ToString(),
                HttpContext.TraceIdentifier, req.Reason, dateTimeProvider.UtcNow));
            await crmDb.SaveChangesAsync(ct);
            await identityDb.SaveChangesAsync(ct);
            return Ok(new { referral.Id, Status = referral.Status.ToString() });
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpPost("/api/v1/billing/operating-costs/{id:guid}/withdraw")]
    [Authorize(Roles = "Administrator,FinanceUser,OperationsManager")]
    public async Task<IActionResult> WithdrawOperatingCost(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        try
        {
            var rec = await billingDb.OperatingCosts.FirstOrDefaultAsync(c => c.Id == id, ct);
            if (rec is null) return NotFound();
            if (rec.Status == OperatingCostStatus.Approved)
                return Conflict(new ProblemDetails { Title = "Approved cost cannot be withdrawn; use correct revision", Status = 409 });
            rec.Withdraw(currentUser.UserId.Value, "Withdrawn before approval");
            identityDb.AuditEvents.Add(new AuditEvent(
                currentUser.UserId, "OPERATING_COST_WITHDRAWN", "OperatingCostRecord", id.ToString(),
                HttpContext.TraceIdentifier, "Withdrawn before approval", dateTimeProvider.UtcNow));
            await billingDb.SaveChangesAsync(ct);
            await identityDb.SaveChangesAsync(ct);
            return Ok(new { rec.Id, Status = rec.Status.ToString(), rec.AmountPaise, rec.CorrectionReason });
        }
        catch (PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0046", ex);
        }
    }

    // --- Batch 4: Visits, Offers, Legal, Rentals, Support & Specialist Queues ---
    [HttpGet("/api/v1/admin/visits/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager,FieldExecutive")]
    public async Task<IActionResult> GetVisitsQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = visitsDb.Visits.AsNoTracking();
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(v => v.SlotStartUtc).Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(v => new { v.Id, v.ListingId, v.BuyerUserId, v.AssignedFieldExecUserId, v.SlotStartUtc, v.SlotEndUtc, Status = v.Status.ToString(), v.KeyIssued, v.KeyReturned })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpPost("/api/v1/admin/visits/{visitId:guid}/assign-field")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> AssignVisitFieldExec(Guid visitId, [FromBody] AssignVisitFieldRequest req, CancellationToken ct)
    {
        var visit = await visitsDb.Visits.FirstOrDefaultAsync(v => v.Id == visitId, ct);
        if (visit is null) return NotFound();
        visit.Confirm(req.FieldExecUserId);
        await visitsDb.SaveChangesAsync(ct);
        return Ok(new { visit.Id, visit.AssignedFieldExecUserId, Status = visit.Status.ToString() });
    }

    [HttpGet("/api/v1/admin/offers/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> GetOffersQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = dealsDb.Offers.AsNoTracking();
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(o => o.CreatedAt).Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(o => new { o.Id, o.ListingId, o.BuyerUserId, ProposedAmountPaise = o.ProposedAmount.Paise, o.RevisionNumber, Status = o.Status.ToString(), o.ExpiresAtUtc })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpGet("/api/v1/admin/legal/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,LegalReviewer")]
    public async Task<IActionResult> GetLegalQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = dealsDb.Deals.AsNoTracking().Where(d => d.Stage == DealStage.DueDiligence || d.Stage == DealStage.AgreementReady || d.Stage == DealStage.RegistrationPending);
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(d => d.CreatedAt).Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(d => new { d.Id, d.CaseReference, d.ListingId, Stage = d.Stage.ToString(), d.CreatedAt, WorkspaceLink = $"/api/v1/deals/{d.Id}/workspace" })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpGet("/api/v1/admin/rentals/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> GetRentalsQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var rentListingIds = await catalogueDb.Listings.AsNoTracking()
            .Where(l => l.TransactionType == TransactionType.Rent)
            .Select(l => l.Id)
            .ToListAsync(ct);
        var q = dealsDb.Deals.AsNoTracking().Where(d => rentListingIds.Contains(d.ListingId));
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(d => d.CreatedAt).Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(d => new { d.Id, d.CaseReference, d.ListingId, Stage = d.Stage.ToString(), d.BuyerUserId, d.OwnerUserId, d.CreatedAt })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpPost("/api/v1/admin/rentals/{dealId:guid}/exit")]
    [Authorize(Roles = "Administrator,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> RecordRentalExit(Guid dealId, [FromBody] AdminRentalExitRequest req, CancellationToken ct)
    {
        var deal = await dealsDb.Deals.FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "RENTAL_EXIT_RECORDED", "Deal", dealId.ToString(),
            HttpContext.TraceIdentifier, $"ExitDate={req.ActualExitDate};DepositClaimPaise={req.DepositClaimPaise};Reason={req.ClaimReason}", dateTimeProvider.UtcNow));
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { DealId = dealId, req.ActualExitDate, req.DepositClaimPaise, req.ClaimReason, Status = "ExitRecorded" });
    }

    [HttpGet("/api/v1/admin/specialist-orders/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,FinanceUser")]
    public async Task<IActionResult> GetSpecialistOrdersQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = from quote in billingDb.Quotes.AsNoTracking()
                join plan in billingDb.Plans.AsNoTracking() on quote.PlanId equals plan.Id
                where plan.Code.StartsWith("SPEC") || plan.TransactionType == "Specialist"
                select new { quote, plan };
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(x => x.quote.CreatedAt).Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(x => new { x.quote.Id, x.quote.ListingId, x.quote.PlanId, x.plan.Code, x.plan.Name, BaseFeePaise = x.quote.BaseFeeSnapshot.Paise, x.quote.OwnerUserId, Status = x.quote.Status.ToString(), x.quote.AcceptedAtUtc, x.quote.CreatedAt })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpPost("/api/v1/support/tickets/{ticketId:guid}/escalate")]
    [Authorize(Roles = "Administrator,OperationsManager,SupportOfficer,SupportAgent")]
    public async Task<IActionResult> EscalateSupportTicket(Guid ticketId, [FromBody] SupportEscalateRequest req, CancellationToken ct)
    {
        var ticket = await supportDb.Tickets.FirstOrDefaultAsync(t => t.Id == ticketId, ct);
        if (ticket is null) return NotFound();
        var newSla = dateTimeProvider.UtcNow.AddHours(1);
        if (newSla < ticket.SlaDueAtUtc)
            typeof(SupportTicket).GetProperty(nameof(SupportTicket.SlaDueAtUtc))!.SetValue(ticket, newSla);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "SUPPORT_TICKET_ESCALATED", "SupportTicket", ticketId.ToString(),
            HttpContext.TraceIdentifier, req.Reason, dateTimeProvider.UtcNow));
        await supportDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { ticket.Id, Escalated = true, ticket.SlaDueAtUtc, req.Reason });
    }

    [HttpPost("/api/v1/support/tickets/{ticketId:guid}/reopen")]
    [Authorize(Roles = "Administrator,OperationsManager,SupportAgent")]
    public async Task<IActionResult> ReopenSupportTicket(Guid ticketId, [FromBody] SupportEscalateRequest req, CancellationToken ct)
    {
        var ticket = await supportDb.Tickets.FirstOrDefaultAsync(t => t.Id == ticketId, ct);
        if (ticket is null) return NotFound();
        typeof(SupportTicket).GetProperty(nameof(SupportTicket.Status))!.SetValue(ticket, TicketStatus.Open);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "SUPPORT_TICKET_REOPENED", "SupportTicket", ticketId.ToString(),
            HttpContext.TraceIdentifier, req.Reason, dateTimeProvider.UtcNow));
        await supportDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(new { ticket.Id, Status = ticket.Status.ToString() });
    }
}
