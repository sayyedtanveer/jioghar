using FluentAssertions;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class SecurityRemediationTests
{
    [Fact]
    public void Deal_IsParticipant_Should_Allow_Buyer_And_Owner_And_Deny_ThirdParty()
    {
        var buyerId = Guid.NewGuid();
        var ownerId = Guid.NewGuid();
        var strangerId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;

        var offer = Offer.Create(Guid.NewGuid(), Guid.NewGuid(), buyerId, Money.FromPaise(10_000_000), now.AddDays(2), acknowledged: true);
        offer.Accept(now);
        var deal = Deal.CreateFromAcceptedOffer(offer, ownerId, "JG-DEAL-SEC-01");

        deal.IsParticipant(buyerId).Should().BeTrue();
        deal.IsParticipant(ownerId).Should().BeTrue();
        deal.IsParticipant(strangerId).Should().BeFalse();
    }

    [Fact]
    public void Deal_AdvanceStage_Should_Reject_When_Mandatory_Gate_Not_Passed()
    {
        var now = DateTimeOffset.UtcNow;
        var offer = Offer.Create(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Money.FromPaise(10_000_000), now.AddDays(2), acknowledged: true);
        offer.Accept(now);
        var deal = Deal.CreateFromAcceptedOffer(offer, Guid.NewGuid(), "JG-DEAL-SEC-02");

        var act = () => deal.AdvanceStage(DealStage.AgreementReady, requiredGatePassed: false);
        act.Should().Throw<BusinessRuleValidationException>();
    }

    [Fact]
    public void DocumentAccessGrant_Should_Expire_And_Revoke()
    {
        var now = DateTimeOffset.UtcNow;
        var grant = DocumentAccessGrant.Grant(Guid.NewGuid(), Guid.NewGuid(), "LegalReview", now, TimeSpan.FromMinutes(30));

        grant.IsActive(now.AddMinutes(10)).Should().BeTrue();
        grant.IsActive(now.AddMinutes(31)).Should().BeFalse();

        grant.Revoke(now.AddMinutes(5));
        grant.IsActive(now.AddMinutes(6)).Should().BeFalse();
    }

    [Fact]
    public void DocumentVersion_Review_Should_Prevent_SelfApproval_And_Unscanned_Review()
    {
        var uploaderId = Guid.NewGuid();
        var version = DocumentVersion.CreateUpload("DOC-001", 1, uploaderId, "quarantine/doc-001.pdf");

        var unscannedAct = () => version.Review(Guid.NewGuid(), accepted: true, reason: null);
        unscannedAct.Should().Throw<BusinessRuleValidationException>();

        version.RecordScanResult(isClean: true);

        var selfApproveAct = () => version.Review(uploaderId, accepted: true, reason: null);
        selfApproveAct.Should().Throw<BusinessRuleValidationException>();
    }

    [Fact]
    public void RefundRecord_Should_Reject_Amount_Exceeding_Remaining_Refundable_Balance()
    {
        var act = () => RefundRecord.Request(
            Guid.NewGuid(),
            Money.FromPaise(6000),
            "Over-refund attempt",
            Money.FromPaise(5000));

        act.Should().Throw<BusinessRuleValidationException>();
    }
}
