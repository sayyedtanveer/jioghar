using JioGhar.SharedKernel;

namespace JioGhar.Modules.ServiceBilling.Domain;

/// <summary>
/// Effective-dated service plan (BFR-014). Default payer is Owner; discovery/visits free.
/// </summary>
public sealed class ServicePlan : AggregateRoot<Guid>
{
    public string Code { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public string TransactionType { get; private set; } = "Sale";
    public string PayerRole { get; private set; } = "Owner";
    public Money BaseFee { get; private set; } = null!;
    public decimal TaxRatePercent { get; private set; }
    public string FeeTriggerMilestone { get; private set; } = string.Empty;
    public bool IsApprovedForProduction { get; private set; }
    public bool IsFreeTier { get; private set; }
    public int VisitAllowance { get; private set; }
    public string EntitlementsJson { get; private set; } = "[]";
    public string AdditionalChargesJson { get; private set; } = "[]";
    public string? CancellationPolicy { get; private set; }
    public string? RefundPolicy { get; private set; }
    public DateTimeOffset? EffectiveFromUtc { get; private set; }
    public DateTimeOffset? EffectiveToUtc { get; private set; }
    public bool IsRetired { get; private set; }

    private ServicePlan() { }

    public static ServicePlan Create(
        string code, string name, string transactionType, string payerRole,
        Money baseFee, decimal taxRatePercent, string feeTriggerMilestone, bool isApprovedForProduction = false,
        bool isFreeTier = false, int visitAllowance = 0, string entitlementsJson = "[]", string additionalChargesJson = "[]",
        string? cancellationPolicy = null, string? refundPolicy = null, DateTimeOffset? effectiveFromUtc = null, DateTimeOffset? effectiveToUtc = null)
    {
        return new ServicePlan
        {
            Id = Guid.NewGuid(),
            Code = code.Trim().ToUpperInvariant(),
            Name = name.Trim(),
            TransactionType = transactionType,
            PayerRole = payerRole,
            BaseFee = baseFee,
            TaxRatePercent = taxRatePercent,
            FeeTriggerMilestone = feeTriggerMilestone,
            IsApprovedForProduction = isApprovedForProduction,
            IsFreeTier = isFreeTier || baseFee.Paise == 0,
            VisitAllowance = Math.Max(0, visitAllowance),
            EntitlementsJson = string.IsNullOrWhiteSpace(entitlementsJson) ? "[]" : entitlementsJson,
            AdditionalChargesJson = string.IsNullOrWhiteSpace(additionalChargesJson) ? "[]" : additionalChargesJson,
            CancellationPolicy = cancellationPolicy?.Trim(),
            RefundPolicy = refundPolicy?.Trim(),
            EffectiveFromUtc = effectiveFromUtc,
            EffectiveToUtc = effectiveToUtc
        };
    }

    public void UpdateCommercialTerms(
        string name, string payerRole, Money baseFee, decimal taxRatePercent, string feeTriggerMilestone,
        bool isFreeTier, int visitAllowance, string entitlementsJson, string additionalChargesJson,
        string? cancellationPolicy, string? refundPolicy, DateTimeOffset? effectiveFromUtc, DateTimeOffset? effectiveToUtc)
    {
        Name = name.Trim();
        PayerRole = payerRole.Trim();
        BaseFee = baseFee;
        TaxRatePercent = taxRatePercent;
        FeeTriggerMilestone = feeTriggerMilestone.Trim();
        IsFreeTier = isFreeTier || baseFee.Paise == 0;
        VisitAllowance = Math.Max(0, visitAllowance);
        EntitlementsJson = string.IsNullOrWhiteSpace(entitlementsJson) ? "[]" : entitlementsJson;
        AdditionalChargesJson = string.IsNullOrWhiteSpace(additionalChargesJson) ? "[]" : additionalChargesJson;
        CancellationPolicy = cancellationPolicy?.Trim();
        RefundPolicy = refundPolicy?.Trim();
        EffectiveFromUtc = effectiveFromUtc;
        EffectiveToUtc = effectiveToUtc;
        IncrementVersion();
    }

    public void ApproveForProduction()
    {
        IsApprovedForProduction = true;
        IncrementVersion();
    }

    public void Retire()
    {
        IsRetired = true;
        IsApprovedForProduction = false;
        IncrementVersion();
    }
}

/// <summary>
/// Configurable commercial promotion / discount rule with quota & independent approval (Priority 3).
/// </summary>
public sealed class CommercialPromoRule : AggregateRoot<Guid>
{
    public string PromoCode { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public decimal DiscountPercent { get; private set; }
    public long MaxDiscountPaise { get; private set; }
    public int UsageQuota { get; private set; }
    public int UsedCount { get; private set; }
    public DateTimeOffset EffectiveFromUtc { get; private set; }
    public DateTimeOffset EffectiveToUtc { get; private set; }
    public bool IsActive { get; private set; }
    public Guid CreatedByUserId { get; private set; }
    public Guid? ApprovedByUserId { get; private set; }

    private CommercialPromoRule() { }

    public static CommercialPromoRule Create(
        string promoCode, string description, decimal discountPercent, long maxDiscountPaise,
        int usageQuota, DateTimeOffset effectiveFromUtc, DateTimeOffset effectiveToUtc, Guid createdByUserId)
    {
        if (discountPercent <= 0 || discountPercent > 100) throw new ArgumentOutOfRangeException(nameof(discountPercent));
        return new CommercialPromoRule
        {
            Id = Guid.NewGuid(),
            PromoCode = promoCode.Trim().ToUpperInvariant(),
            Description = description.Trim(),
            DiscountPercent = discountPercent,
            MaxDiscountPaise = Math.Max(0, maxDiscountPaise),
            UsageQuota = Math.Max(1, usageQuota),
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
        IsActive = true;
        IncrementVersion();
    }

    public bool TryRedeem(DateTimeOffset nowUtc)
    {
        if (!IsActive || nowUtc < EffectiveFromUtc || nowUtc > EffectiveToUtc) return false;
        if (UsedCount >= UsageQuota) return false;
        UsedCount++;
        IncrementVersion();
        return true;
    }
}

public enum QuoteStatus { Pending = 1, Accepted = 2, Expired = 3, Superseded = 4 }

public sealed class ServiceQuote : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid PlanId { get; private set; }
    public Guid OwnerUserId { get; private set; }
    public Money BaseFeeSnapshot { get; private set; } = null!;
    public Money TaxSnapshot { get; private set; } = null!;
    public string PayerDisclosure { get; private set; } = "Owner pays the quoted JioGhar service fee; buyer/tenant discovery and ordinary visits are free.";
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public QuoteStatus Status { get; private set; } = QuoteStatus.Pending;
    public DateTimeOffset? AcceptedAtUtc { get; private set; }

    private ServiceQuote() { }

    public static ServiceQuote CreateSnapshot(Guid listingId, ServicePlan plan, Guid ownerUserId, DateTimeOffset nowUtc)
    {
        var taxPaise = (long)decimal.Round(plan.BaseFee.Paise * (plan.TaxRatePercent / 100m), 0, MidpointRounding.AwayFromZero);
        return new ServiceQuote
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            PlanId = plan.Id,
            OwnerUserId = ownerUserId,
            BaseFeeSnapshot = plan.BaseFee,
            TaxSnapshot = Money.FromPaise(taxPaise, plan.BaseFee.Currency),
            ExpiresAtUtc = nowUtc.AddDays(14),
            Status = QuoteStatus.Pending
        };
    }

    public void Accept(Guid actorUserId, DateTimeOffset nowUtc)
    {
        if (actorUserId != OwnerUserId)
            throw new BusinessRuleValidationException(new QuoteOwnerOnlyRule());
        if (nowUtc > ExpiresAtUtc)
        {
            Status = QuoteStatus.Expired;
            throw new BusinessRuleValidationException(new QuoteExpiredRule());
        }

        Status = QuoteStatus.Accepted;
        AcceptedAtUtc = nowUtc;
        IncrementVersion();
    }
}

public sealed class MandateAcceptance : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid QuoteId { get; private set; }
    public Guid AcceptedByUserId { get; private set; }
    public bool IsExclusive { get; private set; }
    public DateOnly ValidUntil { get; private set; }
    public DateTimeOffset AcceptedAtUtc { get; private set; }

    private MandateAcceptance() { }

    public static MandateAcceptance Accept(Guid listingId, Guid quoteId, Guid acceptedByUserId, bool isExclusive, DateOnly validUntil, DateTimeOffset nowUtc)
    {
        return new MandateAcceptance
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            QuoteId = quoteId,
            AcceptedByUserId = acceptedByUserId,
            IsExclusive = isExclusive,
            ValidUntil = validUntil,
            AcceptedAtUtc = nowUtc
        };
    }
}

public sealed class QuoteOwnerOnlyRule : IBusinessRule
{
    public string Code => "QUOTE_OWNER_ONLY";
    public string Message => "Only the named property owner can accept this service quote.";
    public bool IsBroken() => true;
}

public sealed class QuoteExpiredRule : IBusinessRule
{
    public string Code => "QUOTE_EXPIRED";
    public string Message => "Service quote has expired and requires a fresh version (BFR-014).";
    public bool IsBroken() => true;
}
