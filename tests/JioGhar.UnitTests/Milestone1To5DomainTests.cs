using FluentAssertions;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.ServiceBilling.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class Milestone1To5DomainTests
{
    [Fact]
    public void ServiceQuote_Should_Enforce_Owner_Only_And_Expiry()
    {
        var now = DateTimeOffset.UtcNow;
        var plan = ServicePlan.Create("SALE-STD", "Mumbai Standard Sale", "Sale", "Owner", Money.FromRupees(50000m), 18m, "RegistrationEvidenceReviewed");
        var ownerId = Guid.NewGuid();
        var quote = ServiceQuote.CreateSnapshot(Guid.NewGuid(), plan, ownerId, now);

        quote.TaxSnapshot.Paise.Should().Be(900000L);

        var wrongActor = () => quote.Accept(Guid.NewGuid(), now.AddDays(1));
        wrongActor.Should().Throw<BusinessRuleValidationException>().Which.Code.Should().Be("QUOTE_OWNER_ONLY");

        var expired = () => quote.Accept(ownerId, now.AddDays(20));
        expired.Should().Throw<BusinessRuleValidationException>().Which.Code.Should().Be("QUOTE_EXPIRED");

        var freshQuote = ServiceQuote.CreateSnapshot(Guid.NewGuid(), plan, ownerId, now);
        freshQuote.Accept(ownerId, now.AddDays(1));
        freshQuote.Status.Should().Be(QuoteStatus.Accepted);
    }

    [Fact]
    public void ChecklistEngine_Should_Generate_Conditional_Items_And_AccessGrant_Should_Revoke()
    {
        var caseId = Guid.NewGuid();
        var items = ChecklistEngine.Generate(caseId, isSale: true, hasCoOwners: true, hasRepresentative: true, hasMortgage: true, isNri: true, isRestrictedTenure: true);

        items.Select(i => i.DocumentCode).Should().Contain(["DOC-001", "DOC-004", "DOC-016", "DOC-017", "DOC-020", "DOC-027", "DOC-036", "DOC-038", "DOC-048"]);

        var now = DateTimeOffset.UtcNow;
        var grant = DocumentAccessGrant.Grant(Guid.NewGuid(), Guid.NewGuid(), "BuyerDueDiligence", now, TimeSpan.FromHours(24));
        grant.IsActive(now.AddHours(1)).Should().BeTrue();
        grant.Revoke(now.AddHours(2));
        grant.IsActive(now.AddHours(3)).Should().BeFalse();
    }
}
