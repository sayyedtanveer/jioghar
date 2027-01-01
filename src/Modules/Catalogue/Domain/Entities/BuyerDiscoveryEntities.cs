using JioGhar.SharedKernel;

namespace JioGhar.Modules.Catalogue.Domain;

public sealed class SavedFavorite : Entity<Guid>
{
    public Guid UserId { get; private set; }
    public Guid ListingId { get; private set; }
    public DateTimeOffset SavedAtUtc { get; private set; }

    private SavedFavorite() { }

    public static SavedFavorite Create(Guid userId, Guid listingId, DateTimeOffset nowUtc) =>
        new() { Id = Guid.NewGuid(), UserId = userId, ListingId = listingId, SavedAtUtc = nowUtc };
}

public sealed class BuyerRequirement : AggregateRoot<Guid>
{
    public Guid BuyerUserId { get; private set; }
    public TransactionType TransactionType { get; private set; }
    public string PreferredLocality { get; private set; } = string.Empty;
    public Money MaxBudget { get; private set; } = null!;
    public int MinBedrooms { get; private set; }

    private BuyerRequirement() { }

    public static BuyerRequirement Create(Guid buyerUserId, TransactionType txType, string locality, Money maxBudget, int minBedrooms)
    {
        return new BuyerRequirement
        {
            Id = Guid.NewGuid(),
            BuyerUserId = buyerUserId,
            TransactionType = txType,
            PreferredLocality = locality.Trim(),
            MaxBudget = maxBudget,
            MinBedrooms = Math.Max(0, minBedrooms)
        };
    }
}
