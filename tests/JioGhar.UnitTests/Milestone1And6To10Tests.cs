using FluentAssertions;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.Support.Domain;
using JioGhar.Modules.Visits.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class Milestone1And6To10Tests
{
    [Fact]
    public void UserAccount_UpdateProfile_Should_Normalize_Name_And_Language()
    {
        var user = UserAccount.Register("+919876543210", "Initial Name", adultDeclared: true);
        user.UpdateProfile("  Aarav Sharma  ", "HI");
        user.FullName.Should().Be("Aarav Sharma");
        user.PreferredLanguage.Should().Be("hi");
    }

    [Fact]
    public void Visit_Reschedule_And_Cancel_Should_Transition_State()
    {
        var now = DateTimeOffset.UtcNow;
        var visit = Visit.Request(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), now.AddDays(1), now.AddDays(1).AddHours(1));
        visit.Confirm(Guid.NewGuid());
        visit.Status.Should().Be(VisitStatus.Confirmed);

        visit.Reschedule(now.AddDays(2), now.AddDays(2).AddHours(1));
        visit.Status.Should().Be(VisitStatus.AwaitingOwner);

        visit.Cancel("Buyer requested cancellation");
        visit.Status.Should().Be(VisitStatus.Cancelled);
    }

    [Fact]
    public void Offer_Counter_And_Withdraw_Should_Track_Revisions()
    {
        var now = DateTimeOffset.UtcNow;
        var offer = Offer.Create(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Money.FromRupees(10_000_000m), now.AddDays(3), true);
        offer.Counter(Money.FromRupees(10_500_000m), now.AddDays(4));

        offer.RevisionNumber.Should().Be(2);
        offer.Status.Should().Be(OfferStatus.Countered);
        offer.ProposedAmount.Paise.Should().Be(1_050_000_000L);

        offer.Withdraw();
        offer.Status.Should().Be(OfferStatus.Withdrawn);
    }

    [Fact]
    public void SupportTicket_Assign_And_Resolve_Should_Update_Status()
    {
        var now = DateTimeOffset.UtcNow;
        var staffId = Guid.NewGuid();
        var ticket = SupportTicket.Create(Guid.NewGuid(), Guid.NewGuid(), TicketCategory.PostPossessionGrievance, "Meter name transfer", "Need guidance", now);

        ticket.Assign(staffId);
        ticket.AssignedStaffUserId.Should().Be(staffId);
        ticket.Status.Should().Be(TicketStatus.Assigned);

        ticket.Resolve("Shared MGL transfer checklist.");
        ticket.Status.Should().Be(TicketStatus.Resolved);
        ticket.ResolutionNotes.Should().Contain("MGL");
    }
}
