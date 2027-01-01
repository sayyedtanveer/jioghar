using JioGhar.SharedKernel;

namespace JioGhar.Modules.Configuration.Domain;

public enum CampaignStatus { Draft = 1, Active = 2, Paused = 3, Expired = 4, Retired = 5 }

/// <summary>
/// Society Connect outreach & QR acquisition campaign (BL-011, BL-012, BL-015).
/// </summary>
public sealed class OutreachCampaign : AggregateRoot<Guid>
{
    public string CampaignCode { get; private set; } = string.Empty;
    public string SocietyName { get; private set; } = string.Empty;
    public string ServiceZoneCode { get; private set; } = string.Empty;
    public string PermissionEvidenceRef { get; private set; } = string.Empty;
    public string Channel { get; private set; } = "QR"; // QR, Organic, Paid, Referral, HR, Field, Direct
    public string LandingRoute { get; private set; } = "/list-property";
    public int PromotionQuota { get; private set; }
    public int ClaimsCount { get; private set; }
    public long BudgetPaise { get; private set; }
    public DateTimeOffset EffectiveFromUtc { get; private set; }
    public DateTimeOffset EffectiveToUtc { get; private set; }
    public CampaignStatus Status { get; private set; } = CampaignStatus.Draft;
    public Guid CreatedByUserId { get; private set; }
    public Guid? ApprovedByUserId { get; private set; }

    private OutreachCampaign() { }

    public static OutreachCampaign Create(
        string campaignCode,
        string societyName,
        string serviceZoneCode,
        string permissionEvidenceRef,
        string channel,
        string landingRoute,
        int promotionQuota,
        long budgetPaise,
        DateTimeOffset effectiveFromUtc,
        DateTimeOffset effectiveToUtc,
        Guid createdByUserId)
    {
        if (string.IsNullOrWhiteSpace(permissionEvidenceRef))
            throw new InvalidOperationException("SOCIETY_PERMISSION_REQUIRED");
        return new OutreachCampaign
        {
            Id = Guid.NewGuid(),
            CampaignCode = campaignCode.Trim().ToUpperInvariant(),
            SocietyName = societyName.Trim(),
            ServiceZoneCode = serviceZoneCode.Trim().ToUpperInvariant(),
            PermissionEvidenceRef = permissionEvidenceRef.Trim(),
            Channel = string.IsNullOrWhiteSpace(channel) ? "QR" : channel.Trim(),
            LandingRoute = string.IsNullOrWhiteSpace(landingRoute) ? "/list-property" : landingRoute.Trim(),
            PromotionQuota = Math.Max(0, promotionQuota),
            BudgetPaise = Math.Max(0, budgetPaise),
            EffectiveFromUtc = effectiveFromUtc,
            EffectiveToUtc = effectiveToUtc,
            CreatedByUserId = createdByUserId
        };
    }

    public void Activate(Guid approverUserId)
    {
        if (approverUserId == CreatedByUserId && CreatedByUserId != Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED");
        ApprovedByUserId = approverUserId;
        Status = CampaignStatus.Active;
        IncrementVersion();
    }

    public bool TryClaimPromotion(DateTimeOffset nowUtc)
    {
        if (Status != CampaignStatus.Active || nowUtc < EffectiveFromUtc || nowUtc > EffectiveToUtc) return false;
        if (PromotionQuota > 0 && ClaimsCount >= PromotionQuota) return false;
        ClaimsCount++;
        IncrementVersion();
        return true;
    }
}

/// <summary>
/// Deduplicated first-touch / last-non-direct campaign attribution event (BL-012).
/// </summary>
public sealed class CampaignAttributionEvent : Entity<Guid>
{
    public string CampaignCode { get; private set; } = string.Empty;
    public string TouchType { get; private set; } = "FirstTouch";
    public string Channel { get; private set; } = "QR";
    public string ActorKey { get; private set; } = string.Empty;
    public string DedupeKey { get; private set; } = string.Empty;
    public DateTimeOffset OccurredAtUtc { get; private set; }

    private CampaignAttributionEvent() { }

    public static CampaignAttributionEvent Record(string campaignCode, string touchType, string channel, string actorKey, string dedupeKey, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            CampaignCode = campaignCode.Trim().ToUpperInvariant(),
            TouchType = touchType,
            Channel = channel,
            ActorKey = actorKey,
            DedupeKey = dedupeKey,
            OccurredAtUtc = nowUtc
        };
}
