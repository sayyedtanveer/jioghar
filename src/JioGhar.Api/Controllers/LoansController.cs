using JioGhar.Application.Abstractions;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record LoanEligibilityRequest(long MonthlyNetIncomePaise, long ExistingMonthlyObligationsPaise, long PropertyPricePaise, int TenureYears = 20, decimal AnnualRatePercent = 8.65m);
public sealed record CreateLoanApplicationRequest(Guid DealId, string LenderId, long RequestedAmountPaise, bool ReferralDisclosureAccepted);

[ApiController]
[Route("api/v1/loan")]
public sealed class LoansController(
    OffersAndDealsDbContext dealsDb,
    ICurrentUser currentUser) : ControllerBase
{
    private static readonly object[] PartnerLenders =
    [
        new
        {
            LenderId = "LEND-SBI-DEV",
            Name = "State Bank Partner (Dev Config)",
            IndicativeRatePercent = 8.50m,
            ProcessingFeeNote = "Configured by finance; subject to lender sanction",
            EffectiveFrom = "2026-12-01",
            ExpiresOn = "2027-06-30",
            ReferralFeeDisclosed = true,
            ReferralDisclosureText = "JioGhar may receive a disclosed facilitation fee from the lender upon disbursement; this does not affect your property price."
        },
        new
        {
            LenderId = "LEND-HDFC-DEV",
            Name = "HDFC Housing Partner (Dev Config)",
            IndicativeRatePercent = 8.70m,
            ProcessingFeeNote = "Configured by finance; subject to lender sanction",
            EffectiveFrom = "2026-12-01",
            ExpiresOn = "2027-06-30",
            ReferralFeeDisclosed = true,
            ReferralDisclosureText = "JioGhar may receive a disclosed facilitation fee from the lender upon disbursement; this does not affect your property price."
        }
    ];

    /// <summary>
    /// Indicative home loan eligibility & EMI calculator (BFR-074).
    /// </summary>
    [HttpPost("eligibility")]
    [AllowAnonymous]
    public IActionResult CalculateEligibility([FromBody] LoanEligibilityRequest req)
    {
        var disposablePaise = Math.Max(0, (req.MonthlyNetIncomePaise / 2) - req.ExistingMonthlyObligationsPaise);
        var monthlyRate = (double)req.AnnualRatePercent / 1200.0;
        var months = Math.Clamp(req.TenureYears, 1, 30) * 12;
        var factor = monthlyRate > 0
            ? (Math.Pow(1 + monthlyRate, months) - 1) / (monthlyRate * Math.Pow(1 + monthlyRate, months))
            : months;

        var maxLoanFromIncome = (long)(disposablePaise * factor);
        var maxLtvLoan = (long)(req.PropertyPricePaise * 0.80);
        var indicativeMaxLoanPaise = Math.Min(maxLoanFromIncome, maxLtvLoan);

        var emiFactor = monthlyRate > 0
            ? (monthlyRate * Math.Pow(1 + monthlyRate, months)) / (Math.Pow(1 + monthlyRate, months) - 1)
            : 1.0 / months;
        var estimatedEmiPaise = (long)(indicativeMaxLoanPaise * emiFactor);

        return Ok(new
        {
            IsIndicativeOnly = true,
            Disclaimer = "Indicative estimate only. JioGhar facilitates lender introductions and is not a lender. Final sanction and rate are determined solely by the lender (BFR-074).",
            IndicativeMaxLoanPaise = indicativeMaxLoanPaise,
            EstimatedMonthlyEmiPaise = estimatedEmiPaise,
            TenureMonths = months,
            AssumedAnnualRatePercent = req.AnnualRatePercent
        });
    }

    [HttpGet("lenders")]
    [AllowAnonymous]
    public IActionResult GetLenders() => Ok(PartnerLenders);

    [HttpGet("checklist/{lenderId}")]
    [Authorize]
    public IActionResult GetChecklist(string lenderId) => Ok(new
    {
        LenderId = lenderId,
        Items = new[]
        {
            new { Code = "D-060", Title = "Buyer loan application form", Required = true },
            new { Code = "DOC-029", Title = "Buyer PAN / tax identifier", Required = true },
            new { Code = "D-061", Title = "Loan sanction letter (not a completion event)", Required = false },
            new { Code = "D-062", Title = "Loan disbursement confirmation (not a completion event)", Required = false }
        }
    });

    [HttpPost("application")]
    [Authorize]
    public async Task<IActionResult> CreateApplication([FromBody] CreateLoanApplicationRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!req.ReferralDisclosureAccepted)
        {
            return BadRequest(new ProblemDetails
            {
                Title = "Referral disclosure consent required",
                Status = 400,
                Detail = "Buyer must acknowledge the lender referral-fee disclosure before submitting (BFR-078)."
            });
        }

        var deal = await dealsDb.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == req.DealId, ct);
        if (deal is null) return NotFound(new ProblemDetails { Title = "Deal not found", Status = 404 });
        if (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("OperationsManager"))
            return Forbid();

        var app = LoanApplicationRecord.Submit(req.DealId, currentUser.UserId.Value, req.LenderId, Money.FromPaise(req.RequestedAmountPaise), req.ReferralDisclosureAccepted);
        dealsDb.LoanApplications.Add(app);
        await dealsDb.SaveChangesAsync(ct);

        return Created($"/api/v1/loan/application/{app.Id}", new
        {
            ApplicationId = app.Id,
            app.DealId,
            app.LenderId,
            RequestedAmountPaise = app.RequestedAmount.Paise,
            Status = app.Status.ToString(),
            MarksDealCompleted = false
        });
    }

    [HttpGet("applications/{dealId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetByDeal(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await dealsDb.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (deal.BuyerUserId != currentUser.UserId.Value && !User.IsInRole("OperationsManager") && !User.IsInRole("LegalReviewer"))
            return Forbid();

        var apps = await dealsDb.LoanApplications.AsNoTracking()
            .Where(a => a.DealId == dealId)
            .Select(a => new { a.Id, a.LenderId, RequestedAmountPaise = a.RequestedAmount.Paise, Status = a.Status.ToString() })
            .ToListAsync(ct);
        return Ok(apps);
    }
}
