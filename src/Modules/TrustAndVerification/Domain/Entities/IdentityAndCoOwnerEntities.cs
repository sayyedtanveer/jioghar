using JioGhar.SharedKernel;

namespace JioGhar.Modules.TrustAndVerification.Domain;

public enum VerificationDecisionStatus { Pending = 1, Verified = 2, Rejected = 3 }

public sealed class IdentityVerificationCase : AggregateRoot<Guid>
{
    public Guid UserId { get; private set; }
    public Guid DocumentVersionId { get; private set; }
    public VerificationDecisionStatus Status { get; private set; } = VerificationDecisionStatus.Pending;
    public Guid? ReviewerUserId { get; private set; }
    public string? Notes { get; private set; }
    public DateTimeOffset? ReviewedAtUtc { get; private set; }

    private IdentityVerificationCase() { }

    public static IdentityVerificationCase Submit(Guid userId, Guid documentVersionId) =>
        new()
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            DocumentVersionId = documentVersionId,
            Status = VerificationDecisionStatus.Pending
        };

    public void Decide(Guid reviewerUserId, bool verified, string? notes, DateTimeOffset nowUtc)
    {
        if (reviewerUserId == UserId)
            throw new InvalidOperationException("Self-verification is forbidden (BFR-002).");

        ReviewerUserId = reviewerUserId;
        Status = verified ? VerificationDecisionStatus.Verified : VerificationDecisionStatus.Rejected;
        Notes = notes?.Trim();
        ReviewedAtUtc = nowUtc;
        IncrementVersion();
    }
}

public sealed class CoOwnerApproval : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid CoOwnerUserId { get; private set; }
    public VerificationDecisionStatus Status { get; private set; } = VerificationDecisionStatus.Pending;
    public string? Notes { get; private set; }
    public DateTimeOffset? DecidedAtUtc { get; private set; }

    private CoOwnerApproval() { }

    public static CoOwnerApproval Request(Guid listingId, Guid coOwnerUserId) =>
        new()
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            CoOwnerUserId = coOwnerUserId,
            Status = VerificationDecisionStatus.Pending
        };

    public void Decide(Guid actorUserId, bool approved, string? notes, DateTimeOffset nowUtc)
    {
        if (actorUserId != CoOwnerUserId)
            throw new InvalidOperationException("Only the named co-owner can record this decision (BFR-005).");

        Status = approved ? VerificationDecisionStatus.Verified : VerificationDecisionStatus.Rejected;
        Notes = notes?.Trim();
        DecidedAtUtc = nowUtc;
        IncrementVersion();
    }
}

public sealed class RepresentativeCapacityOverride : AggregateRoot<Guid>
{
    public Guid RepresentativeUserId { get; private set; }
    public int ApprovedMaxProperties { get; private set; }
    public string Reason { get; private set; } = string.Empty;
    public Guid ApprovedByUserId { get; private set; }
    public DateTimeOffset ApprovedAtUtc { get; private set; }

    private RepresentativeCapacityOverride() { }

    public static RepresentativeCapacityOverride Grant(Guid representativeUserId, int maxProperties, string reason, Guid approvedByUserId, DateTimeOffset nowUtc)
    {
        if (maxProperties < 1) throw new ArgumentOutOfRangeException(nameof(maxProperties));
        if (string.IsNullOrWhiteSpace(reason)) throw new ArgumentException("Override reason is required.", nameof(reason));
        return new RepresentativeCapacityOverride
        {
            Id = Guid.NewGuid(),
            RepresentativeUserId = representativeUserId,
            ApprovedMaxProperties = maxProperties,
            Reason = reason.Trim(),
            ApprovedByUserId = approvedByUserId,
            ApprovedAtUtc = nowUtc
        };
    }
}
