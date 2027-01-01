using JioGhar.SharedKernel;

namespace JioGhar.Modules.OffersAndDeals.Domain;

public enum SocietyTransferItemStatus { Pending = 1, Submitted = 2, Approved = 3, Rejected = 4 }

/// <summary>
/// Mumbai Society Transfer Checklist (BFR-079 to BFR-082).
/// </summary>
public sealed class SocietyTransferItem : Entity<Guid>
{
    public Guid DealId { get; private set; }
    public string DocumentCode { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public SocietyTransferItemStatus Status { get; private set; } = SocietyTransferItemStatus.Pending;
    public string? RejectionReason { get; private set; }

    private SocietyTransferItem() { }

    public static IReadOnlyList<SocietyTransferItem> CreateDefaultMumbaiChecklist(Guid dealId) =>
    [
        new SocietyTransferItem { Id = Guid.NewGuid(), DealId = dealId, DocumentCode = "D-056", Title = "Society share-certificate transfer form" },
        new SocietyTransferItem { Id = Guid.NewGuid(), DealId = dealId, DocumentCode = "D-057", Title = "Society no-dues certificate" },
        new SocietyTransferItem { Id = Guid.NewGuid(), DealId = dealId, DocumentCode = "D-058", Title = "Society NOC for transfer" },
        new SocietyTransferItem { Id = Guid.NewGuid(), DealId = dealId, DocumentCode = "D-059", Title = "Society membership form" }
    ];

    public void UpdateStatus(SocietyTransferItemStatus status, string? rejectionReason = null)
    {
        Status = status;
        RejectionReason = rejectionReason?.Trim();
    }
}

public sealed class SocietyConfig : AggregateRoot<Guid>
{
    public string SocietyCode { get; private set; } = string.Empty;
    public string SocietyName { get; private set; } = string.Empty;
    public long TransferFeePaise { get; private set; }
    public int TimelineDays { get; private set; }
    public string RequirementsJson { get; private set; } = "[]";

    private SocietyConfig() { }

    public static SocietyConfig Create(string societyCode, string societyName, long transferFeePaise, int timelineDays, string requirementsJson) =>
        new()
        {
            Id = Guid.NewGuid(),
            SocietyCode = societyCode.Trim().ToUpperInvariant(),
            SocietyName = societyName.Trim(),
            TransferFeePaise = transferFeePaise,
            TimelineDays = timelineDays,
            RequirementsJson = string.IsNullOrWhiteSpace(requirementsJson) ? "[]" : requirementsJson
        };
}
