using JioGhar.SharedKernel;

namespace JioGhar.Modules.Visits.Domain;

public enum VisitStatus { Requested = 1, AwaitingOwner = 2, Confirmed = 3, Completed = 4, Cancelled = 5, NoShow = 6 }

public sealed class Visit : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid PropertyId { get; private set; }
    public Guid BuyerUserId { get; private set; }
    public Guid? AssignedFieldExecUserId { get; private set; }
    public DateTimeOffset SlotStartUtc { get; private set; }
    public DateTimeOffset SlotEndUtc { get; private set; }
    public VisitStatus Status { get; private set; } = VisitStatus.Requested;
    public bool KeyIssued { get; private set; }
    public bool KeyReturned { get; private set; }
    public string? OutcomeNotes { get; private set; }

    private Visit() { }

    public static Visit Request(Guid listingId, Guid propertyId, Guid buyerUserId, DateTimeOffset slotStartUtc, DateTimeOffset slotEndUtc)
    {
        if (slotEndUtc <= slotStartUtc)
            throw new ArgumentException("Visit slot end must be after start.");

        return new Visit
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            PropertyId = propertyId,
            BuyerUserId = buyerUserId,
            SlotStartUtc = slotStartUtc,
            SlotEndUtc = slotEndUtc,
            Status = VisitStatus.AwaitingOwner
        };
    }

    public void Confirm(Guid fieldExecUserId)
    {
        AssignedFieldExecUserId = fieldExecUserId;
        Status = VisitStatus.Confirmed;
        IncrementVersion();
    }

    public void Reschedule(DateTimeOffset newStartUtc, DateTimeOffset newEndUtc)
    {
        if (newEndUtc <= newStartUtc)
            throw new ArgumentException("Visit slot end must be after start.");
        if (Status is VisitStatus.Completed or VisitStatus.Cancelled)
            throw new InvalidOperationException($"Cannot reschedule visit in status {Status}.");

        SlotStartUtc = newStartUtc;
        SlotEndUtc = newEndUtc;
        Status = VisitStatus.AwaitingOwner;
        IncrementVersion();
    }

    public void Cancel(string? reason)
    {
        if (Status == VisitStatus.Completed)
            throw new InvalidOperationException("Cannot cancel a completed visit.");

        Status = VisitStatus.Cancelled;
        OutcomeNotes = reason?.Trim();
        IncrementVersion();
    }

    public void RecordOutcome(Guid actorUserId, VisitStatus outcome, string? notes, bool keyIssued, bool keyReturned)
    {
        if (AssignedFieldExecUserId != actorUserId)
            throw new BusinessRuleValidationException(new AssignedFieldExecOnlyRule());
        if (outcome is not (VisitStatus.Completed or VisitStatus.NoShow or VisitStatus.Cancelled))
            throw new ArgumentException("Invalid visit outcome.", nameof(outcome));

        Status = outcome;
        OutcomeNotes = notes?.Trim();
        KeyIssued = keyIssued;
        KeyReturned = keyReturned;
        IncrementVersion();
    }
}

public sealed class AssignedFieldExecOnlyRule : IBusinessRule
{
    public string Code => "FIELD_EXEC_ONLY";
    public string Message => "Only the assigned field executive can record visit attendance and outcome (BFR-026).";
    public bool IsBroken() => true;
}
