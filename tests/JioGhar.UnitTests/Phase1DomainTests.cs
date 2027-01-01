using FluentAssertions;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Identity.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class Phase1DomainTests
{
    [Fact]
    public void ServiceZone_Should_Serve_Configured_Mumbai_Pincode()
    {
        var zone = ServiceZone.Create("MUM-W", "Mumbai Western Suburbs", "Mumbai", ["400050", "400053"]);
        zone.ServesPincode("400050").Should().BeTrue();
        zone.ServesPincode("400701").Should().BeFalse();
    }

    [Fact]
    public void UserAccount_Should_Reject_NonAdult_And_ExternalBroker_Role()
    {
        var nonAdult = () => UserAccount.Register("+919820012345", "Test User", adultDeclared: false);
        nonAdult.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("ADULT_DECLARATION_REQUIRED");

        var user = UserAccount.Register("+919820012345", "Tanveer", adultDeclared: true);
        var brokerGrant = () => user.GrantRole("Broker", null);
        brokerGrant.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("BROKER_ROLE_FORBIDDEN");
    }
}
