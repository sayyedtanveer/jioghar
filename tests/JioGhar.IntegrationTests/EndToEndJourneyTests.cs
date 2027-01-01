using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace JioGhar.IntegrationTests;

public sealed class EndToEndJourneyTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Mobile_Otp_Challenge_And_Verify_Should_Authenticate_And_Enforce_RBAC()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();

        // 1. Challenge OTP for seeded Buyer (+919000000003)
        var chRes = await client.PostAsJsonAsync("/api/v1/auth/otp/challenge", new
        {
            mobileOrEmail = "+919000000003",
            channel = "sms"
        });
        chRes.StatusCode.Should().Be(HttpStatusCode.Accepted);
        var chJson = await chRes.Content.ReadFromJsonAsync<JsonElement>();
        var challengeId = chJson.GetProperty("challengeId").GetGuid();
        chJson.GetProperty("devOnlyOtpHint").GetString().Should().Be("123456");

        // 2. Verify OTP on mobile endpoint -> returns Bearer accessToken
        var verRes = await client.PostAsJsonAsync("/api/v1/auth/mobile/otp/verify", new
        {
            challengeId,
            code = "123456",
            adultDeclared = true,
            deviceLabel = "e2e-test"
        });
        verRes.StatusCode.Should().Be(HttpStatusCode.OK);
        var verJson = await verRes.Content.ReadFromJsonAsync<JsonElement>();
        var token = verJson.GetProperty("accessToken").GetString();
        token.Should().NotBeNullOrWhiteSpace();

        // 3. Call /auth/me with Bearer token
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var meRes = await client.GetAsync("/api/v1/auth/me");
        meRes.StatusCode.Should().Be(HttpStatusCode.OK);
        var meBody = await meRes.Content.ReadAsStringAsync();
        meBody.Should().Contain("\"isAuthenticated\":true");

        // 4. BuyerTenant must receive 403 Forbidden on Admin/Reporting endpoint
        var reportRes = await client.GetAsync("/api/v1/reports/summary");
        reportRes.StatusCode.Should().Be(HttpStatusCode.Forbidden);

        // 5. BuyerTenant can read preferences, deals/my, offers/my, invoices/my, notifications, catalog, verification
        (await client.GetAsync("/api/v1/notifications/preferences")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/deals/my")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/offers/my")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/billing/invoices/my")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/documents/catalog")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/verification/identity/my")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/crm/leads/my")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/billing/quotes/my")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/configuration/masters")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/configuration/service-zones")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Web_Cookie_Otp_Login_As_Admin_Should_Enforce_Csrf_On_State_Changes()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient(
            new WebApplicationFactoryClientOptions { HandleCookies = true });

        // 1. Challenge & Verify OTP as seeded Administrator (+919000000001)
        var chRes = await client.PostAsJsonAsync("/api/v1/auth/otp/challenge", new
        {
            mobileOrEmail = "+919000000001",
            channel = "sms"
        });
        chRes.EnsureSuccessStatusCode();
        var challengeId = (await chRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("challengeId").GetGuid();

        var verRes = await client.PostAsJsonAsync("/api/v1/auth/otp/verify", new
        {
            challengeId,
            code = "123456",
            adultDeclared = true
        });
        verRes.StatusCode.Should().Be(HttpStatusCode.OK);

        // 2. Cookie-authenticated Admin can access Admin & Reporting GET endpoints
        (await client.GetAsync("/api/v1/reports/summary")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/reports/revenue")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/reports/sla")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/reports/pipeline")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/audit")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/deletion-requests")).StatusCode.Should().Be(HttpStatusCode.OK);

        // 3. Cookie-authenticated POST without X-CSRF-TOKEN must be rejected (400 CSRF_VALIDATION_FAILED)
        var noCsrfRes = await client.PostAsJsonAsync("/api/v1/auth/consents", new
        {
            purpose = "PlatformTerms",
            policyVersion = "v3.0",
            granted = true
        });
        noCsrfRes.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await noCsrfRes.Content.ReadAsStringAsync()).Should().Contain("CSRF_VALIDATION_FAILED");

        // 4. Fetch CSRF token and retry -> 204 NoContent
        var csrfJson = await client.GetFromJsonAsync<JsonElement>("/api/v1/auth/csrf");
        var headerName = csrfJson.GetProperty("headerName").GetString()!;
        var requestToken = csrfJson.GetProperty("requestToken").GetString()!;

        using var withCsrfReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/consents")
        {
            Content = JsonContent.Create(new { purpose = "PlatformTerms", policyVersion = "v3.0", granted = true })
        };
        withCsrfReq.Headers.Add(headerName, requestToken);
        var withCsrfRes = await client.SendAsync(withCsrfReq);
        withCsrfRes.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
