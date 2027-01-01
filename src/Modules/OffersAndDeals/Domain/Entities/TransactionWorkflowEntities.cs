using JioGhar.SharedKernel;

namespace JioGhar.Modules.OffersAndDeals.Domain;

public enum LegalConclusion { Pending = 1, Conditional = 2, Cleared = 3, Blocked = 4 }

public sealed class LegalReviewCase : AggregateRoot<Guid>
{
    public Guid DealId { get; private set; }
    public Guid AssignedAdvocateUserId { get; private set; }
    public LegalConclusion Conclusion { get; private set; } = LegalConclusion.Pending;
    public string FindingsSummary { get; private set; } = string.Empty;
    public DateTimeOffset? ReviewedAtUtc { get; private set; }

    private LegalReviewCase() { }

    public static LegalReviewCase Assign(Guid dealId, Guid advocateUserId) =>
        new() { Id = Guid.NewGuid(), DealId = dealId, AssignedAdvocateUserId = advocateUserId };

    public void RecordDecision(Guid actorUserId, LegalConclusion conclusion, string findings, DateTimeOffset nowUtc)
    {
        if (actorUserId != AssignedAdvocateUserId)
            throw new BusinessRuleValidationException(new AssignedAdvocateOnlyRule());

        Conclusion = conclusion;
        FindingsSummary = findings.Trim();
        ReviewedAtUtc = nowUtc;
        IncrementVersion();
    }
}

public sealed class AgreementVersion : AggregateRoot<Guid>
{
    public Guid DealId { get; private set; }
    public int RevisionNumber { get; private set; }
    public string TemplateCode { get; private set; } = string.Empty;
    public bool OwnerApproved { get; private set; }
    public bool CounterpartyApproved { get; private set; }

    private AgreementVersion() { }

    public static AgreementVersion CreateDraft(Guid dealId, int revisionNumber, string templateCode) =>
        new() { Id = Guid.NewGuid(), DealId = dealId, RevisionNumber = revisionNumber, TemplateCode = templateCode.Trim() };

    public void ApproveByOwner() { OwnerApproved = true; IncrementVersion(); }
    public void ApproveByCounterparty() { CounterpartyApproved = true; IncrementVersion(); }
}

public sealed class LoanApplicationRecord : AggregateRoot<Guid>
{
    public Guid DealId { get; private set; }
    public Guid BuyerUserId { get; private set; }
    public string LenderId { get; private set; } = string.Empty;
    public Money RequestedAmount { get; private set; } = null!;
    public bool ReferralDisclosureAccepted { get; private set; }
    public string Status { get; private set; } = "SubmittedToLender";

    private LoanApplicationRecord() { }

    public static LoanApplicationRecord Submit(Guid dealId, Guid buyerUserId, string lenderId, Money amount, bool disclosureAccepted) =>
        new()
        {
            Id = Guid.NewGuid(),
            DealId = dealId,
            BuyerUserId = buyerUserId,
            LenderId = lenderId,
            RequestedAmount = amount,
            ReferralDisclosureAccepted = disclosureAccepted
        };
}

public enum ExternalFundsStatus { EvidenceUploaded = 1, CounterpartyAcknowledged = 2, Disputed = 3 }

/// <summary>
/// Direct-party property consideration/deposit evidence (never booked as platform revenue per BFR-030).
/// </summary>
public sealed class ExternalFundsRecord : AggregateRoot<Guid>
{
    public Guid DealId { get; private set; }
    public string MilestoneKind { get; private set; } = string.Empty;
    public Money Amount { get; private set; } = null!;
    public string MaskedBankReference { get; private set; } = string.Empty;
    public ExternalFundsStatus Status { get; private set; } = ExternalFundsStatus.EvidenceUploaded;

    private ExternalFundsRecord() { }

    public static ExternalFundsRecord SubmitProof(Guid dealId, string milestoneKind, Money amount, string maskedRef) =>
        new()
        {
            Id = Guid.NewGuid(),
            DealId = dealId,
            MilestoneKind = milestoneKind.Trim(),
            Amount = amount,
            MaskedBankReference = maskedRef.Trim()
        };

    public void AcknowledgeByRecipient() { Status = ExternalFundsStatus.CounterpartyAcknowledged; IncrementVersion(); }
    public void MarkDisputed() { Status = ExternalFundsStatus.Disputed; IncrementVersion(); }
}

public sealed class HandoverRecord : AggregateRoot<Guid>
{
    public Guid DealId { get; private set; }
    public DateOnly PossessionDate { get; private set; }
    public string MeterReadingsJson { get; private set; } = "{}";
    public string InventoryJson { get; private set; } = "[]";
    public bool OwnerAcknowledged { get; private set; }
    public bool CounterpartyAcknowledged { get; private set; }

    private HandoverRecord() { }

    public static HandoverRecord Create(Guid dealId, DateOnly possessionDate, string meterReadingsJson, string inventoryJson) =>
        new()
        {
            Id = Guid.NewGuid(),
            DealId = dealId,
            PossessionDate = possessionDate,
            MeterReadingsJson = string.IsNullOrWhiteSpace(meterReadingsJson) ? "{}" : meterReadingsJson,
            InventoryJson = string.IsNullOrWhiteSpace(inventoryJson) ? "[]" : inventoryJson
        };

    public void AcknowledgeOwner() { OwnerAcknowledged = true; IncrementVersion(); }
    public void AcknowledgeCounterparty() { CounterpartyAcknowledged = true; IncrementVersion(); }
}

public sealed class RentalRenewalRecord : AggregateRoot<Guid>
{
    public Guid OriginalDealId { get; private set; }
    public int RenewalSequence { get; private set; }
    public Money NewMonthlyRent { get; private set; } = null!;
    public DateRange NewTerm { get; private set; } = null!;

    private RentalRenewalRecord() { }

    public static RentalRenewalRecord Create(Guid originalDealId, int sequence, Money newRent, DateRange newTerm) =>
        new()
        {
            Id = Guid.NewGuid(),
            OriginalDealId = originalDealId,
            RenewalSequence = sequence,
            NewMonthlyRent = newRent,
            NewTerm = newTerm
        };
}

public sealed class AssignedAdvocateOnlyRule : IBusinessRule
{
    public string Code => "ASSIGNED_ADVOCATE_ONLY";
    public string Message => "Only the assigned legal reviewer can record the transaction legal conclusion (BFR-034).";
    public bool IsBroken() => true;
}
