using JioGhar.Application.Abstractions;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.Documents.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record AssignLegalRequest(Guid AdvocateUserId);
public sealed record RecordLegalDecisionRequest(LegalConclusion Conclusion, string Findings);
public sealed record CreateAgreementDraftRequest(int RevisionNumber, string TemplateCode);
public sealed record SubmitExternalFundsRequest(string MilestoneKind, long AmountPaise, string MaskedBankReference);
public sealed record CreateHandoverRecordRequest(DateOnly PossessionDate, string MeterReadingsJson, string InventoryJson);
public sealed record CreateRentalRenewalRequest(int Sequence, long NewMonthlyRentPaise, DateOnly TermStart, DateOnly TermEnd);

[ApiController]
[Route("api/v1/deals/{dealId:guid}")]
public sealed class TransactionWorkspaceController(
    OffersAndDealsDbContext db,
    DocumentsDbContext docsDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost("legal/assign")]
    [Authorize(Roles = "OperationsManager,LegalReviewer")]
    public async Task<IActionResult> AssignLegal(Guid dealId, [FromBody] AssignLegalRequest req, CancellationToken ct)
    {
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();

        var legal = LegalReviewCase.Assign(dealId, req.AdvocateUserId);
        db.LegalReviewCases.Add(legal);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/deals/{dealId}/legal/{legal.Id}", new { legal.Id, Conclusion = legal.Conclusion.ToString() });
    }

    [HttpPost("legal/{caseId:guid}/decision")]
    [Authorize(Roles = "LegalReviewer")]
    public async Task<IActionResult> DecideLegal(Guid dealId, Guid caseId, [FromBody] RecordLegalDecisionRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var legal = await db.LegalReviewCases.FirstOrDefaultAsync(l => l.Id == caseId && l.DealId == dealId, ct);
        if (legal is null) return NotFound();

        legal.RecordDecision(currentUser.UserId.Value, req.Conclusion, req.Findings, dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("agreements")]
    [Authorize(Roles = "LegalReviewer,RelationshipManager")]
    public async Task<IActionResult> CreateAgreement(Guid dealId, [FromBody] CreateAgreementDraftRequest req, CancellationToken ct)
    {
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();

        var ag = AgreementVersion.CreateDraft(dealId, req.RevisionNumber, req.TemplateCode);
        db.AgreementVersions.Add(ag);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/deals/{dealId}/agreements/{ag.Id}", new { ag.Id, ag.RevisionNumber, ag.TemplateCode });
    }

    [HttpPost("external-funds")]
    [Authorize]
    public async Task<IActionResult> SubmitExternalFunds(Guid dealId, [FromBody] SubmitExternalFundsRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value)) return Forbid();

        var rec = ExternalFundsRecord.SubmitProof(dealId, req.MilestoneKind, Money.FromPaise(req.AmountPaise), req.MaskedBankReference);
        db.ExternalFundsRecords.Add(rec);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/deals/{dealId}/external-funds/{rec.Id}", new { rec.Id, Status = rec.Status.ToString() });
    }

    [HttpPost("external-funds/{recordId:guid}/acknowledge")]
    [Authorize]
    public async Task<IActionResult> AcknowledgeExternalFunds(Guid dealId, Guid recordId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value)) return Forbid();

        var rec = await db.ExternalFundsRecords.FirstOrDefaultAsync(r => r.Id == recordId && r.DealId == dealId, ct);
        if (rec is null) return NotFound();
        if (rec.CreatedBy == currentUser.UserId.Value) return Forbid();

        rec.AcknowledgeByRecipient();
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("handover-record")]
    [Authorize(Roles = "FieldExecutive,RelationshipManager,OperationsManager")]
    public async Task<IActionResult> CreateHandover(Guid dealId, [FromBody] CreateHandoverRecordRequest req, CancellationToken ct)
    {
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (deal.Stage < DealStage.HandoverPending)
            return Conflict(new ProblemDetails { Title = "GATE_BLOCKED", Status = 409, Detail = "Deal must reach HandoverPending (G5) before handover record creation." });

        var hr = HandoverRecord.Create(dealId, req.PossessionDate, req.MeterReadingsJson, req.InventoryJson);
        db.HandoverRecords.Add(hr);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/deals/{dealId}/handover-record/{hr.Id}", new { hr.Id, hr.PossessionDate });
    }

    [HttpPost("rental-renewal")]
    [Authorize]
    public async Task<IActionResult> CreateRentalRenewal(Guid dealId, [FromBody] CreateRentalRenewalRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value)) return Forbid();

        var renewal = RentalRenewalRecord.Create(dealId, req.Sequence, Money.FromPaise(req.NewMonthlyRentPaise), new DateRange(req.TermStart, req.TermEnd));
        db.RentalRenewals.Add(renewal);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/deals/{dealId}/rental-renewal/{renewal.Id}", new { renewal.Id, renewal.RenewalSequence });
    }

    [HttpGet("workspace")]
    [Authorize]
    public async Task<IActionResult> GetWorkspace(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        var isStaff = User.IsInRole("OperationsManager") || User.IsInRole("LegalReviewer") || User.IsInRole("RelationshipManager") || User.IsInRole("Administrator");
        if (!deal.IsParticipant(currentUser.UserId.Value) && !isStaff) return Forbid();

        var legal = await db.LegalReviewCases.AsNoTracking().Where(l => l.DealId == dealId)
            .Select(l => new { l.Id, l.AssignedAdvocateUserId, Conclusion = l.Conclusion.ToString(), l.FindingsSummary, l.ReviewedAtUtc }).ToListAsync(ct);
        var agreements = await db.AgreementVersions.AsNoTracking().Where(a => a.DealId == dealId)
            .OrderByDescending(a => a.RevisionNumber)
            .Select(a => new { a.Id, a.RevisionNumber, a.TemplateCode, a.OwnerApproved, a.CounterpartyApproved }).ToListAsync(ct);
        var externalFunds = await db.ExternalFundsRecords.AsNoTracking().Where(e => e.DealId == dealId)
            .Select(e => new { e.Id, e.MilestoneKind, AmountPaise = e.Amount.Paise, e.MaskedBankReference, Status = e.Status.ToString() }).ToListAsync(ct);
        var handovers = await db.HandoverRecords.AsNoTracking().Where(h => h.DealId == dealId)
            .Select(h => new { h.Id, h.PossessionDate, h.MeterReadingsJson, h.InventoryJson }).ToListAsync(ct);
        var renewals = await db.RentalRenewals.AsNoTracking().Where(r => r.OriginalDealId == dealId)
            .Select(r => new { r.Id, r.RenewalSequence, NewMonthlyRentPaise = r.NewMonthlyRent.Paise }).ToListAsync(ct);

        var checklist = await docsDb.ChecklistRequirements.AsNoTracking()
            .Where(r => r.CaseId == dealId)
            .OrderBy(r => r.RequiredGate).ThenBy(r => r.DocumentCode)
            .Select(r => new { r.Id, r.DocumentCode, r.Title, Gate = r.RequiredGate.ToString(), Basis = r.Basis.ToString(), Status = r.Status.ToString() })
            .ToListAsync(ct);

        var offers = await db.Offers.AsNoTracking()
            .Where(o => o.ListingId == deal.ListingId)
            .OrderByDescending(o => o.RevisionNumber)
            .Select(o => new { o.Id, o.RevisionNumber, AmountPaise = o.ProposedAmount.Paise, Status = o.Status.ToString(), o.ExpiresAtUtc })
            .ToListAsync(ct);

        var gates = Enum.GetValues<DocumentGate>().Select(g =>
        {
            var reqs = checklist.Where(c => Enum.Parse<DocumentGate>(c.Gate) <= g && c.Basis != "Optional" && c.Basis != "NotApplicable").ToList();
            var blockers = reqs.Where(c => c.Status != "Accepted").Select(c => c.DocumentCode).ToList();
            return new { Gate = g.ToString(), Passed = reqs.Count > 0 && blockers.Count == 0, Blockers = blockers };
        }).ToList();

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
            Deal = new { deal.Id, deal.CaseReference, deal.PropertyId, deal.ListingId, deal.BuyerUserId, deal.OwnerUserId, Stage = deal.Stage.ToString(), AgreedAmountPaise = deal.AgreedAmount.Paise, deal.HandoverChecklistSigned, deal.SocietyTransferCompletedOrAcknowledged },
            NextAction = nextAction,
            Gates = gates,
            RequiredDocuments = checklist,
            OfferHistory = offers,
            LegalReviewCases = legal,
            AgreementVersions = agreements,
            ExternalFundsRecords = externalFunds,
            HandoverRecords = handovers,
            RentalRenewals = renewals
        });
    }

    [HttpPost("agreements/{agreementId:guid}/approve")]
    [Authorize]
    public async Task<IActionResult> ApproveAgreement(Guid dealId, Guid agreementId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value)) return Forbid();

        var ag = await db.AgreementVersions.FirstOrDefaultAsync(a => a.Id == agreementId && a.DealId == dealId, ct);
        if (ag is null) return NotFound();

        if (currentUser.UserId.Value == deal.OwnerUserId) ag.ApproveByOwner();
        else ag.ApproveByCounterparty();

        await db.SaveChangesAsync(ct);
        return Ok(new { ag.Id, ag.OwnerApproved, ag.CounterpartyApproved });
    }
}
