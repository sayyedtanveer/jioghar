using JioGhar.SharedKernel;

namespace JioGhar.Modules.Identity.Domain;

public sealed class StaffProfile : AggregateRoot<Guid>
{
    public Guid UserId { get; private set; }
    public string EmployeeCode { get; private set; } = string.Empty;
    public string AssignedZoneCode { get; private set; } = string.Empty;
    public bool MfaEnabled { get; private set; }
    public bool IsActive { get; private set; } = true;

    private StaffProfile() { }

    public static StaffProfile Create(Guid userId, string employeeCode, string assignedZoneCode, bool mfaEnabled)
    {
        return new StaffProfile
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            EmployeeCode = employeeCode.Trim().ToUpperInvariant(),
            AssignedZoneCode = assignedZoneCode.Trim().ToUpperInvariant(),
            MfaEnabled = mfaEnabled,
            IsActive = true
        };
    }

    public void Deactivate()
    {
        IsActive = false;
        IncrementVersion();
    }
}

public sealed class AccountRestriction : AggregateRoot<Guid>
{
    public Guid UserId { get; private set; }
    public string Reason { get; private set; } = string.Empty;
    public Guid RestrictedByUserId { get; private set; }
    public DateTimeOffset RestrictedAtUtc { get; private set; }
    public DateTimeOffset? LiftedAtUtc { get; private set; }

    private AccountRestriction() { }

    public static AccountRestriction Apply(Guid userId, string reason, Guid restrictedByUserId, DateTimeOffset nowUtc)
    {
        if (string.IsNullOrWhiteSpace(reason)) throw new ArgumentException("Reason is required.", nameof(reason));
        return new AccountRestriction
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Reason = reason.Trim(),
            RestrictedByUserId = restrictedByUserId,
            RestrictedAtUtc = nowUtc
        };
    }

    public void Lift(Guid liftedByUserId, DateTimeOffset nowUtc)
    {
        if (liftedByUserId == RestrictedByUserId && RestrictedByUserId != Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED: Restricting actor cannot self-lift restriction.");
        LiftedAtUtc ??= nowUtc;
        IncrementVersion();
    }
}

public enum DeletionRequestStatus { Submitted = 1, RetentionReview = 2, Completed = 3, PartiallyRetainedForLegalHold = 4 }

/// <summary>
/// In-app & web account deletion request (BFR-049, MOB-016).
/// </summary>
public sealed class AccountDeletionRequest : AggregateRoot<Guid>
{
    public Guid UserId { get; private set; }
    public string Reason { get; private set; } = string.Empty;
    public DeletionRequestStatus Status { get; private set; } = DeletionRequestStatus.Submitted;
    public DateTimeOffset DueAtUtc { get; private set; }
    public string? RetentionExplanation { get; private set; }

    private AccountDeletionRequest() { }

    public static AccountDeletionRequest Submit(Guid userId, string reason, DateTimeOffset nowUtc)
    {
        return new AccountDeletionRequest
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Reason = string.IsNullOrWhiteSpace(reason) ? "User requested deletion" : reason.Trim(),
            Status = DeletionRequestStatus.Submitted,
            DueAtUtc = nowUtc.AddDays(30)
        };
    }

    public void Decide(DeletionRequestStatus status, string? explanation)
    {
        Status = status;
        RetentionExplanation = explanation?.Trim();
        IncrementVersion();
    }
}
