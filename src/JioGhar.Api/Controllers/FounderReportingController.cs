using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.CRM.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.Modules.Visits.Domain;
using JioGhar.Modules.Visits.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

/// <summary>
/// BRD V3.2 Part VI (BL-010, BL-019, BL-020, BL-021): Founder Growth, Conversion, Contribution & Live Demand Board.
/// </summary>
[ApiController]
[Route("api/v1/reporting")]
public sealed class FounderReportingController(
    CatalogueDbContext catalogueDb,
    CrmDbContext crmDb,
    VisitsDbContext visitsDb,
    OffersAndDealsDbContext dealsDb,
    ServiceBillingDbContext billingDb,
    ConfigurationDbContext configDb,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("demand/board")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicLiveDemandBoard([FromQuery] int minCellSize = 5, CancellationToken ct = default)
    {
        var threshold = Math.Max(5, minCellSize);
        var profiles = await catalogueDb.SavedRequirementProfiles.AsNoTracking()
            .Where(p => p.ConsentRecorded)
            .ToListAsync(ct);

        var cells = profiles
            .GroupBy(p => new { Tx = p.TransactionType.ToString(), p.MinBedrooms })
            .Select(g => new
            {
                TransactionType = g.Key.Tx,
                MinBedrooms = g.Key.MinBedrooms,
                DistinctUsers = g.Select(x => x.UserId).Distinct().Count()
            })
            .Select(c => new
            {
                c.TransactionType,
                c.MinBedrooms,
                DemandCount = c.DistinctUsers < threshold ? (int?)null : c.DistinctUsers,
                Suppressed = c.DistinctUsers < threshold
            })
            .ToList();

        return Ok(new
        {
            MinCellThreshold = threshold,
            FreshnessUtc = dateTimeProvider.UtcNow,
            Cells = cells
        });
    }

    [HttpGet("growth")]
    [Authorize(Roles = "Administrator,OperationsManager,FinanceUser")]
    public async Task<IActionResult> GetFounderGrowth(CancellationToken ct)
    {
        try
        {
            var activeVerifiedInventory = await catalogueDb.Listings.CountAsync(l => l.Status == ListingStatus.Published, ct);
            var activeDemandProfiles = await catalogueDb.SavedRequirementProfiles.CountAsync(p => p.ConsentRecorded, ct);
            var ownerIntakes = await crmDb.OwnerIntakes.CountAsync(ct);
            var sourcingCases = await crmDb.DemandSourcingCases.CountAsync(ct);
            var completedVisits = await visitsDb.Visits.CountAsync(v => v.Status == VisitStatus.Completed, ct);
            var closedDeals = await dealsDb.Deals.CountAsync(d => d.Stage == DealStage.Closed, ct);

            return Ok(new
            {
                FreshnessUtc = dateTimeProvider.UtcNow,
                ActiveVerifiedInventory = activeVerifiedInventory,
                ActiveDemandProfiles = activeDemandProfiles,
                OwnerIntakes = ownerIntakes,
                SourcingCases = sourcingCases,
                CompletedVisits = completedVisits,
                ClosedDeals = closedDeals
            });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044", ex);
        }
    }

    [HttpGet("conversion")]
    [Authorize(Roles = "Administrator,OperationsManager,FinanceUser")]
    public async Task<IActionResult> GetConversionFunnel(CancellationToken ct)
    {
        try
        {
            var intakes = await crmDb.OwnerIntakes.CountAsync(ct);
            var published = await catalogueDb.Listings.CountAsync(l => l.Status == ListingStatus.Published, ct);
            var leads = await crmDb.Leads.CountAsync(ct);
            var visits = await visitsDb.Visits.CountAsync(v => v.Status == VisitStatus.Completed, ct);
            var offers = await dealsDb.Offers.CountAsync(ct);
            var dealsClosed = await dealsDb.Deals.CountAsync(d => d.Stage == DealStage.Closed, ct);
            var attributions = await configDb.CampaignAttributionEvents.AsNoTracking()
                .GroupBy(e => e.Channel)
                .Select(g => new { Channel = g.Key, Count = g.Count() })
                .ToListAsync(ct);

            return Ok(new
            {
                FreshnessUtc = dateTimeProvider.UtcNow,
                SupplyFunnel = new { Intakes = intakes, PublishedListings = published },
                CustomerFunnel = new { Leads = leads, CompletedVisits = visits, Offers = offers, ClosedDeals = dealsClosed },
                ChannelAttributions = attributions
            });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0044, 0045", ex);
        }
    }

    [HttpGet("contribution")]
    [Authorize(Roles = "Administrator,FinanceUser")]
    public async Task<IActionResult> GetRevenueAndContribution(CancellationToken ct)
    {
        try
        {
            var capturedPaise = await billingDb.PaymentOrders.AsNoTracking()
                .Where(o => o.Status == PaymentOrderStatus.Captured)
                .SumAsync(o => (long?)o.Amount.Paise, ct) ?? 0L;
            var refundedPaise = await billingDb.Refunds.AsNoTracking()
                .Where(r => r.Status == RefundStatus.Succeeded)
                .SumAsync(r => (long?)r.RefundAmount.Paise, ct) ?? 0L;
            var netServiceRevenuePaise = capturedPaise - refundedPaise;

            var variableCostPaise = await billingDb.OperatingCosts.AsNoTracking()
                .Where(c => c.Status == OperatingCostStatus.Approved && c.IsVariableCost)
                .SumAsync(c => (long?)c.AmountPaise, ct) ?? 0L;
            var fixedCostPaise = await billingDb.OperatingCosts.AsNoTracking()
                .Where(c => c.Status == OperatingCostStatus.Approved && !c.IsVariableCost)
                .SumAsync(c => (long?)c.AmountPaise, ct) ?? 0L;

            return Ok(new
            {
                Currency = "INR",
                FreshnessUtc = dateTimeProvider.UtcNow,
                CostInclusionScope = "ApprovedOnly",
                CapturedServiceRevenuePaise = capturedPaise,
                RefundedPaise = refundedPaise,
                NetServiceRevenuePaise = netServiceRevenuePaise,
                VariableCostPaise = variableCostPaise,
                ContributionPaise = netServiceRevenuePaise - variableCostPaise,
                FixedCostPaise = fixedCostPaise,
                IllustrativeOperatingResultPaise = netServiceRevenuePaise - variableCostPaise - fixedCostPaise,
                Disclaimer = "Management contribution report excluding property consideration and statutory tax; includes only Approved operating costs."
            });
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex))
        {
            return SchemaReadiness.PendingMigration(this, "0046", ex);
        }
    }
}
