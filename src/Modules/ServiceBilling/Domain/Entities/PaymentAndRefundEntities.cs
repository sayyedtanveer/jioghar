using JioGhar.SharedKernel;

namespace JioGhar.Modules.ServiceBilling.Domain;

public enum PaymentOrderStatus { Created = 1, Pending = 2, Captured = 3, Failed = 4 }
public enum RefundStatus { Requested = 1, Approved = 2, Succeeded = 3, Failed = 4 }

public sealed class PaymentOrder : AggregateRoot<Guid>
{
    public Guid InvoiceId { get; private set; }
    public string ProviderName { get; private set; } = "Razorpay";
    public string ProviderOrderId { get; private set; } = string.Empty;
    public Money Amount { get; private set; } = null!;
    public PaymentOrderStatus Status { get; private set; } = PaymentOrderStatus.Created;

    private PaymentOrder() { }

    public static PaymentOrder Create(Guid invoiceId, string providerOrderId, Money amount) =>
        new()
        {
            Id = Guid.NewGuid(),
            InvoiceId = invoiceId,
            ProviderOrderId = providerOrderId.Trim(),
            Amount = amount,
            Status = PaymentOrderStatus.Created
        };

    public void MarkCaptured()
    {
        if (Status == PaymentOrderStatus.Captured) return;
        Status = PaymentOrderStatus.Captured;
        IncrementVersion();
    }
}

/// <summary>
/// Deduplicates gateway webhooks by ProviderEventId (BFR-042 / TAT-007).
/// </summary>
public sealed class WebhookEventReceipt : Entity<Guid>
{
    public string ProviderEventId { get; private set; } = string.Empty;
    public string EventType { get; private set; } = string.Empty;
    public DateTimeOffset ReceivedAtUtc { get; private set; }

    private WebhookEventReceipt() { }

    public static WebhookEventReceipt Record(string providerEventId, string eventType, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ProviderEventId = providerEventId.Trim(),
            EventType = eventType.Trim(),
            ReceivedAtUtc = nowUtc
        };
}

public sealed class RefundRecord : AggregateRoot<Guid>
{
    public Guid InvoiceId { get; private set; }
    public Money RefundAmount { get; private set; } = null!;
    public string Reason { get; private set; } = string.Empty;
    public RefundStatus Status { get; private set; } = RefundStatus.Requested;
    public Guid? ApprovedByUserId { get; private set; }

    private RefundRecord() { }

    public static RefundRecord Request(Guid invoiceId, Money amount, string reason, Money maxRefundable)
    {
        if (amount.Paise > maxRefundable.Paise)
            throw new BusinessRuleValidationException(new RefundExceedsCapturedRule());

        return new RefundRecord
        {
            Id = Guid.NewGuid(),
            InvoiceId = invoiceId,
            RefundAmount = amount,
            Reason = reason.Trim(),
            Status = RefundStatus.Requested
        };
    }

    public void Approve(Guid approverUserId)
    {
        ApprovedByUserId = approverUserId;
        Status = RefundStatus.Approved;
        IncrementVersion();
    }
}

public sealed class CreditNote : AggregateRoot<Guid>
{
    public string CreditNoteNumber { get; private set; } = string.Empty;
    public Guid InvoiceId { get; private set; }
    public Money CreditAmount { get; private set; } = null!;
    public string Reason { get; private set; } = string.Empty;

    private CreditNote() { }

    public static CreditNote Issue(string number, Guid invoiceId, Money amount, string reason) =>
        new()
        {
            Id = Guid.NewGuid(),
            CreditNoteNumber = number,
            InvoiceId = invoiceId,
            CreditAmount = amount,
            Reason = reason.Trim()
        };
}

public sealed class RefundExceedsCapturedRule : IBusinessRule
{
    public string Code => "REFUND_EXCEEDS_ELIGIBLE_BALANCE";
    public string Message => "Refund amount cannot exceed eligible captured invoice amount (BFR-043).";
    public bool IsBroken() => true;
}
