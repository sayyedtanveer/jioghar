using FluentAssertions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.TrustAndVerification.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class Phase2To8DomainInvariantTests
{
    [Fact]
    public void BrokerRiskCase_Should_Flag_Suspicious_And_Require_Independent_Appeal_Reviewer()
    {
        var risk = BrokerRiskCase.Evaluate(Guid.NewGuid(), Guid.NewGuid(), new BrokerRiskInput(
            AccountAgeDays: 2,
            SharedContactAccountCount: 2,
            PriorRejectedListingsCount: 1,
            RelistedWithin180DaysWithoutRecordedTransfer: true,
            IsRepresentativeRoute: true,
            RepresentativeActivePropertyCount: 3,
            OwnerIndependentlyConfirmed: false));

        risk.RiskScore.Should().Be(100);
        risk.CanPublish.Should().BeFalse();

        var reviewer1 = Guid.NewGuid();
        risk.Resolve(reviewer1, RiskCaseDecision.SuspendedSuspectedBroker, "Reused contact across 3 properties");
        risk.SubmitAppeal("Legitimate family co-ownership");

        var sameReviewerAppeal = () => risk.DecideAppeal(reviewer1, RiskCaseDecision.ClearedVerifiedFamily, "Self-clear");
        sameReviewerAppeal.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("INDEPENDENT_APPEAL_REVIEWER_REQUIRED");

        var reviewer2 = Guid.NewGuid();
        risk.DecideAppeal(reviewer2, RiskCaseDecision.ClearedVerifiedFamily, "Verified family relationship");
        risk.CanPublish.Should().BeTrue();
    }

    [Fact]
    public void Listing_Should_Block_Publication_Without_Owner_Approval()
    {
        var listing = Listing.CreateDraft(Guid.NewGuid(), TransactionType.Sale, Money.FromRupees(15000000m), "2 BHK Bandra West");
        listing.SubmitForVerification();

        var publishWithoutOwner = () => listing.MarkVerificationAndRiskPassed(DateTimeOffset.UtcNow);
        publishWithoutOwner.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("OWNER_APPROVAL_REQUIRED");

        listing.ApproveOwnerRevision();
        listing.MarkVerificationAndRiskPassed(DateTimeOffset.UtcNow);
        listing.Status.Should().Be(ListingStatus.Published);
    }

    [Fact]
    public void DocumentVersion_Should_Require_Clean_Scan_And_Forbid_Self_Approval()
    {
        var uploader = Guid.NewGuid();
        var doc = DocumentVersion.CreateUpload("DOC-005", 1, uploader, "private/doc-005-v1.pdf");

        var reviewBeforeScan = () => doc.Review(Guid.NewGuid(), true, null);
        reviewBeforeScan.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("DOCUMENT_SCAN_PENDING");

        doc.RecordScanResult(isClean: true);

        var selfApprove = () => doc.Review(uploader, true, null);
        selfApprove.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("SELF_APPROVAL_FORBIDDEN");

        doc.Review(Guid.NewGuid(), true, null);
        doc.Status.Should().Be(DocumentVersionStatus.Accepted);
    }

    [Fact]
    public void Deal_Should_Block_Closure_Without_Handover_And_Society_Transfer()
    {
        var now = DateTimeOffset.UtcNow;
        var offer = Offer.Create(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Money.FromRupees(12000000m), now.AddDays(3), true);
        offer.Accept(now);

        var deal = Deal.CreateFromAcceptedOffer(offer, Guid.NewGuid(), "JG-S-2027-000001");
        var closeBlocked = () => deal.AdvanceStage(DealStage.Closed, requiredGatePassed: true);
        closeBlocked.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("GATE_BLOCKED");

        deal.MarkHandoverAndSocietyReady(handoverSigned: true, societyReadyOrAcknowledged: true);
        deal.AdvanceStage(DealStage.Closed, requiredGatePassed: true);
        deal.Stage.Should().Be(DealStage.Closed);
    }

    [Fact]
    public void ServiceInvoice_Should_Block_Issue_Before_Milestone_Evidence_Reviewed()
    {
        var act = () => JioGhar.Modules.ServiceBilling.Domain.ServiceInvoice.IssueAfterMilestone(
            "INV-2027-0001",
            Guid.NewGuid(),
            Guid.NewGuid(),
            Money.FromRupees(50000m),
            Money.FromRupees(9000m),
            feeMilestoneEvidenceReviewed: false,
            DateTimeOffset.UtcNow);

        act.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("FEE_MILESTONE_NOT_EVIDENCED");
    }
}
