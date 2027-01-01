using JioGhar.SharedKernel;

namespace JioGhar.Modules.Catalogue.Domain;

/// <summary>
/// Scoped, time-limited, revocable owner assistance grant for company staff (BL-005).
/// </summary>
public sealed class OwnerAssistanceGrant : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid OwnerUserId { get; private set; }
    public Guid AssistantUserId { get; private set; }
    public string Scope { get; private set; } = "DraftEdit"; // DraftEdit, PhotoCapture, EvidenceUpload
    public string Purpose { get; private set; } = string.Empty;
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public DateTimeOffset? RevokedAtUtc { get; private set; }

    private OwnerAssistanceGrant() { }

    public static OwnerAssistanceGrant Grant(
        Guid listingId,
        Guid ownerUserId,
        Guid assistantUserId,
        string scope,
        string purpose,
        DateTimeOffset expiresAtUtc)
    {
        if (ownerUserId == assistantUserId)
            throw new ArgumentException("Owner and assistant must be distinct users.");
        return new OwnerAssistanceGrant
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            OwnerUserId = ownerUserId,
            AssistantUserId = assistantUserId,
            Scope = string.IsNullOrWhiteSpace(scope) ? "DraftEdit" : scope.Trim(),
            Purpose = string.IsNullOrWhiteSpace(purpose) ? "Assisted owner onboarding" : purpose.Trim(),
            ExpiresAtUtc = expiresAtUtc
        };
    }

    public void Revoke(DateTimeOffset nowUtc)
    {
        RevokedAtUtc ??= nowUtc;
        IncrementVersion();
    }

    public bool IsActiveAt(DateTimeOffset nowUtc) => RevokedAtUtc is null && ExpiresAtUtc > nowUtc;
}
