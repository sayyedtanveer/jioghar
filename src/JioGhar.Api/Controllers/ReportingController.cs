using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.CRM.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.ServiceBilling.Infrastructure.Persistence;
using JioGhar.Modules.Support.Domain;
using JioGhar.Modules.Support.Infrastructure.Persistence;
using JioGhar.Modules.Visits.Domain;
using JioGhar.Modules.Visits.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

[ApiController]
[Route("api/v1/reports")]
public sealed class ReportingController(
    CatalogueDbContext catalogueDb,
    CrmDbContext crmDb,
    VisitsDbContext visitsDb,
    OffersAndDealsDbContext dealsDb,
    ServiceBillingDbContext billingDb,
    SupportDbContext supportDb,
    IdentityDbContext identityDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    /// <summary>
    /// Live database-driven operational summary (BFR-051: excludes cancelled visits from completed counts).
    /// </summary>
    [HttpGet("summary")]
    [Authorize(Roles = "OperationsManager,Administrator,FinanceUser")]
    public async Task<IActionResult> GetOperationalSummary(CancellationToken ct)
    {
        var publishedListings = await catalogueDb.Listings.AsNoTracking().CountAsync(l => l.Status == ListingStatus.Published, ct);
        var totalLeads = await crmDb.Leads.AsNoTracking().CountAsync(ct);
        var completedVisits = await visitsDb.Visits.AsNoTracking().CountAsync(v => v.Status == VisitStatus.Completed, ct);
        var activeDeals = await dealsDb.Deals.AsNoTracking().CountAsync(ct);
        var issuedInvoices = await billingDb.Invoices.AsNoTracking().CountAsync(ct);
        var openTickets = await supportDb.Tickets.AsNoTracking().CountAsync(ct);

        return Ok(new
        {
            PublishedListings = publishedListings,
            TotalLeads = totalLeads,
            CompletedVisits = completedVisits,
            ActiveDeals = activeDeals,
            IssuedServiceInvoices = issuedInvoices,
            OpenSupportTickets = openTickets
        });
    }

    [HttpGet("revenue")]
    [Authorize(Roles = "OperationsManager,Administrator,FinanceUser")]
    public async Task<IActionResult> GetRevenueReport(CancellationToken ct)
    {
        var totalInvoicedPaise = await billingDb.Invoices.AsNoTracking().SumAsync(i => i.TotalAmount.Paise, ct);
        var paidInvoicedPaise = await billingDb.Invoices.AsNoTracking().Where(i => i.Status == InvoiceStatus.Paid).SumAsync(i => i.TotalAmount.Paise, ct);
        var totalRefundsPaise = await billingDb.Refunds.AsNoTracking().SumAsync(r => r.RefundAmount.Paise, ct);
        var totalCreditNotesPaise = await billingDb.CreditNotes.AsNoTracking().SumAsync(c => c.CreditAmount.Paise, ct);

        return Ok(new
        {
            TotalInvoicedPaise = totalInvoicedPaise,
            PaidInvoicedPaise = paidInvoicedPaise,
            TotalRefundsPaise = totalRefundsPaise,
            TotalCreditNotesPaise = totalCreditNotesPaise
        });
    }

    [HttpGet("sla")]
    [Authorize(Roles = "OperationsManager,Administrator")]
    public async Task<IActionResult> GetSlaReport(CancellationToken ct)
    {
        var now = dateTimeProvider.UtcNow;
        var overdueLeads = await crmDb.Leads.AsNoTracking().CountAsync(l => l.SlaDueAtUtc < now, ct);
        var overdueTickets = await supportDb.Tickets.AsNoTracking().CountAsync(t => t.Status != TicketStatus.Resolved && t.Status != TicketStatus.Closed && t.SlaDueAtUtc < now, ct);
        return Ok(new { EvaluatedAtUtc = now, OverdueLeads = overdueLeads, OverdueTickets = overdueTickets });
    }

    [HttpGet("export")]
    [Authorize(Roles = "OperationsManager,Administrator,FinanceUser")]
    public async Task<IActionResult> ExportSummary([FromQuery] string reason, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(reason))
            return BadRequest(new ProblemDetails { Title = "Export reason is required", Status = 400 });

        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId ?? Guid.Empty,
            "REPORT_EXPORT",
            "OperationalReport",
            "SUMMARY",
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier,
            $"Reason: {reason.Trim()}",
            dateTimeProvider.UtcNow));
        await identityDb.SaveChangesAsync(ct);

        return await GetOperationalSummary(ct);
    }

    [HttpGet("pipeline")]
    [Authorize(Roles = "OperationsManager,Administrator")]
    public async Task<IActionResult> GetPipelineReport(CancellationToken ct)
    {
        var listingsByStatus = await catalogueDb.Listings.AsNoTracking()
            .GroupBy(l => l.Status)
            .Select(g => new { Status = g.Key.ToString(), Count = g.Count() })
            .ToListAsync(ct);

        var dealsByStage = await dealsDb.Deals.AsNoTracking()
            .GroupBy(d => d.Stage)
            .Select(g => new { Stage = g.Key.ToString(), Count = g.Count() })
            .ToListAsync(ct);

        return Ok(new { ListingsByStatus = listingsByStatus, DealsByStage = dealsByStage });
    }
}
