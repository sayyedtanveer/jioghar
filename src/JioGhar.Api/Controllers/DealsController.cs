using JioGhar.Application.Abstractions;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.Documents.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record AdvanceDealStageRequest(DealStage TargetStage);
public sealed record HandoverReadinessRequest(bool HandoverChecklistSigned, bool SocietyReadyOrAcknowledged);

[ApiController]
[Route("api/v1/deals")]
public sealed class DealsController(
    OffersAndDealsDbContext db,
    DocumentsDbContext docsDb,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> MyDeals(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var isStaff = IsAuthorizedStaff();

        var deals = await db.Deals.AsNoTracking()
            .Where(d => isStaff || d.BuyerUserId == uid || d.OwnerUserId == uid)
            .OrderByDescending(d => d.UpdatedAt)
            .Take(50)
            .Select(d => new
            {
                d.Id,
                d.CaseReference,
                d.PropertyId,
                d.ListingId,
                AgreedAmountPaise = d.AgreedAmount.Paise,
                Stage = d.Stage.ToString(),
                d.HandoverChecklistSigned,
                d.SocietyTransferCompletedOrAcknowledged
            })
            .ToListAsync(ct);

        return Ok(deals);
    }

    [HttpGet("{dealId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetDeal(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();

        if (!deal.IsParticipant(currentUser.UserId.Value) && !IsAuthorizedStaff())
            return NotFound();

        var nextAction = deal.Stage switch
        {
            DealStage.OfferAgreed => "Complete G2 buyer identity, fee terms & document-sharing consent",
            DealStage.DueDiligence => "Complete G3 advocate legal review & close open queries",
            DealStage.AgreementReady => "Complete G4 approved agreement & registration appointment",
            DealStage.RegistrationPending => "Upload & verify G5 official registration completion evidence",
            DealStage.HandoverPending => "Complete G6 signed handover checklist & society transfer",
            DealStage.Closed => "Deal closed — post-possession support available",
            _ => "Review active hold or cancellation status"
        };

        return Ok(new
        {
            deal.Id,
            deal.CaseReference,
            deal.PropertyId,
            deal.ListingId,
            AgreedAmountPaise = deal.AgreedAmount.Paise,
            Stage = deal.Stage.ToString(),
            deal.HandoverChecklistSigned,
            deal.SocietyTransferCompletedOrAcknowledged,
            NextAction = nextAction
        });
    }

    [HttpPost("{dealId:guid}/advance")]
    [Authorize(Roles = "RelationshipManager,OperationsManager,LegalReviewer")]
    public async Task<IActionResult> AdvanceStage(Guid dealId, [FromBody] AdvanceDealStageRequest req, CancellationToken ct)
    {
        var deal = await db.Deals.FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();

        var targetGate = req.TargetStage switch
        {
            DealStage.DueDiligence => DocumentGate.G2,
            DealStage.AgreementReady => DocumentGate.G3,
            DealStage.RegistrationPending => DocumentGate.G4,
            DealStage.HandoverPending => DocumentGate.G5,
            DealStage.Closed => DocumentGate.G6,
            _ => DocumentGate.G0
        };

        var requirements = await docsDb.ChecklistRequirements.AsNoTracking()
            .Where(r => r.CaseId == dealId && r.RequiredGate <= targetGate && r.Basis != RequirementBasis.Optional && r.Basis != RequirementBasis.NotApplicable)
            .ToListAsync(ct);

        var allDocsSatisfied = requirements.Count > 0 && requirements.All(r => r.Status == RequirementSatisfactionStatus.Accepted);
        if (!allDocsSatisfied)
        {
            var missingCodes = requirements.Count == 0
                ? new[] { "CHECKLIST_MISSING" }
                : requirements.Where(r => r.Status != RequirementSatisfactionStatus.Accepted).Select(r => r.DocumentCode).ToArray();
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/GATE_BLOCKED",
                Title = $"{targetGate} document gate blocked",
                Status = 409,
                Detail = $"Unaccepted mandatory documents: {string.Join(", ", missingCodes)}."
            });
        }

        var legalCleared = targetGate < DocumentGate.G3 || await db.LegalReviewCases.AsNoTracking()
            .AnyAsync(l => l.DealId == dealId && l.Conclusion == LegalConclusion.Cleared, ct);
        if (!legalCleared)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/LEGAL_CLEARANCE_REQUIRED",
                Title = "Legal clearance required",
                Status = 409,
                Detail = "G3 requires an advocate LegalReviewCase with Cleared conclusion."
            });
        }

        var agreementApproved = targetGate < DocumentGate.G4 || await db.AgreementVersions.AsNoTracking()
            .AnyAsync(a => a.DealId == dealId && a.OwnerApproved && a.CounterpartyApproved, ct);
        if (!agreementApproved)
        {
            return Conflict(new ProblemDetails
            {
                Type = "https://jioghar.in/errors/AGREEMENT_APPROVAL_REQUIRED",
                Title = "Agreement approvals required",
                Status = 409,
                Detail = "G4 requires an AgreementVersion approved by both Owner and Counterparty."
            });
        }

        deal.AdvanceStage(req.TargetStage, true);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("{dealId:guid}/handover")]
    [Authorize(Roles = "RelationshipManager,OperationsManager,FieldExecutive")]
    public async Task<IActionResult> MarkHandover(Guid dealId, [FromBody] HandoverReadinessRequest req, CancellationToken ct)
    {
        var deal = await db.Deals.FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();

        deal.MarkHandoverAndSocietyReady(req.HandoverChecklistSigned, req.SocietyReadyOrAcknowledged);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private bool IsAuthorizedStaff() =>
        currentUser.IsInRole("RelationshipManager") ||
        currentUser.IsInRole("OperationsManager") ||
        currentUser.IsInRole("LegalReviewer") ||
        currentUser.IsInRole("FinanceUser");
}
