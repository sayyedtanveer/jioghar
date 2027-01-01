using JioGhar.SharedKernel;

namespace JioGhar.Modules.CRM.Domain;

public sealed class LeadActivity : Entity<Guid>
{
    public Guid LeadId { get; private set; }
    public Guid ActorUserId { get; private set; }
    public string ActivityType { get; private set; } = string.Empty;
    public string Notes { get; private set; } = string.Empty;
    public DateTimeOffset OccurredAtUtc { get; private set; }

    private LeadActivity() { }

    public static LeadActivity Record(Guid leadId, Guid actorUserId, string activityType, string notes, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            LeadId = leadId,
            ActorUserId = actorUserId,
            ActivityType = activityType.Trim(),
            Notes = notes.Trim(),
            OccurredAtUtc = nowUtc
        };
}

/// <summary>
/// Explicit, revocable contact-sharing consent grant (BFR-003, BFR-023).
/// </summary>
public sealed class ContactReleaseGrant : AggregateRoot<Guid>
{
    public Guid LeadId { get; private set; }
    public Guid OwnerUserId { get; private set; }
    public Guid RecipientUserId { get; private set; }
    public string Purpose { get; private set; } = string.Empty;
    public DateTimeOffset GrantedAtUtc { get; private set; }
    public DateTimeOffset? RevokedAtUtc { get; private set; }

    private ContactReleaseGrant() { }

    public static ContactReleaseGrant Grant(Guid leadId, Guid ownerUserId, Guid recipientUserId, string purpose, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            LeadId = leadId,
            OwnerUserId = ownerUserId,
            RecipientUserId = recipientUserId,
            Purpose = purpose.Trim(),
            GrantedAtUtc = nowUtc
        };

    public void Revoke(DateTimeOffset nowUtc)
    {
        RevokedAtUtc ??= nowUtc;
        IncrementVersion();
    }
}
