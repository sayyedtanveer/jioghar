using FluentAssertions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class Milestone2CatalogueTests
{
    [Fact]
    public void Listing_UpdateDraft_Should_Reset_OwnerApproval_And_Clamp_Step()
    {
        var listing = Listing.CreateDraft(
            Guid.NewGuid(),
            TransactionType.Sale,
            Money.FromRupees(12_000_000m),
            "Spacious 3BHK in Bandra West");

        listing.ApproveOwnerRevision();
        listing.OwnerApprovedCurrentRevision.Should().BeTrue();

        listing.UpdateDraft(12, "{\"step\":10}", "Updated 3BHK Headline", Money.FromRupees(12_500_000m));
        listing.DraftStep.Should().Be(10);
        listing.Headline.Should().Be("Updated 3BHK Headline");
        listing.AskingAmount.Paise.Should().Be(1_250_000_000L);
        listing.OwnerApprovedCurrentRevision.Should().BeFalse();
    }

    [Fact]
    public void Listing_Lifecycle_Should_Support_Pause_Reconfirm_And_Withdraw()
    {
        var now = DateTimeOffset.UtcNow;
        var listing = Listing.CreateDraft(
            Guid.NewGuid(),
            TransactionType.Rent,
            Money.FromRupees(85_000m),
            "Furnished 2BHK Powai");

        listing.ApproveOwnerRevision();
        listing.SubmitForVerification();
        listing.MarkVerificationAndRiskPassed(now);
        listing.Status.Should().Be(ListingStatus.Published);

        listing.Pause();
        listing.Status.Should().Be(ListingStatus.Paused);

        listing.ReconfirmAvailability(now.AddDays(1));
        listing.Status.Should().Be(ListingStatus.Published);

        listing.Withdraw();
        listing.Status.Should().Be(ListingStatus.Archived);
    }
}
