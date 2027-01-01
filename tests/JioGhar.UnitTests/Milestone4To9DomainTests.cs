using FluentAssertions;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class Milestone4To9DomainTests
{
    [Fact]
    public void LegalReviewCase_Should_Allow_Only_Assigned_Advocate()
    {
        var advocateId = Guid.NewGuid();
        var legal = LegalReviewCase.Assign(Guid.NewGuid(), advocateId);

        var wrongReviewer = () => legal.RecordDecision(Guid.NewGuid(), LegalConclusion.Cleared, "Admin override", DateTimeOffset.UtcNow);
        wrongReviewer.Should().Throw<BusinessRuleValidationException>().Which.Code.Should().Be("ASSIGNED_ADVOCATE_ONLY");

        legal.RecordDecision(advocateId, LegalConclusion.Cleared, "Chain & society NOC verified", DateTimeOffset.UtcNow);
        legal.Conclusion.Should().Be(LegalConclusion.Cleared);
    }

    [Fact]
    public void RefundRecord_Should_Reject_Amount_Exceeding_Captured_Balance()
    {
        var act = () => RefundRecord.Request(Guid.NewGuid(), Money.FromRupees(60000m), "Over-refund", Money.FromRupees(50000m));
        act.Should().Throw<BusinessRuleValidationException>().Which.Code.Should().Be("REFUND_EXCEEDS_ELIGIBLE_BALANCE");
    }

    [Fact]
    public void ExternalFundsRecord_Should_Separate_Proof_From_Counterparty_Acknowledgement()
    {
        var rec = ExternalFundsRecord.SubmitProof(Guid.NewGuid(), "Token", Money.FromRupees(500000m), "UTR****9812");
        rec.Status.Should().Be(ExternalFundsStatus.EvidenceUploaded);

        rec.AcknowledgeByRecipient();
        rec.Status.Should().Be(ExternalFundsStatus.CounterpartyAcknowledged);
    }
}
