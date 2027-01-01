using JioGhar.SharedKernel;

namespace JioGhar.Modules.ServiceBilling.Domain;

public enum InvoiceStatus { Draft = 1, Issued = 2, PartPaid = 3, Paid = 4, Credited = 5, Cancelled = 6 }

/// <summary>
/// Company service-fee invoice (strictly isolated from property consideration/deposits per BFR-041).
/// </summary>
public sealed class ServiceInvoice : AggregateRoot<Guid>
{
    public string InvoiceNumber { get; private set; } = string.Empty;
    public Guid DealId { get; private set; }
    public Guid PayerUserId { get; private set; }
    public Money BaseFee { get; private set; } = null!;
    public Money TaxAmount { get; private set; } = null!;
    public Money TotalAmount { get; private set; } = null!;
    public InvoiceStatus Status { get; private set; } = InvoiceStatus.Issued;
    public DateTimeOffset IssuedAtUtc { get; private set; }

    private ServiceInvoice() { }

    public static ServiceInvoice IssueAfterMilestone(
        string invoiceNumber,
        Guid dealId,
        Guid payerUserId,
        Money baseFee,
        Money taxAmount,
        bool feeMilestoneEvidenceReviewed,
        DateTimeOffset nowUtc)
    {
        if (!feeMilestoneEvidenceReviewed)
            throw new BusinessRuleValidationException(new FeeMilestoneEvidenceRequiredRule());

        return new ServiceInvoice
        {
            Id = Guid.NewGuid(),
            InvoiceNumber = invoiceNumber,
            DealId = dealId,
            PayerUserId = payerUserId,
            BaseFee = baseFee,
            TaxAmount = taxAmount,
            TotalAmount = baseFee.Add(taxAmount),
            Status = InvoiceStatus.Issued,
            IssuedAtUtc = nowUtc
        };
    }

    public void MarkPaidByVerifiedGatewayWebhook()
    {
        Status = InvoiceStatus.Paid;
        IncrementVersion();
    }
}

public sealed class FeeMilestoneEvidenceRequiredRule : IBusinessRule
{
    public string Code => "FEE_MILESTONE_NOT_EVIDENCED";
    public string Message => "Company service-fee invoice cannot be issued before required registration/execution evidence is reviewed (BFR-041).";
    public bool IsBroken() => true;
}
