using JioGhar.SharedKernel;

namespace JioGhar.Modules.Visits.Domain;

/// <summary>
/// Key & access-device custody register (BFR-026: unreturned keys survive visit completion).
/// </summary>
public sealed class KeyCustodyRecord : AggregateRoot<Guid>
{
    public Guid VisitId { get; private set; }
    public Guid PropertyId { get; private set; }
    public Guid CustodianUserId { get; private set; }
    public string KeyDescription { get; private set; } = string.Empty;
    public DateTimeOffset IssuedAtUtc { get; private set; }
    public DateTimeOffset? ReturnedAtUtc { get; private set; }

    private KeyCustodyRecord() { }

    public static KeyCustodyRecord Issue(Guid visitId, Guid propertyId, Guid custodianUserId, string keyDescription, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            VisitId = visitId,
            PropertyId = propertyId,
            CustodianUserId = custodianUserId,
            KeyDescription = keyDescription.Trim(),
            IssuedAtUtc = nowUtc
        };

    public void MarkReturned(DateTimeOffset nowUtc)
    {
        ReturnedAtUtc ??= nowUtc;
        IncrementVersion();
    }
}
