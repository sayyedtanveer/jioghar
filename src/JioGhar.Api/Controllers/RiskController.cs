using JioGhar.Application.Abstractions;
using JioGhar.Modules.TrustAndVerification.Domain;
using JioGhar.Modules.TrustAndVerification.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record RiskScoreRequest(Guid ListingId, Guid SubmittedByUserId, BrokerRiskInput Input);
public sealed record RiskDecisionRequest(RiskCaseDecision Decision, string Notes);
public sealed record RiskAppealRequest(string Reason);

[ApiController]
[Route("api/v1/risk")]
public sealed class RiskController(
    TrustAndVerificationDbContext db,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpPost("score")]
    [Authorize(Roles = "VerificationReviewer,OperationsManager,RelationshipManager")]
    public async Task<IActionResult> Score([FromBody] RiskScoreRequest req, CancellationToken ct)
    {
        var riskCase = BrokerRiskCase.Evaluate(req.ListingId, req.SubmittedByUserId, req.Input);
        db.BrokerRiskCases.Add(riskCase);
        await db.SaveChangesAsync(ct);
        return Ok(new { riskCase.Id, riskCase.RiskScore, Decision = riskCase.Decision.ToString(), riskCase.RiskFactors, riskCase.CanPublish });
    }

    [HttpGet("queue")]
    [Authorize(Roles = "VerificationReviewer,OperationsManager")]
    public async Task<IActionResult> Queue(CancellationToken ct)
    {
        var items = await db.BrokerRiskCases.AsNoTracking()
            .Where(x => x.Decision == RiskCaseDecision.PendingReview || x.AppealReason != null)
            .OrderByDescending(x => x.RiskScore)
            .Take(50)
            .Select(x => new
            {
                x.Id,
                x.ListingId,
                x.RiskScore,
                Decision = x.Decision.ToString(),
                x.RiskFactors,
                x.AppealReason
            })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("{caseId:guid}/decision")]
    [Authorize(Roles = "VerificationReviewer,OperationsManager")]
    public async Task<IActionResult> Decide(Guid caseId, [FromBody] RiskDecisionRequest req, CancellationToken ct)
    {
        var riskCase = await db.BrokerRiskCases.FirstOrDefaultAsync(x => x.Id == caseId, ct);
        if (riskCase is null) return NotFound();

        riskCase.Resolve(currentUser.UserId ?? Guid.Empty, req.Decision, req.Notes);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{caseId:guid}/appeal")]
    [Authorize]
    public async Task<IActionResult> Appeal(Guid caseId, [FromBody] RiskAppealRequest req, CancellationToken ct)
    {
        var riskCase = await db.BrokerRiskCases.FirstOrDefaultAsync(x => x.Id == caseId, ct);
        if (riskCase is null) return NotFound();
        if (riskCase.SubmittedByUserId != currentUser.UserId) return Forbid();

        riskCase.SubmitAppeal(req.Reason);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{caseId:guid}/appeal/decision")]
    [Authorize(Roles = "OperationsManager")]
    public async Task<IActionResult> DecideAppeal(Guid caseId, [FromBody] RiskDecisionRequest req, CancellationToken ct)
    {
        var riskCase = await db.BrokerRiskCases.FirstOrDefaultAsync(x => x.Id == caseId, ct);
        if (riskCase is null) return NotFound();

        riskCase.DecideAppeal(currentUser.UserId ?? Guid.Empty, req.Decision, req.Notes);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
