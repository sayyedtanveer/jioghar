using JioGhar.SharedKernel;

namespace JioGhar.Modules.Configuration.Domain;

public enum MasterCategory
{
    Locality = 1,
    PropertyCategory = 2,
    Amenity = 3,
    ReasonCode = 4,
    SlaRule = 5,
    BusinessCalendarHoliday = 6,
    LegalProfile = 7
}

/// <summary>
/// Effective-dated master configuration & legal profiles (BFR-054, BFR-063).
/// </summary>
public sealed class MasterLookupItem : AggregateRoot<Guid>
{
    public MasterCategory Category { get; private set; }
    public string Code { get; private set; } = string.Empty;
    public string DisplayName { get; private set; } = string.Empty;
    public string MetadataJson { get; private set; } = "{}";
    public DateOnly EffectiveFrom { get; private set; }
    public bool IsActive { get; private set; } = true;

    private MasterLookupItem() { }

    public static MasterLookupItem Create(
        MasterCategory category,
        string code,
        string displayName,
        string metadataJson,
        DateOnly effectiveFrom)
    {
        if (string.IsNullOrWhiteSpace(code)) throw new ArgumentException("Code is required.", nameof(code));
        if (string.IsNullOrWhiteSpace(displayName)) throw new ArgumentException("DisplayName is required.", nameof(displayName));

        return new MasterLookupItem
        {
            Id = Guid.NewGuid(),
            Category = category,
            Code = code.Trim().ToUpperInvariant(),
            DisplayName = displayName.Trim(),
            MetadataJson = string.IsNullOrWhiteSpace(metadataJson) ? "{}" : metadataJson,
            EffectiveFrom = effectiveFrom,
            IsActive = true
        };
    }

    public void Deactivate()
    {
        IsActive = false;
        IncrementVersion();
    }
}
