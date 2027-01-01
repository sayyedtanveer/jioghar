using FluentAssertions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.Modules.TrustAndVerification.Domain;
using JioGhar.Modules.Visits.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class ResaleTransactionTests
{
    [Fact]
    public void Complete_Resale_Transaction_Lifecycle_Should_Enforce_All_Gates_And_Close_Cleanly()
    {
        var now = DateTimeOffset.UtcNow;
        var ownerId = Guid.NewGuid();
        var buyerId = Guid.NewGuid();
        var reviewerId = Guid.NewGuid();
        var advocateId = Guid.NewGuid();
        var fieldExecId = Guid.NewGuid();

        // 1. Property & Listing Draft -> Owner Approval -> Submission
        var property = Property.Create(ownerId, "Sea Breeze CHS", "Bandra West", "400050", "A-702", PropertyCategory.ResidentialApartment, new PropertyArea(1150m, AreaBasis.Carpet, AreaUnit.SqFt), 19.06, 72.83);
        var listing = Listing.CreateDraft(property.Id, TransactionType.Sale, Money.FromRupees(25_000_000m), "3BHK Sea View Bandra West");
        listing.UpdateDraft(10, "{\"step\":10}", null, null);
        listing.ApproveOwnerRevision();
        listing.SubmitForVerification();

        // 2. Documents G1 Checklist & Clean Scan + Independent Review
        var g1Checklist = ChecklistEngine.Generate(listing.Id, isSale: true, hasCoOwners: false, hasRepresentative: false, hasMortgage: false, isNri: false, isRestrictedTenure: false);
        foreach (var req in g1Checklist.Where(r => r.RequiredGate <= DocumentGate.G1))
        {
            var doc = DocumentVersion.CreateUpload(req.DocumentCode, 1, ownerId, $"quarantine/{req.DocumentCode}.pdf", listing.Id);
            req.MarkInReview();
            doc.RecordScanResult(isClean: true);
            doc.Review(reviewerId, accepted: true, reason: null);
            req.MarkAccepted();
        }

        // 3. Broker Risk Clearance & Publication
        var risk = BrokerRiskCase.Evaluate(listing.Id, ownerId, new BrokerRiskInput(120, 1, 0, false, false, 0, true));
        risk.Resolve(reviewerId, RiskCaseDecision.ClearedLegitimateOwner, "Direct owner verified");
        listing.MarkVerificationAndRiskPassed(now);
        listing.Status.Should().Be(ListingStatus.Published);

        // 4. Visit -> Offer -> Deal
        var visit = Visit.Request(listing.Id, property.Id, buyerId, now.AddDays(1), now.AddDays(1).AddHours(1));
        visit.Confirm(fieldExecId);
        visit.RecordOutcome(fieldExecId, VisitStatus.Completed, "Buyer inspected property", keyIssued: true, keyReturned: true);

        var offer = Offer.Create(listing.Id, property.Id, buyerId, Money.FromRupees(24_500_000m), now.AddDays(3), acknowledged: true);
        offer.Accept(now);
        var deal = Deal.CreateFromAcceptedOffer(offer, ownerId, "JG-S-2026-000001");
        deal.IsParticipant(ownerId).Should().BeTrue();
        deal.IsParticipant(buyerId).Should().BeTrue();

        // 5. Legal Review -> Agreement Dual-Approval -> Handover -> Closure
        var legal = LegalReviewCase.Assign(deal.Id, advocateId);
        legal.RecordDecision(advocateId, LegalConclusion.Cleared, "Title chain verified", now);

        var agreement = AgreementVersion.CreateDraft(deal.Id, 1, "SALE-AGREEMENT-MH");
        agreement.ApproveByOwner();
        agreement.ApproveByCounterparty();
        agreement.OwnerApproved.Should().BeTrue();
        agreement.CounterpartyApproved.Should().BeTrue();

        deal.AdvanceStage(DealStage.DueDiligence, true);
        deal.AdvanceStage(DealStage.AgreementReady, true);
        deal.AdvanceStage(DealStage.RegistrationPending, true);
        deal.AdvanceStage(DealStage.HandoverPending, true);

        // Closure must fail before handover & society transfer
        var blockedClose = () => deal.AdvanceStage(DealStage.Closed, true);
        blockedClose.Should().Throw<BusinessRuleValidationException>();

        deal.MarkHandoverAndSocietyReady(handoverSigned: true, societyReadyOrAcknowledged: true);
        deal.AdvanceStage(DealStage.Closed, true);
        deal.Stage.Should().Be(DealStage.Closed);
    }
}
