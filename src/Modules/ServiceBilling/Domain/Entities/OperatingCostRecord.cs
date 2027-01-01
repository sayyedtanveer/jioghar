using JioGhar.SharedKernel;

namespace JioGhar.Modules.ServiceBilling.Domain;

public enum OperatingCostStatus { Recorded = 1, Approved = 2, Corrected = 3, Withdrawn = 4 }

/// <summary>
/// Operational case/campaign/fixed cost tracking in integer INR paise (BL-018, BL-020).
/// </summary>
public sealed class OperatingCostRecord : AggregateRoot<Guid>
{
    public Guid? CaseId { get; private set; }
    public string? CampaignCode { get; private set; }
    public string Category { get; private set; } = string.Empty; // StaffTime, Travel, PhotoCapture, ExternalProfessional, Marketing, FixedOverhead
    public bool IsVariableCost { get; private set; } = true;
    public long AmountPaise { get; private set; }
    public string Currency { get; private set; } = "INR";
    public string AllocationBasis { get; private set; } = "DirectCase";
    public string Description { get; private set; } = string.Empty;
    public DateOnly IncurredDate { get; private set; }
    public OperatingCostStatus Status { get; private set; } = OperatingCostStatus.Recorded;
    public Guid RecordedByUserId { get; private set; }
    public Guid? ApprovedByUserId { get; private set; }
    public string? CorrectionReason { get; private set; }

    private OperatingCostRecord() { }

    public static OperatingCostRecord Record(
        Guid? caseId,
        string? campaignCode,
        string category,
        bool isVariableCost,
        long amountPaise,
        string allocationBasis,
        string description,
        DateOnly incurredDate,
        Guid recordedByUserId)
    {
        if (amountPaise <= 0) throw new ArgumentOutOfRangeException(nameof(amountPaise), "Amount must be positive paise.");
        return new OperatingCostRecord
        {
            Id = Guid.NewGuid(),
            CaseId = caseId,
            CampaignCode = campaignCode?.Trim().ToUpperInvariant(),
            Category = category.Trim(),
            IsVariableCost = isVariableCost,
            AmountPaise = amountPaise,
            AllocationBasis = string.IsNullOrWhiteSpace(allocationBasis) ? "DirectCase" : allocationBasis.Trim(),
            Description = description.Trim(),
            IncurredDate = incurredDate,
            RecordedByUserId = recordedByUserId
        };
    }

    public void Approve(Guid approverUserId)
    {
        if (approverUserId == RecordedByUserId && RecordedByUserId != Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED");
        ApprovedByUserId = approverUserId;
        Status = OperatingCostStatus.Approved;
        IncrementVersion();
    }

    public void Correct(long newAmountPaise, string reason)
    {
        if (newAmountPaise <= 0) throw new ArgumentOutOfRangeException(nameof(newAmountPaise));
        if (string.IsNullOrWhiteSpace(reason)) throw new ArgumentException("Correction reason required.");
        AmountPaise = newAmountPaise;
        CorrectionReason = reason.Trim();
        ApprovedByUserId = null;
        Status = OperatingCostStatus.Corrected;
        IncrementVersion();
    }

    public void Withdraw(Guid actorUserId, string reason)
    {
        if (Status == OperatingCostStatus.Approved)
            throw new InvalidOperationException("APPROVED_COST_CANNOT_BE_WITHDRAWN");
        if (string.IsNullOrWhiteSpace(reason)) throw new ArgumentException("Withdrawal reason required.");
        CorrectionReason = reason.Trim();
        Status = OperatingCostStatus.Withdrawn;
        IncrementVersion();
    }
}
