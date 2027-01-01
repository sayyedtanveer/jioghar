using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace JioGhar.IntegrationTests;

public sealed class ApiEndpointsIntegrationTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Loan_Eligibility_Should_Return_Indicative_Only_Estimate()
    {
        using var client = factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/v1/loan/eligibility", new
        {
            monthlyNetIncomePaise = 25000000L,
            existingMonthlyObligationsPaise = 2000000L,
            propertyPricePaise = 1500000000L
        });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadAsStringAsync();
        body.Should().Contain("\"isIndicativeOnly\":true");
        body.Should().Contain("JioGhar facilitates lender introductions and is not a lender");
    }

    [Fact]
    public async Task Marketing_Claims_Policy_Should_Return_Prohibited_Phrases()
    {
        using var client = factory.CreateClient();
        var response = await client.GetAsync("/api/v1/content/claims-policy");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadAsStringAsync();
        body.Should().Contain("no brokerage");
        body.Should().Contain("registered real estate agent");
    }

    [Fact]
    public async Task Protected_Listing_Creation_Without_Auth_Should_Return_401()
    {
        using var client = factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/v1/listings", new { });

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Loan_Lenders_Should_Return_Effective_Dated_Partner_Lenders()
    {
        using var client = factory.CreateClient();
        var response = await client.GetAsync("/api/v1/loan/lenders");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadAsStringAsync();
        body.Should().Contain("LEND-SBI-DEV");
        body.Should().Contain("referralFeeDisclosed");
    }
}
