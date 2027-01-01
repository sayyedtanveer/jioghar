using JioGhar.SharedKernel;

namespace JioGhar.Modules.TrustAndVerification.Domain;

public enum RiskCaseDecision
{
    PendingReview = 1,
    ClearedVerifiedFamily = 2,
    ClearedLegitimateOwner = 3,
    SuspendedSuspectedBroker = 4
}

public sealed record BrokerRiskInput(
    int AccountAgeDays,
    int SharedContactAccountCount,
    int PriorRejectedListingsCount,
    bool RelistedWithin180DaysWithoutRecordedTransfer,
    bool IsRepresentativeRoute,
    int RepresentativeActivePropertyCount,
    bool OwnerIndependentlyConfirmed);

/// <summary>
/// Proactive Broker-Exclusion Risk Scoring Engine (BFR-065 to BFR-073).
/// </summary>
public sealed class BrokerRiskCase : AggregateRoot<Guid>
{
    private readonly List<string> _factors = [];

    public Guid ListingId { get; private set; }
    public Guid SubmittedByUserId { get; private set; }
    public int RiskScore { get; private set; }
    public RiskCaseDecision Decision { get; private set; } = RiskCaseDecision.PendingReview;
    public Guid? FlaggedByReviewerId { get; private set; }
    public Guid? AppealReviewerId { get; private set; }
    public string? AppealReason { get; private set; }
    public string? DecisionNotes { get; private set; }
    public bool OwnerIndependentlyConfirmed { get; private set; }
    public int? ConfirmedListingVersion { get; private set; }
    public DateTimeOffset? OwnerConfirmedAtUtc { get; private set; }
    public IReadOnlyCollection<string> RiskFactors => _factors.AsReadOnly();

    private BrokerRiskCase() { }

    public static BrokerRiskCase Evaluate(Guid listingId, Guid submittedByUserId, BrokerRiskInput input)
    {
        var factors = new List<string>();
        var score = 0;

        if (input.AccountAgeDays < 7) { score += 20; factors.Add("NEW_ACCOUNT_UNDER_7_DAYS"); }
        if (input.SharedContactAccountCount > 0) { score += 30; factors.Add("CONTACT_GRAPH_OVERLAP"); }
        if (input.PriorRejectedListingsCount > 0) { score += 35; factors.Add("PRIOR_REJECTED_LISTING"); }
        if (input.RelistedWithin180DaysWithoutRecordedTransfer) { score += 30; factors.Add("PROPERTY_CHURN_180_DAYS"); }
        if (input.IsRepresentativeRoute && input.RepresentativeActivePropertyCount > 2)
        {
            score += 35;
            factors.Add("REPRESENTATIVE_CAPACITY_EXCEEDED");
        }
        if (input.IsRepresentativeRoute && !input.OwnerIndependentlyConfirmed)
        {
            score += 40;
            factors.Add("PENDING_OWNER_INDEPENDENT_CONFIRMATION");
        }

        var riskCase = new BrokerRiskCase
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            SubmittedByUserId = submittedByUserId,
            RiskScore = Math.Min(100, score),
            Decision = score >= 50 ? RiskCaseDecision.PendingReview : RiskCaseDecision.ClearedLegitimateOwner
        };
        riskCase._factors.AddRange(factors);
        return riskCase;
    }

    public bool CanPublish =>
        Decision is RiskCaseDecision.ClearedLegitimateOwner or RiskCaseDecision.ClearedVerifiedFamily;

    public void Resolve(Guid reviewerId, RiskCaseDecision decision, string notes)
    {
        if (string.IsNullOrWhiteSpace(notes))
            throw new ArgumentException("Decision reason/notes are required.", nameof(notes));

        FlaggedByReviewerId ??= reviewerId;
        Decision = decision;
        DecisionNotes = notes.Trim();
        IncrementVersion();
    }

    public void SubmitAppeal(string reason)
    {
        if (Decision != RiskCaseDecision.SuspendedSuspectedBroker)
            throw new BusinessRuleValidationException(new AppealOnlyForSuspendedRule());
        if (string.IsNullOrWhiteSpace(reason))
            throw new ArgumentException("Appeal reason is required.", nameof(reason));

        AppealReason = reason.Trim();
        IncrementVersion();
    }

    public void DecideAppeal(Guid independentReviewerId, RiskCaseDecision newDecision, string notes)
    {
        if (FlaggedByReviewerId == independentReviewerId)
            throw new BusinessRuleValidationException(new IndependentAppealReviewerRequiredRule());

        AppealReviewerId = independentReviewerId;
        Decision = newDecision;
        DecisionNotes = notes.Trim();
        IncrementVersion();
    }

    public void RecordOwnerConfirmation(bool confirmed, int listingVersion, DateTimeOffset nowUtc)
    {
        OwnerIndependentlyConfirmed = confirmed;
        ConfirmedListingVersion = listingVersion;
        OwnerConfirmedAtUtc = nowUtc;
        if (!confirmed)
        {
            Decision = RiskCaseDecision.SuspendedSuspectedBroker;
            DecisionNotes = "Owner rejected representative submission.";
        }
        IncrementVersion();
    }
}

public sealed class AppealOnlyForSuspendedRule : IBusinessRule
{
    public string Code => "APPEAL_NOT_ELIGIBLE";
    public string Message => "Only suspended risk cases can be appealed.";
    public bool IsBroken() => true;
}

public sealed class IndependentAppealReviewerRequiredRule : IBusinessRule
{
    public string Code => "INDEPENDENT_APPEAL_REVIEWER_REQUIRED";
    public string Message => "Appeal must be decided by a reviewer who did not issue the original suspension (BFR-070).";
    public bool IsBroken() => true;
}
