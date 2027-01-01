using JioGhar.SharedKernel;

namespace JioGhar.Modules.CRM.Domain;

public enum LeadStatus { New = 1, Assigned = 2, Qualified = 3, VisitPlanned = 4, OfferRaised = 5, Converted = 6, Lost = 7 }

public sealed class Lead : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid BuyerUserId { get; private set; }
    public Guid? AssignedRmUserId { get; private set; }
    public LeadStatus Status { get; private set; } = LeadStatus.New;
    public string IntendedTimeline { get; private set; } = string.Empty;
    public DateTimeOffset SlaDueAtUtc { get; private set; }

    private Lead() { }

    public static Lead Create(Guid listingId, Guid buyerUserId, string intendedTimeline, DateTimeOffset nowUtc)
    {
        return new Lead
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            BuyerUserId = buyerUserId,
            IntendedTimeline = intendedTimeline.Trim(),
            Status = LeadStatus.New,
            SlaDueAtUtc = nowUtc.AddHours(4)
        };
    }

    public void AssignRm(Guid rmUserId)
    {
        AssignedRmUserId = rmUserId;
        if (Status == LeadStatus.New) Status = LeadStatus.Assigned;
        IncrementVersion();
    }

    public void UpdateStatus(LeadStatus newStatus)
    {
        Status = newStatus;
        IncrementVersion();
    }
}
