using FluentAssertions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class SmartDiscoveryV31Tests
{
    [Fact]
    public void AttributeLifecycle_Requires_Submission_And_Independent_Decisions()
    {
        var author = Guid.NewGuid();
        var reviewer = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;
        var d = PropertyAttributeDefinition.CreateDraft("qa_storage", 1, "Storage", null, null, "General",
            AttributeDataType.Boolean, null, "[\"Buy\"]", "[\"ResidentialApartment\"]", "[\"*\"]", "[]", null,
            false, true, true, true, 1, false, 0, null, null, false, now, author);
        var initial = d.Version;
        var premature = () => d.Publish(reviewer, "Premature", now);
        premature.Should().Throw<InvalidOperationException>();
        d.SubmitForReview();
        var selfReturn = () => d.ReturnToDraft(author, "Self", now);
        selfReturn.Should().Throw<InvalidOperationException>();
        d.ReturnToDraft(reviewer, "Clarify guidance", now);
        d.Status.Should().Be(AttributeLifecycleStatus.Draft);
        d.Version.Should().BeGreaterThan(initial);
        d.ReviewedByUserId.Should().Be(reviewer);
        d.SubmitForReview();
        d.Publish(reviewer, "Approved", now);
        var selfRetire = () => d.RetireReviewed(author, "Self", now);
        selfRetire.Should().Throw<InvalidOperationException>();
        d.RetireReviewed(reviewer, "Obsolete", now);
        d.Status.Should().Be(AttributeLifecycleStatus.Retired);
        d.ReviewNotes.Should().Be("Obsolete");
        d.EffectiveToUtc.Should().Be(now);
    }
    [Fact]
    public void SAT_SD_004_PropertyAttributePolicy_Should_Reject_Discriminatory_Attributes()
    {
        PropertyAttributePolicy.IsProhibitedKeyOrLabel("marital_status", "Marital Status").Should().BeTrue();
        PropertyAttributePolicy.IsProhibitedKeyOrLabel("bachelors_allowed", "Bachelors Allowed").Should().BeTrue();
        PropertyAttributePolicy.IsProhibitedKeyOrLabel("religion_pref", "Religion").Should().BeTrue();
        PropertyAttributePolicy.IsProhibitedKeyOrLabel("pet_friendly", "Pet Friendly").Should().BeFalse();
        PropertyAttributePolicy.IsProhibitedKeyOrLabel("parking_car", "Car Parking").Should().BeFalse();
    }

    [Fact]
    public void SAT_SD_002_PropertyAttributeDefinition_Should_Enforce_Independent_Reviewer()
    {
        var creatorId = Guid.NewGuid();
        var reviewerId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;

        var def = PropertyAttributeDefinition.CreateDraft(
            "wfh_fiber", 1, "Fiber Ready", null, null, "Utilities", AttributeDataType.Boolean,
            null, "[\"Rent\"]", "[\"ResidentialApartment\"]", "[\"*\"]", "[]", null,
            false, true, true, true, 1, true, 10, null, null, false, now, creatorId);

        def.SubmitForReview();
        var selfApprove = () => def.Publish(creatorId, "self", now);
        selfApprove.Should().Throw<InvalidOperationException>().WithMessage("*INDEPENDENT_REVIEWER_REQUIRED*");

        def.Publish(reviewerId, "Approved", now);
        def.Status.Should().Be(AttributeLifecycleStatus.Published);
    }

    [Fact]
    public void SAT_SD_018_MediaAsset_Should_Require_Scan_And_Independent_Reviewer()
    {
        var ownerId = Guid.NewGuid();
        var reviewerId = Guid.NewGuid();
        var asset = MediaAsset.Create(Guid.NewGuid(), ownerId, "listings/1/pano.jpg", "panorama_360", "Living room", 1, true, DateTimeOffset.UtcNow);

        var unScanned = () => asset.Review(reviewerId, true, "ok");
        unScanned.Should().Throw<InvalidOperationException>().WithMessage("*MEDIA_NOT_SCANNED_CLEAN*");

        asset.MarkScanned(true);
        var selfApprove = () => asset.Review(ownerId, true, "self");
        selfApprove.Should().Throw<InvalidOperationException>().WithMessage("*INDEPENDENT_REVIEWER_REQUIRED*");

        asset.Review(reviewerId, true, "Verified 360");
        asset.ReviewStatus.Should().Be(MediaReviewStatus.Approved);
    }

    [Fact]
    public void BAT_BL_005_013_018_V32_Domain_Invariants_Should_Enforce_Security_And_Fairness()
    {
        var ownerId = Guid.NewGuid();
        var asstId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;

        var grant = OwnerAssistanceGrant.Grant(Guid.NewGuid(), ownerId, asstId, "DraftEdit", "Onboarding", now.AddHours(24));
        grant.IsActiveAt(now).Should().BeTrue();
        grant.Revoke(now);
        grant.IsActiveAt(now.AddSeconds(1)).Should().BeFalse();

        var cost = JioGhar.Modules.ServiceBilling.Domain.OperatingCostRecord.Record(
            null, "PANVEL_QR", "PhotoCapture", true, 99900, "DirectCase", "Shoot", DateOnly.FromDateTime(DateTime.UtcNow), ownerId);
        var selfApproveCost = () => cost.Approve(ownerId);
        selfApproveCost.Should().Throw<InvalidOperationException>().WithMessage("*INDEPENDENT_REVIEWER_REQUIRED*");
    }

    [Fact]
    public void Multilingual_LocalizationCatalog_Should_Resolve_En_Hinglish_And_Marathi_With_En_Fallback()
    {
        LocalizationCatalog.NormalizeLanguage("hinglish").Should().Be("hi-latn");
        LocalizationCatalog.NormalizeLanguage("mr-IN").Should().Be("mr");
        LocalizationCatalog.NormalizeLanguage("fr").Should().Be("en");

        var json = LocalizationCatalog.GetSeededAttributeTranslationsJson("parking_car");
        LocalizationCatalog.ResolveFromJson("Car Parking", json, "en").Should().Be("Car Parking");
        LocalizationCatalog.ResolveFromJson("Car Parking", json, "hi-latn").Should().Be("Car Parking");
        LocalizationCatalog.ResolveFromJson("Car Parking", json, "mr").Should().Be("कार पार्किंग");
        LocalizationCatalog.ResolveFromJson("Car Parking", json, "unknown").Should().Be("Car Parking");
    }

    [Fact]
    public void Priority3_CommercialPromoRule_And_ServicePlan_Should_Enforce_Governance()
    {
        var creatorId = Guid.NewGuid();
        var approverId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;

        var promo = JioGhar.Modules.ServiceBilling.Domain.CommercialPromoRule.Create(
            "JG-LAUNCH-50", "Launch 50% off", 50m, 500000, 1, now.AddHours(-1), now.AddDays(5), creatorId);

        var selfActivate = () => promo.Activate(creatorId);
        selfActivate.Should().Throw<InvalidOperationException>().WithMessage("*INDEPENDENT_REVIEWER_REQUIRED*");

        promo.Activate(approverId);
        promo.IsActive.Should().BeTrue();
        promo.TryRedeem(now).Should().BeTrue();
        promo.TryRedeem(now).Should().BeFalse(); // quota exhausted

        var plan = JioGhar.Modules.ServiceBilling.Domain.ServicePlan.Create(
            "PLAN-STD", "Standard Resale", "Resale", "Owner",
            JioGhar.SharedKernel.Money.FromPaise(1500000), 18m, "Registration", false,
            isFreeTier: false, visitAllowance: 10);
        plan.UpdateCommercialTerms("Standard Resale V2", "Owner",
            JioGhar.SharedKernel.Money.FromPaise(1800000), 18m, "Registration",
            false, 12, "[\"12 visits\"]", "[]", "7 days", "Pro-rata", now, now.AddMonths(6));
        plan.Version.Should().Be(2);
        plan.VisitAllowance.Should().Be(12);
        plan.Retire();
        plan.IsRetired.Should().BeTrue();

        var recorder = Guid.NewGuid();
        var approver = Guid.NewGuid();
        var cost = JioGhar.Modules.ServiceBilling.Domain.OperatingCostRecord.Record(
            null, "PANVEL", "PhotoCapture", true, 50000, "DirectCase", "Shoot", DateOnly.FromDateTime(DateTime.UtcNow), recorder);
        cost.Approve(approver);
        var withdrawApproved = () => cost.Withdraw(recorder, "Cannot withdraw");
        withdrawApproved.Should().Throw<InvalidOperationException>().WithMessage("*APPROVED_COST_CANNOT_BE_WITHDRAWN*");
        cost.Correct(60000, "Updated invoice");
        cost.ApprovedByUserId.Should().BeNull();
        cost.Status.Should().Be(JioGhar.Modules.ServiceBilling.Domain.OperatingCostStatus.Corrected);

        var draftCost = JioGhar.Modules.ServiceBilling.Domain.OperatingCostRecord.Record(
            null, "PANVEL", "Travel", true, 25000, "DirectCase", "Cab", DateOnly.FromDateTime(DateTime.UtcNow), recorder);
        draftCost.Withdraw(recorder, "Cancelled trip");
        draftCost.Status.Should().Be(JioGhar.Modules.ServiceBilling.Domain.OperatingCostStatus.Withdrawn);
    }
}
