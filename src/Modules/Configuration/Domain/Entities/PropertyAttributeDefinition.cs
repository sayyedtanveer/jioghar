using JioGhar.SharedKernel;

namespace JioGhar.Modules.Configuration.Domain;

public enum AttributeDataType
{
    Boolean = 1,
    SingleEnum = 2,
    MultiEnum = 3,
    Integer = 4,
    Decimal = 5,
    MoneyPaise = 6,
    Date = 7,
    Range = 8,
    ShortText = 9
}

public enum AttributeLifecycleStatus
{
    Draft = 1,
    PendingReview = 2,
    Published = 3,
    Retired = 4
}

/// <summary>
/// Policy guard preventing discriminatory or sensitive personal attributes in search/matching (SD-004, BRD V3.1 Part V Sec 5-6).
/// </summary>
public static class PropertyAttributePolicy
{
    private static readonly string[] ProhibitedTokens =
    [
        "marital", "married", "unmarried", "bachelor", "bachelors", "religion", "caste",
        "ethnicity", "nationality", "gender", "women_only", "men_only", "family_only",
        "salary", "employer", "income_proof", "food_habit", "veg_only", "non_veg"
    ];

    public static bool IsProhibitedKeyOrLabel(string key, string displayName)
    {
        var k = (key ?? string.Empty).Trim().ToLowerInvariant();
        var d = (displayName ?? string.Empty).Trim().ToLowerInvariant();
        return ProhibitedTokens.Any(t => k.Contains(t, StringComparison.Ordinal) || d.Contains(t, StringComparison.Ordinal));
    }
}

/// <summary>
/// Versioned metadata-driven property attribute definition (SD-002, SD-003).
/// </summary>
public sealed class PropertyAttributeDefinition : AggregateRoot<Guid>
{
    public string AttributeKey { get; private set; } = string.Empty;
    public int DefinitionVersion { get; private set; } = 1;
    public string DisplayName { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public string? HelpText { get; private set; }
    public string Category { get; private set; } = "General";
    public AttributeDataType DataType { get; private set; }
    public string? Unit { get; private set; }
    public string ApplicableIntentsJson { get; private set; } = "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]";
    public string ApplicablePropertyTypesJson { get; private set; } = "[\"ResidentialApartment\",\"IndependentHouse\",\"CommercialOfficeShop\"]";
    public string ApplicableZonesJson { get; private set; } = "[\"*\"]";
    public string AllowedOptionsJson { get; private set; } = "[]";
    public string? ConditionalRuleJson { get; private set; }
    public bool IsMandatory { get; private set; }
    public bool IsSearchable { get; private set; }
    public bool IsFacetable { get; private set; }
    public bool IsPublic { get; private set; } = true;
    public int DisplayOrder { get; private set; }
    public bool IsMatchEligible { get; private set; }
    public int MatchWeight { get; private set; }
    public decimal? MinNumericValue { get; private set; }
    public decimal? MaxNumericValue { get; private set; }
    public bool RequiresVerifiedEvidence { get; private set; }
    public DateTimeOffset EffectiveFromUtc { get; private set; }
    public DateTimeOffset? EffectiveToUtc { get; private set; }
    public AttributeLifecycleStatus Status { get; private set; } = AttributeLifecycleStatus.Draft;
    public Guid CreatedByUserId { get; private set; }
    public Guid? ReviewedByUserId { get; private set; }
    public DateTimeOffset? ReviewedAtUtc { get; private set; }
    public string? ReviewNotes { get; private set; }
    public string TranslationsJson { get; private set; } = "{}";

    private PropertyAttributeDefinition() { }

    public static PropertyAttributeDefinition CreateDraft(
        string attributeKey,
        int definitionVersion,
        string displayName,
        string? description,
        string? helpText,
        string category,
        AttributeDataType dataType,
        string? unit,
        string applicableIntentsJson,
        string applicablePropertyTypesJson,
        string applicableZonesJson,
        string allowedOptionsJson,
        string? conditionalRuleJson,
        bool isMandatory,
        bool isSearchable,
        bool isFacetable,
        bool isPublic,
        int displayOrder,
        bool isMatchEligible,
        int matchWeight,
        decimal? minNumericValue,
        decimal? maxNumericValue,
        bool requiresVerifiedEvidence,
        DateTimeOffset effectiveFromUtc,
        Guid createdByUserId)
    {
        if (string.IsNullOrWhiteSpace(attributeKey)) throw new ArgumentException("AttributeKey is required.");
        if (string.IsNullOrWhiteSpace(displayName)) throw new ArgumentException("DisplayName is required.");
        if (PropertyAttributePolicy.IsProhibitedKeyOrLabel(attributeKey, displayName))
            throw new InvalidOperationException("PROHIBITED_ATTRIBUTE_POLICY: Discriminatory or sensitive personal attributes are prohibited (SD-004).");
        if (matchWeight < 0 || matchWeight > 100)
            throw new ArgumentOutOfRangeException(nameof(matchWeight), "Match weight must be between 0 and 100.");

        return new PropertyAttributeDefinition
        {
            Id = Guid.NewGuid(),
            AttributeKey = attributeKey.Trim().ToLowerInvariant(),
            DefinitionVersion = Math.Max(1, definitionVersion),
            DisplayName = displayName.Trim(),
            Description = description?.Trim(),
            HelpText = helpText?.Trim(),
            Category = string.IsNullOrWhiteSpace(category) ? "General" : category.Trim(),
            DataType = dataType,
            Unit = unit?.Trim(),
            ApplicableIntentsJson = string.IsNullOrWhiteSpace(applicableIntentsJson) ? "[]" : applicableIntentsJson,
            ApplicablePropertyTypesJson = string.IsNullOrWhiteSpace(applicablePropertyTypesJson) ? "[]" : applicablePropertyTypesJson,
            ApplicableZonesJson = string.IsNullOrWhiteSpace(applicableZonesJson) ? "[\"*\"]" : applicableZonesJson,
            AllowedOptionsJson = string.IsNullOrWhiteSpace(allowedOptionsJson) ? "[]" : allowedOptionsJson,
            ConditionalRuleJson = conditionalRuleJson,
            IsMandatory = isMandatory,
            IsSearchable = isSearchable,
            IsFacetable = isFacetable,
            IsPublic = isPublic,
            DisplayOrder = displayOrder,
            IsMatchEligible = isMatchEligible,
            MatchWeight = matchWeight,
            MinNumericValue = minNumericValue,
            MaxNumericValue = maxNumericValue,
            RequiresVerifiedEvidence = requiresVerifiedEvidence,
            EffectiveFromUtc = effectiveFromUtc,
            Status = AttributeLifecycleStatus.Draft,
            CreatedByUserId = createdByUserId
        };
    }

    public void UpdateDraft(
        string displayName,
        string? description,
        string? helpText,
        string allowedOptionsJson,
        string? conditionalRuleJson,
        bool isMandatory,
        bool isSearchable,
        bool isFacetable,
        bool isPublic,
        int displayOrder,
        bool isMatchEligible,
        int matchWeight)
    {
        if (Status != AttributeLifecycleStatus.Draft)
            throw new InvalidOperationException("INVALID_ATTRIBUTE_STATE: Only Draft definitions can be edited.");
        if (PropertyAttributePolicy.IsProhibitedKeyOrLabel(AttributeKey, displayName))
            throw new InvalidOperationException("PROHIBITED_ATTRIBUTE_POLICY: Discriminatory or sensitive personal attributes are prohibited (SD-004).");

        DisplayName = displayName.Trim();
        Description = description?.Trim();
        HelpText = helpText?.Trim();
        AllowedOptionsJson = string.IsNullOrWhiteSpace(allowedOptionsJson) ? "[]" : allowedOptionsJson;
        ConditionalRuleJson = conditionalRuleJson;
        IsMandatory = isMandatory;
        IsSearchable = isSearchable;
        IsFacetable = isFacetable;
        IsPublic = isPublic;
        DisplayOrder = displayOrder;
        IsMatchEligible = isMatchEligible;
        MatchWeight = Math.Clamp(matchWeight, 0, 100);
        IncrementVersion();
    }

    public void SubmitForReview()
    {
        if (Status != AttributeLifecycleStatus.Draft)
            throw new InvalidOperationException("INVALID_ATTRIBUTE_STATE: Only Draft definitions can be submitted for review.");
        Status = AttributeLifecycleStatus.PendingReview;
        IncrementVersion();
    }

    public void Publish(Guid reviewerUserId, string? notes, DateTimeOffset nowUtc)
    {
        if (Status != AttributeLifecycleStatus.PendingReview)
            throw new InvalidOperationException("INVALID_ATTRIBUTE_STATE: Definition is not ready for publication.");
        if (reviewerUserId == CreatedByUserId && CreatedByUserId != Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED: Creator cannot self-approve attribute definition (SD-002).");

        ReviewedByUserId = reviewerUserId;
        ReviewedAtUtc = nowUtc;
        ReviewNotes = notes?.Trim();
        Status = AttributeLifecycleStatus.Published;
        EffectiveFromUtc = nowUtc;
        EffectiveToUtc = null;
        IncrementVersion();
    }

    public void ReturnToDraft(Guid reviewerUserId, string notes, DateTimeOffset nowUtc)
    {
        if (Status != AttributeLifecycleStatus.PendingReview)
            throw new InvalidOperationException("INVALID_ATTRIBUTE_STATE: Only pending review can be returned.");
        if (reviewerUserId == CreatedByUserId || reviewerUserId == Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED");
        if (string.IsNullOrWhiteSpace(notes)) throw new ArgumentException("Review reason is required.");
        ReviewedByUserId = reviewerUserId;
        ReviewedAtUtc = nowUtc;
        ReviewNotes = notes.Trim();
        Status = AttributeLifecycleStatus.Draft;
        IncrementVersion();
    }

    public void Retire(DateTimeOffset nowUtc)
    {
        if (Status != AttributeLifecycleStatus.Published)
            throw new InvalidOperationException("INVALID_ATTRIBUTE_STATE: Only published versions can be retired.");
        Status = AttributeLifecycleStatus.Retired;
        EffectiveToUtc = nowUtc;
        IncrementVersion();
    }

    public void RetireReviewed(Guid reviewerUserId, string reason, DateTimeOffset nowUtc)
    {
        if (reviewerUserId == Guid.Empty || reviewerUserId == CreatedByUserId)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED");
        if (string.IsNullOrWhiteSpace(reason) || reason.Trim().Length > 400)
            throw new ArgumentException("Retirement reason is required.");
        Retire(nowUtc);
        ReviewedByUserId = reviewerUserId;
        ReviewedAtUtc = nowUtc;
        ReviewNotes = reason.Trim();
    }

    public void SetTranslationsJson(string? translationsJson)
    {
        TranslationsJson = string.IsNullOrWhiteSpace(translationsJson) ? "{}" : translationsJson;
    }
}

/// <summary>
/// Versioned matching policy & weights configuration (SD-009).
/// </summary>
public sealed class MatchPolicyVersion : AggregateRoot<Guid>
{
    public string PolicyCode { get; private set; } = "DEFAULT_MATCH";
    public int PolicyVersion { get; private set; } = 1;
    public int MinCoveragePercent { get; private set; } = 60;
    public string WeightsJson { get; private set; } = "{}";
    public bool IsActive { get; private set; }
    public DateTimeOffset PublishedAtUtc { get; private set; }

    private MatchPolicyVersion() { }

    public static MatchPolicyVersion Create(string policyCode, int policyVersion, int minCoveragePercent, string weightsJson, bool isActive, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            PolicyCode = policyCode.Trim().ToUpperInvariant(),
            PolicyVersion = Math.Max(1, policyVersion),
            MinCoveragePercent = Math.Clamp(minCoveragePercent, 0, 100),
            WeightsJson = string.IsNullOrWhiteSpace(weightsJson) ? "{}" : weightsJson,
            IsActive = isActive,
            PublishedAtUtc = nowUtc
        };
}
