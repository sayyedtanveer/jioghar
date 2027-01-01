using JioGhar.SharedKernel;

namespace JioGhar.Modules.Support.Domain;

public enum TicketCategory { General = 1, DocumentDispute = 2, PaymentDispute = 3, PostPossessionGrievance = 4, PrivacyRights = 5 }
public enum TicketStatus { Open = 1, Assigned = 2, Resolved = 3, Closed = 4 }

public sealed class SupportTicket : AggregateRoot<Guid>
{
    public Guid RaisedByUserId { get; private set; }
    public Guid? LinkedDealId { get; private set; }
    public TicketCategory Category { get; private set; }
    public string Subject { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public TicketStatus Status { get; private set; } = TicketStatus.Open;
    public DateTimeOffset SlaDueAtUtc { get; private set; }
    public Guid? AssignedStaffUserId { get; private set; }
    public string? ResolutionNotes { get; private set; }

    private SupportTicket() { }

    public static SupportTicket Create(Guid raisedByUserId, Guid? linkedDealId, TicketCategory category, string subject, string description, DateTimeOffset nowUtc)
    {
        if (string.IsNullOrWhiteSpace(subject)) throw new ArgumentException("Subject is required.");
        return new SupportTicket
        {
            Id = Guid.NewGuid(),
            RaisedByUserId = raisedByUserId,
            LinkedDealId = linkedDealId,
            Category = category,
            Subject = subject.Trim(),
            Description = description.Trim(),
            Status = TicketStatus.Open,
            SlaDueAtUtc = nowUtc.AddHours(4)
        };
    }

    public void Assign(Guid staffUserId)
    {
        AssignedStaffUserId = staffUserId;
        if (Status == TicketStatus.Open) Status = TicketStatus.Assigned;
        IncrementVersion();
    }

    public void Resolve(string resolutionNotes)
    {
        if (string.IsNullOrWhiteSpace(resolutionNotes))
            throw new ArgumentException("Resolution notes are required.", nameof(resolutionNotes));
        ResolutionNotes = resolutionNotes.Trim();
        Status = TicketStatus.Resolved;
        IncrementVersion();
    }
}
