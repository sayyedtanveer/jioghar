using JioGhar.SharedKernel;

namespace JioGhar.Modules.CRM.Domain;

public enum OwnerIntakeStatus
{
    New = 1,
    ContactVerificationPending = 2,
    Contacted = 3,
    AssistanceScheduled = 4,
    OwnerDraftLinked = 5,
    EvidencePending = 6,
    IndependentReview = 7,
    Published = 8,
    Duplicate = 9,
    Withdrawn = 10,
    Ineligible = 11,
    ClosedWithoutListing = 12
}

public enum SourcingCaseStatus
{
    New = 1,
    Qualified = 2,
    Searching = 3,
    SuitableMatchesAvailable = 4,
    CustomerReviewing = 5,
    EnquiryVisitLinked = 6,
    Converted = 7,
    Paused = 8,
    Expired = 9,
    ClosedUnmatched = 10,
    Withdrawn = 11
}

public enum OwnerReferralStatus
{
    Initiated = 1,
    Consented = 2,
    ListingVerified = 3,
    RewardBlockedPolicy = 4,
    RewardApproved = 5
}

/// <summary>
/// Assisted or self-service owner acquisition intake (BL-004, BL-006).
/// </summary>
public sealed class OwnerIntake : AggregateRoot<Guid>
{
    public Guid OwnerUserId { get; private set; }
    public string VerifiedContact { get; private set; } = string.Empty;
    public string TransactionIntent { get; private set; } = "Rent"; // Sale, Rent
    public string Locality { get; private set; } = string.Empty;
    public string Pincode { get; private set; } = string.Empty;
    public string Configuration { get; private set; } = string.Empty;
    public long IndicativeAmountPaise { get; private set; }
    public bool AssistanceRequested { get; private set; }
    public OwnerIntakeStatus Status { get; private set; } = OwnerIntakeStatus.New;
    public Guid? AssignedStaffUserId { get; private set; }
    public Guid? LinkedListingId { get; private set; }
    public string SourceChannel { get; private set; } = "Direct";
    public string? CampaignCode { get; private set; }
    public string? NextAction { get; private set; }
    public DateTimeOffset? FollowUpAtUtc { get; private set; }
    public string? OutcomeNotes { get; private set; }
    public bool ConsentRecorded { get; private set; }
    public string IdempotencyKey { get; private set; } = string.Empty;

    private OwnerIntake() { }

    public static OwnerIntake Create(
        Guid ownerUserId,
        string verifiedContact,
        string transactionIntent,
        string locality,
        string pincode,
        string configuration,
        long indicativeAmountPaise,
        bool assistanceRequested,
        string sourceChannel,
        string? campaignCode,
        bool consentRecorded,
        string idempotencyKey)
    {
        if (!consentRecorded) throw new InvalidOperationException("OWNER_CONSENT_REQUIRED");
        return new OwnerIntake
        {
            Id = Guid.NewGuid(),
            OwnerUserId = ownerUserId,
            VerifiedContact = verifiedContact.Trim(),
            TransactionIntent = string.IsNullOrWhiteSpace(transactionIntent) ? "Rent" : transactionIntent.Trim(),
            Locality = locality.Trim(),
            Pincode = pincode.Trim(),
            Configuration = configuration.Trim(),
            IndicativeAmountPaise = Math.Max(0, indicativeAmountPaise),
            AssistanceRequested = assistanceRequested,
            Status = assistanceRequested ? OwnerIntakeStatus.Contacted : OwnerIntakeStatus.New,
            SourceChannel = string.IsNullOrWhiteSpace(sourceChannel) ? "Direct" : sourceChannel.Trim(),
            CampaignCode = campaignCode?.Trim(),
            NextAction = assistanceRequested ? "Assign Acquisition Specialist" : "Complete Self-Service Listing",
            ConsentRecorded = consentRecorded,
            IdempotencyKey = idempotencyKey
        };
    }

    public void Assign(Guid staffUserId, DateTimeOffset followUpAtUtc)
    {
        AssignedStaffUserId = staffUserId;
        FollowUpAtUtc = followUpAtUtc;
        NextAction = "Contact Owner & Schedule Visit";
        IncrementVersion();
    }

    public void ScheduleAssistance(DateTimeOffset visitAtUtc, string? notes)
    {
        Status = OwnerIntakeStatus.AssistanceScheduled;
        FollowUpAtUtc = visitAtUtc;
        OutcomeNotes = notes?.Trim();
        NextAction = "Field Executive On-Site Capture";
        IncrementVersion();
    }

    public void LinkListing(Guid listingId)
    {
        LinkedListingId = listingId;
        Status = OwnerIntakeStatus.OwnerDraftLinked;
        NextAction = "Owner Revision Approval & Evidence";
        IncrementVersion();
    }

    public void RecordOutcome(OwnerIntakeStatus status, string? notes)
    {
        Status = status;
        OutcomeNotes = notes?.Trim();
        if (status is OwnerIntakeStatus.Withdrawn or OwnerIntakeStatus.Duplicate or OwnerIntakeStatus.Ineligible or OwnerIntakeStatus.Published)
        {
            NextAction = $"Closed ({status})";
            FollowUpAtUtc = null;
        }
        IncrementVersion();
    }
}

/// <summary>
/// Demand-led "Find My Home" sourcing case (BL-008, BL-009).
/// </summary>
public sealed class DemandSourcingCase : AggregateRoot<Guid>
{
    public Guid CustomerUserId { get; private set; }
    public Guid? ProfileId { get; private set; }
    public string TransactionIntent { get; private set; } = "Rent";
    public string LocalitiesJson { get; private set; } = "[]";
    public long? MinBudgetPaise { get; private set; }
    public long MaxBudgetPaise { get; private set; }
    public string Configuration { get; private set; } = string.Empty;
    public string DesiredTiming { get; private set; } = "Immediate";
    public string ContactPreference { get; private set; } = "InApp";
    public SourcingCaseStatus Status { get; private set; } = SourcingCaseStatus.New;
    public Guid? AssignedRmUserId { get; private set; }
    public string Priority { get; private set; } = "Normal";
    public DateTimeOffset? NextFollowUpAtUtc { get; private set; }
    public string? LinkedListingIdsJson { get; private set; } = "[]";
    public string? OutcomeReason { get; private set; }
    public bool ConsentRecorded { get; private set; }
    public string IdempotencyKey { get; private set; } = string.Empty;

    private DemandSourcingCase() { }

    public static DemandSourcingCase Create(
        Guid customerUserId,
        Guid? profileId,
        string transactionIntent,
        string localitiesJson,
        long? minBudgetPaise,
        long maxBudgetPaise,
        string configuration,
        string desiredTiming,
        string contactPreference,
        bool consentRecorded,
        string idempotencyKey)
    {
        if (!consentRecorded) throw new InvalidOperationException("SOURCING_CONSENT_REQUIRED");
        return new DemandSourcingCase
        {
            Id = Guid.NewGuid(),
            CustomerUserId = customerUserId,
            ProfileId = profileId,
            TransactionIntent = string.IsNullOrWhiteSpace(transactionIntent) ? "Rent" : transactionIntent.Trim(),
            LocalitiesJson = string.IsNullOrWhiteSpace(localitiesJson) ? "[]" : localitiesJson,
            MinBudgetPaise = minBudgetPaise,
            MaxBudgetPaise = Math.Max(0, maxBudgetPaise),
            Configuration = configuration.Trim(),
            DesiredTiming = string.IsNullOrWhiteSpace(desiredTiming) ? "Immediate" : desiredTiming.Trim(),
            ContactPreference = string.IsNullOrWhiteSpace(contactPreference) ? "InApp" : contactPreference.Trim(),
            ConsentRecorded = consentRecorded,
            IdempotencyKey = idempotencyKey
        };
    }

    public void Assign(Guid rmUserId, string priority, DateTimeOffset nextFollowUpAtUtc)
    {
        AssignedRmUserId = rmUserId;
        Priority = string.IsNullOrWhiteSpace(priority) ? "Normal" : priority.Trim();
        NextFollowUpAtUtc = nextFollowUpAtUtc;
        if (Status == SourcingCaseStatus.New) Status = SourcingCaseStatus.Qualified;
        IncrementVersion();
    }

    public void LinkMatches(string linkedListingIdsJson)
    {
        LinkedListingIdsJson = linkedListingIdsJson;
        Status = SourcingCaseStatus.SuitableMatchesAvailable;
        IncrementVersion();
    }

    public void UpdateStatus(SourcingCaseStatus status, string? reason)
    {
        Status = status;
        OutcomeReason = reason?.Trim();
        IncrementVersion();
    }
}

/// <summary>
/// Direct owner referral with anti-fraud & approval-gated rewards (BL-013).
/// </summary>
public sealed class OwnerReferral : AggregateRoot<Guid>
{
    public Guid ReferrerUserId { get; private set; }
    public string ReferralCode { get; private set; } = string.Empty;
    public string? ReferredContact { get; private set; }
    public Guid? ReferredOwnerUserId { get; private set; }
    public Guid? LinkedIntakeId { get; private set; }
    public Guid? LinkedListingId { get; private set; }
    public OwnerReferralStatus Status { get; private set; } = OwnerReferralStatus.Initiated;
    public Guid? RewardApprovedByUserId { get; private set; }

    private OwnerReferral() { }

    public static OwnerReferral Create(Guid referrerUserId, string referralCode, string? referredContact) =>
        new()
        {
            Id = Guid.NewGuid(),
            ReferrerUserId = referrerUserId,
            ReferralCode = referralCode.Trim().ToUpperInvariant(),
            ReferredContact = referredContact?.Trim(),
            Status = OwnerReferralStatus.Initiated
        };

    public void ClaimByReferredOwner(Guid referredOwnerUserId, Guid intakeId)
    {
        if (referredOwnerUserId == ReferrerUserId)
            throw new InvalidOperationException("SELF_REFERRAL_PROHIBITED");
        ReferredOwnerUserId = referredOwnerUserId;
        LinkedIntakeId = intakeId;
        Status = OwnerReferralStatus.Consented;
        IncrementVersion();
    }
}
