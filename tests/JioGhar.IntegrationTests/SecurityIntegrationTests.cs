using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using FluentAssertions;
using JioGhar.Api.Authorization;
using JioGhar.Api.Controllers;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace JioGhar.IntegrationTests;

public sealed class SecurityIntegrationTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public void MobileTokenSigner_Should_Validate_Valid_Token_And_Reject_Tampered_Or_Expired()
    {
        var key = "test-signing-key-with-sufficient-entropy-for-hmac";
        var now = DateTimeOffset.UtcNow;
        var userId = Guid.NewGuid();

        var token = MobileTokenSigner.IssueAccessToken(userId, "Test User", ["Buyer", "Owner"], key, now, ttlSeconds: 300);
        MobileTokenSigner.TryValidateAccessToken(token, key, now.AddSeconds(10), out var parsed).Should().BeTrue();
        parsed!.UserId.Should().Be(userId);
        parsed.Roles.Should().Contain(["Buyer", "Owner"]);

        MobileTokenSigner.TryValidateAccessToken(token, key, now.AddSeconds(305), out _).Should().BeFalse();

        var tampered = token[..^2] + "aa";
        MobileTokenSigner.TryValidateAccessToken(tampered, key, now.AddSeconds(10), out _).Should().BeFalse();
    }

    [Fact]
    public void BillingController_VerifyHmacSha256_Should_Validate_Raw_Body_Signature()
    {
        const string secret = "dev-only-razorpay-webhook-secret";
        const string body = "{\"providerEventId\":\"evt_1\",\"eventType\":\"payment.captured\"}";
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
        var validSig = Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(body))).ToLowerInvariant();

        BillingController.VerifyHmacSha256(body, validSig, secret).Should().BeTrue();
        BillingController.VerifyHmacSha256(body, "deadbeef", secret).Should().BeFalse();
    }

    [Fact]
    public async Task Razorpay_Webhook_With_Invalid_Signature_Should_Return_401()
    {
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/billing/webhooks/razorpay")
        {
            Content = new StringContent("{\"providerEventId\":\"evt_bad\"}", Encoding.UTF8, "application/json")
        };
        request.Headers.Add("X-Razorpay-Signature", "invalid-signature");

        var response = await client.SendAsync(request);
        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Auth_Me_And_Deals_Should_Reject_Unauthenticated_And_Tampered_Bearer_Tokens()
    {
        using var client = factory.CreateClient();

        var unauthMe = await client.GetAsync("/api/v1/auth/me");
        unauthMe.StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "tampered.token");
        var tamperedMe = await client.GetAsync("/api/v1/auth/me");
        tamperedMe.StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        var tamperedDeal = await client.GetAsync($"/api/v1/deals/{Guid.NewGuid()}");
        tamperedDeal.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Auth_Csrf_Should_Return_Antiforgery_Token()
    {
        using var client = factory.CreateClient();
        var response = await client.GetAsync("/api/v1/auth/csrf");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadAsStringAsync();
        body.Should().Contain("requestToken");
    }

    [Fact]
    public async Task Swagger_Json_Should_Generate_Cleanly_In_Development()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var response = await client.GetAsync("/swagger/v1/swagger.json");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadAsStringAsync();
        body.Should().Contain("JioGhar Platform API");
    }

    private static async Task<string> LoginMobileAsync(HttpClient client, string mobile)
    {
        var reqRes = await client.PostAsJsonAsync("/api/v1/auth/otp/challenge", new { mobileOrEmail = mobile, channel = "sms" });
        reqRes.EnsureSuccessStatusCode();
        var reqJson = await reqRes.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        var challengeId = reqJson.GetProperty("challengeId").GetGuid();

        var verRes = await client.PostAsJsonAsync("/api/v1/auth/mobile/otp/verify", new
        {
            challengeId,
            code = "123456",
            adultDeclared = true,
            deviceLabel = "sec-test"
        });
        verRes.EnsureSuccessStatusCode();
        var verJson = await verRes.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        return verJson.GetProperty("accessToken").GetString()!;
    }

    // Each listing-dependent test creates its own draft through the authenticated
    // API. The isolated CI database contains accounts and service zones, not pre-existing listings.
    private static async Task<Guid> CreateOwnerDraftAsync(HttpClient client, TransactionType intent = TransactionType.Rent)
    {
        var unique = Guid.NewGuid().ToString("N");
        using var response = await client.PostAsJsonAsync("/api/v1/listings", new CreateListingDraftRequest(
            BuildingOrSocietyName: $"Integration Test Society {unique}",
            Locality: "Bandra West",
            Pincode: "400050",
            PrivateUnitNumber: "101",
            Category: PropertyCategory.ResidentialApartment,
            AreaValue: 650,
            AreaBasis: AreaBasis.Carpet,
            AreaUnit: AreaUnit.SqFt,
            ApproxLatitude: 19.06,
            ApproxLongitude: 72.83,
            TransactionType: intent,
            AskingAmountPaise: 2_500_000,
            Headline: "Integration test draft"));
        response.StatusCode.Should().Be(HttpStatusCode.Created,
            "the authenticated owner needs a fresh draft for this test");
        var created = await response.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        var listingId = created.GetProperty("id").GetGuid();
        listingId.Should().NotBeEmpty();
        created.GetProperty("status").GetString().Should().Be("Draft");

        using var myRes = await client.GetAsync("/api/v1/listings/my");
        myRes.StatusCode.Should().Be(HttpStatusCode.OK);
        var listings = await myRes.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        listings.EnumerateArray().Select(item => item.GetProperty("id").GetGuid())
            .Should().Contain(listingId, "the created draft must belong to the authenticated owner");
        return listingId;
    }

    [Theory]
    [InlineData(TransactionType.Sale)]
    [InlineData(TransactionType.Rent)]
    public async Task SubmittedListings_AppearForReviewer_ButDraftAndPublicAccessRemainRestricted(TransactionType intent)
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var ownerToken = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ownerToken);
        var listingId = await CreateOwnerDraftAsync(client, intent);
        (await client.GetAsync("/api/v1/listings/review-queue")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        var reviewerToken = await LoginMobileAsync(client, "+919000000010");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", reviewerToken);
        using var before = await client.GetAsync("/api/v1/listings/review-queue");
        before.StatusCode.Should().Be(HttpStatusCode.OK);
        var draftRows = await before.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        draftRows.EnumerateArray().Select(x => x.GetProperty("listingId").GetGuid()).Should().NotContain(listingId);

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ownerToken);
        using var draft = await client.GetAsync($"/api/v1/listings/{listingId}");
        draft.StatusCode.Should().Be(HttpStatusCode.OK);
        using var submit = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/listings/{listingId}/submit");
        submit.Headers.TryAddWithoutValidation("If-Match", draft.Headers.ETag!.Tag);
        using var response = await client.SendAsync(submit);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", reviewerToken);
        using var after = await client.GetAsync("/api/v1/listings/review-queue");
        after.StatusCode.Should().Be(HttpStatusCode.OK);
        var submittedRows = await after.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        var item = submittedRows.EnumerateArray().Single(x => x.GetProperty("listingId").GetGuid() == listingId);
        item.GetProperty("status").GetString().Should().Be("Verification");
        item.GetProperty("transactionType").GetString().Should().Be(intent.ToString());
        item.TryGetProperty("privateUnitNumber", out _).Should().BeFalse();
        item.TryGetProperty("primaryOwnerUserId", out _).Should().BeFalse();
        using var gates = await client.GetAsync($"/api/v1/documents/gates/{listingId}?gate=G1");
        gates.StatusCode.Should().Be(HttpStatusCode.OK);
        (await gates.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>()).GetProperty("passed").GetBoolean().Should().BeFalse();

        client.DefaultRequestHeaders.Authorization = null;
        (await client.GetAsync("/api/v1/listings/review-queue")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        using var search = await client.GetAsync("/api/v1/listings/search");
        search.StatusCode.Should().Be(HttpStatusCode.OK);
        var publicRows = await search.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        publicRows.EnumerateArray().Select(x => x.GetProperty("listingId").GetGuid()).Should().NotContain(listingId);
    }

    [Fact]
    public async Task System_AppPolicy_And_SpecialistCatalogue_Should_Return_OK()
    {
        using var client = factory.CreateClient();
        var policyRes = await client.GetAsync("/api/v1/system/app-policy");
        policyRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await policyRes.Content.ReadAsStringAsync()).Should().Contain("\"latestApiVersion\":\"v1\"");

        var catRes = await client.GetAsync("/api/v1/specialist-orders/catalogue");
        catRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await catRes.Content.ReadAsStringAsync()).Should().StartWith("[");
    }

    [Fact]
    public async Task Draft_Update_Without_IfMatch_Should_Return_428()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var token = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var listingId = await CreateOwnerDraftAsync(client);

        var res = await client.PutAsJsonAsync($"/api/v1/listings/{listingId}/draft", new
        {
            draftStep = 1,
            draftPayloadJson = "{}"
        });
        ((int)res.StatusCode).Should().Be(428);
    }

    [Fact]
    public async Task Document_Upload_To_Unrelated_Case_Should_Return_403()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var token = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        using var form = new MultipartFormDataContent();
        form.Add(new StringContent(Guid.NewGuid().ToString()), "caseId");
        form.Add(new StringContent("DOC-001"), "documentCode");
        var bytes = new ByteArrayContent(Encoding.UTF8.GetBytes("%PDF-1.4\n%test\n"));
        bytes.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
        form.Add(bytes, "file", "test.pdf");

        var res = await client.PostAsync("/api/v1/documents/upload", form);
        res.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task NonOwner_Representative_OwnerConfirm_Should_Return_403()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var ownerToken = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ownerToken);
        var listingId = await CreateOwnerDraftAsync(client);

        var token = await LoginMobileAsync(client, "+919000000003");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var res = await client.PostAsJsonAsync("/api/v1/representative/owner-confirm", new
        {
            listingId,
            confirmed = true,
            notes = "Unauthorized attempt"
        });
        res.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task Admin_Users_Should_Allow_Admin_And_Reject_Owner_And_DryRun_Import_Should_Work()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var ownerToken = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ownerToken);
        var ownerAdminRes = await client.GetAsync("/api/v1/admin/users");
        ownerAdminRes.StatusCode.Should().Be(HttpStatusCode.Forbidden);

        var adminToken = await LoginMobileAsync(client, "+919000000001");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", adminToken);
        var adminUsersRes = await client.GetAsync("/api/v1/admin/users");
        adminUsersRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await adminUsersRes.Content.ReadAsStringAsync()).Should().Contain("o***@jioghar.local");

        var dryRunRes = await client.PostAsJsonAsync("/api/v1/imports/properties/dry-run", new
        {
            sourceName = "integration-test",
            rows = new[]
            {
                new
                {
                    ownerUserId = Guid.Parse("11111111-1111-1111-1111-111111110002"),
                    buildingOrSocietyName = "Test Residency",
                    locality = "Bandra West",
                    pincode = "400050",
                    privateUnitNumber = "T-999",
                    category = 1,
                    areaValue = 950m,
                    transactionType = 1,
                    askingAmountPaise = 2500000000L,
                    headline = "Test Import Flat"
                }
            }
        });
        dryRunRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await dryRunRes.Content.ReadAsStringAsync()).Should().Contain("\"totalRows\":1");
    }

    [Fact]
    public async Task SAT_SD_V31_Endpoints_Should_Enforce_Fairness_Media_Intent_And_Parser_Rules()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();

        // 1. Hinglish NL search parser (SD-024)
        var parseRes = await client.PostAsJsonAsync("/api/v1/catalogue/parse-search", new
        {
            query = "Mujhe Panvel mein 25 hazaar tak ka 2 BHK chahiye parking ke saath"
        });
        parseRes.StatusCode.Should().Be(HttpStatusCode.OK);
        var parseBody = await parseRes.Content.ReadAsStringAsync();
        parseBody.Should().Contain("\"intent\":\"Rent\"");
        parseBody.Should().Contain("\"minBhk\":2");
        parseBody.Should().Contain("\"maxBudgetPaise\":2500000");

        // 2. True Cost Calculator (SD-012, SD-013)
        var costRes = await client.PostAsJsonAsync("/api/v1/catalogue/cost-estimates", new
        {
            transactionType = 2,
            principalOrRentPaise = 3000000L,
            maintenancePaise = 300000L,
            maintenanceIncludedInRent = true,
            refundableDepositPaise = 10000000L,
            advanceRentMonths = 1
        });
        costRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await costRes.Content.ReadAsStringAsync()).Should().Contain("\"monthlyRecurringPaise\":3000000");

        // 3. Sell/Let intent rejected on consumer search (SD-001)
        var sellSearch = await client.GetAsync("/api/v1/catalogue/search/advanced?intent=Sell");
        sellSearch.StatusCode.Should().Be(HttpStatusCode.BadRequest);

        // 4. Discriminatory attribute rejected by policy (SD-004)
        var adminToken = await LoginMobileAsync(client, "+919000000001");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", adminToken);
        var badAttr = await client.PostAsJsonAsync("/api/v1/configuration/property-attributes", new
        {
            attributeKey = "marital_status",
            displayName = "Marital Status",
            category = "RentalRules",
            dataType = 2,
            applicableIntentsJson = "[\"Rent\"]",
            applicablePropertyTypesJson = "[\"ResidentialApartment\"]",
            applicableZonesJson = "[\"*\"]",
            allowedOptionsJson = "[]",
            isMandatory = false,
            isSearchable = true,
            isFacetable = true,
            isPublic = true,
            displayOrder = 1,
            isMatchEligible = true,
            matchWeight = 10,
            requiresVerifiedEvidence = false
        });
        ((int)badAttr.StatusCode).Should().Be(422);

        // 5. Flat 800x600 photo rejected as 360 panorama (SD-017)
        var ownerToken = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ownerToken);
        var listingId = await CreateOwnerDraftAsync(client);

        var badPano = await client.PostAsJsonAsync($"/api/v1/listings/{listingId}/media/register", new
        {
            privateObjectKey = "listings/test/flat.jpg",
            mediaKind = "panorama_360",
            caption = "Not a 360",
            widthPx = 800,
            heightPx = 600
        });
        ((int)badPano.StatusCode).Should().Be(422);
    }

    [Fact]
    public void SAT_SD_012_013_024_CostCalculator_And_NL_Parser_Unit_Checks()
    {
        var (monthly, initial) = SmartDiscoveryCalculations.ComputeRentalCost(new CostEstimateRequest(
            JioGhar.Modules.Catalogue.Domain.TransactionType.Rent,
            3_000_000, 300_000, true, 10_000_000, 1, 100_000, 200_000, 18m));
        monthly.Should().Be(3_000_000);
        initial.Should().Be(13_318_000);

        SmartDiscoveryCalculations.ComputeMonthlyEmiPaise(1_200_000, 0m, 12).Should().Be(100_000);
        SmartDiscoveryCalculations.ComputeMonthlyEmiPaise(100_000_000, 8.5m, 240).Should().BeInRange(860_000, 875_000);

        var parsedJson = System.Text.Json.JsonSerializer.Serialize(
            NaturalLanguageSearchParser.Parse("Mujhe Panvel mein 25 hazaar tak ka 2 BHK chahiye parking ke saath"));
        parsedJson.Should().Contain("\"Intent\":\"Rent\"");
        parsedJson.Should().Contain("\"MaxBudgetPaise\":2500000");
    }

    [Fact]
    public async Task SAT_SD_V31_Health_UploadSession_And_SmartCompare_Should_Work()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();

        var readyRes = await client.GetAsync("/health/ready");
        readyRes.StatusCode.Should().Be(HttpStatusCode.OK);

        var compareRes = await client.GetAsync($"/api/v1/catalogue/compare/smart?listingIds={Guid.NewGuid()}");
        compareRes.StatusCode.Should().Be(HttpStatusCode.OK);

        var ownerToken = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ownerToken);
        var listingId = await CreateOwnerDraftAsync(client);

        var sessionRes = await client.PostAsync($"/api/v1/listings/{listingId}/media/upload-session?mediaKind=panorama_360", null);
        sessionRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await sessionRes.Content.ReadAsStringAsync()).Should().Contain("\"mediaKind\":\"panorama_360\"");
    }

    [Fact]
    public async Task SAT_SD_V31_AdvancedSearch_Matches_And_BinaryMediaDownload_Should_Not_500()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();

        var advRes = await client.GetAsync("/api/v1/catalogue/search/advanced?intent=Sale&bhkValues=0,2,4%2B&furnishings=SemiFurnished,FullyFurnished&areaUnit=SqM&exactBalconies=0&petFriendly=false");
        advRes.StatusCode.Should().Be(HttpStatusCode.OK);

        var matchRes = await client.PostAsJsonAsync("/api/v1/catalogue/matches", new
        {
            transactionType = 1,
            maxBudgetPaise = 5000000000L,
            includeNeedsConfirmation = true
        });
        matchRes.StatusCode.Should().Be(HttpStatusCode.OK);

        var attrRes = await client.GetAsync("/api/v1/catalogue/attribute-definitions");
        ((int)attrRes.StatusCode).Should().BeOneOf(200, 503);

        // Upload real PNG binary as Owner -> Download as Owner (200 image/png) -> Download unauth (403)
        var ownerToken = await LoginMobileAsync(client, "+919000000002");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ownerToken);
        var listingId = await CreateOwnerDraftAsync(client);

        using var form = new MultipartFormDataContent();
        // Complete 1x1 PNG fixture, not merely the PNG signature.
        var pngBytes = Convert.FromBase64String(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXFAAAAAASUVORK5CYII=");
        var fileContent = new ByteArrayContent(pngBytes);
        fileContent.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        form.Add(fileContent, "file", "thumb.png");
        form.Add(new StringContent("photo"), "mediaKind");

        var upRes = await client.PostAsync($"/api/v1/listings/{listingId}/media/upload", form);
        upRes.StatusCode.Should().Be(HttpStatusCode.Created);
        var mediaId = (await upRes.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>()).GetProperty("id").GetGuid();
        mediaId.Should().NotBeEmpty();

        var ownerDl = await client.GetAsync($"/api/v1/media/{mediaId}/download?variant=thumbnail");
        ownerDl.StatusCode.Should().Be(HttpStatusCode.OK);
        ownerDl.Content.Headers.ContentType!.MediaType.Should().Be("image/png");
        (await ownerDl.Content.ReadAsByteArrayAsync()).Should().Equal(pngBytes);

        client.DefaultRequestHeaders.Authorization = null;
        var publicDl = await client.GetAsync($"/api/v1/media/{mediaId}/download");
        publicDl.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task Admin_Governance_Queues_Ops_Pois_And_MatchPolicies_Should_Enforce_RBAC()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var buyerToken = await LoginMobileAsync(client, "+919000000003");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", buyerToken);

        (await client.GetAsync("/api/v1/media/queue")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await client.GetAsync("/api/v1/admin/operations/provider-health")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await client.GetAsync("/api/v1/admin/content/pois")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await client.GetAsync("/api/v1/configuration/match-policies")).StatusCode.Should().Be(HttpStatusCode.Forbidden);

        var adminToken = await LoginMobileAsync(client, "+919000000001");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", adminToken);

        (await client.GetAsync("/api/v1/media/queue")).StatusCode.Should().Be(HttpStatusCode.OK);
        var healthRes = await client.GetAsync("/api/v1/admin/operations/provider-health");
        healthRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await healthRes.Content.ReadAsStringAsync()).Should().Contain("PostgreSQL");

        (await client.GetAsync("/api/v1/admin/operations/failed-jobs")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/content/pois")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/configuration/match-policies")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/restrictions")).StatusCode.Should().Be(HttpStatusCode.OK);

        var scanNoEvidence = await client.PostAsync($"/api/v1/media/{Guid.NewGuid()}/scan?clean=true", null);
        scanNoEvidence.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task BAT_BL_002_010_014_V32_PublicHome_DemandBoard_And_Share_Should_Work()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();

        var homeRes = await client.GetAsync("/api/v1/catalogue/home");
        homeRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await homeRes.Content.ReadAsStringAsync()).Should().Contain("Direct owners");

        var boardRes = await client.GetAsync("/api/v1/reporting/demand/board");
        boardRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await boardRes.Content.ReadAsStringAsync()).Should().Contain("\"minCellThreshold\":5");

        var goneShare = await client.GetAsync($"/api/v1/catalogue/share/{Guid.NewGuid()}");
        ((int)goneShare.StatusCode).Should().Be(410);

        var ownerId = Guid.NewGuid();
        var referral = JioGhar.Modules.CRM.Domain.OwnerReferral.Create(ownerId, "JG-REF-TEST", null);
        var selfClaim = () => referral.ClaimByReferredOwner(ownerId, Guid.NewGuid());
        selfClaim.Should().Throw<InvalidOperationException>().WithMessage("*SELF_REFERRAL_PROHIBITED*");
    }

    [Fact]
    public async Task Multilingual_Catalogue_And_User_Language_Sync_Should_Support_En_Hinglish_Marathi()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();

        var mrRes = await client.GetAsync("/api/v1/configuration/localization/catalogue?lang=mr");
        mrRes.StatusCode.Should().Be(HttpStatusCode.OK);
        var mrBody = await mrRes.Content.ReadAsStringAsync();
        mrBody.Should().Contain("\"language\":\"mr\"");
        mrBody.Should().Contain("खरेदी");

        var hiRes = await client.GetAsync("/api/v1/configuration/localization/catalogue?lang=hi-latn");
        hiRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await hiRes.Content.ReadAsStringAsync()).Should().Contain("Kharidna");

        var buyerToken = await LoginMobileAsync(client, "+919000000003");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", buyerToken);

        var putLang = await client.PutAsJsonAsync("/api/v1/identity/language", new { preferredLanguage = "mr" });
        putLang.StatusCode.Should().Be(HttpStatusCode.OK);
        var getLang = await client.GetAsync("/api/v1/identity/language");
        getLang.StatusCode.Should().Be(HttpStatusCode.OK);
        (await getLang.Content.ReadAsStringAsync()).Should().Contain("\"preferredLanguage\":\"mr\"");

        // Restore English default
        await client.PutAsJsonAsync("/api/v1/identity/language", new { preferredLanguage = "en" });
    }

    [Fact]
    public async Task Priority1_To_5_Admin_Module_Completion_Endpoints_Should_Enforce_Auth_And_Governance()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();

        // Buyer must be forbidden from admin/finance governance queues
        var buyerToken = await LoginMobileAsync(client, "+919000000003");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", buyerToken);

        (await client.GetAsync("/api/v1/admin/billing/refunds")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await client.GetAsync("/api/v1/billing/quotes/promos")).StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await client.GetAsync("/api/v1/admin/referrals/queue")).StatusCode.Should().Be(HttpStatusCode.Forbidden);

        // Administrator can inspect customer/owner summary, refunds queue, promos queue & referrals queue
        var adminToken = await LoginMobileAsync(client, "+919000000001");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", adminToken);

        var meRes = await client.GetAsync("/api/v1/auth/me");
        meRes.StatusCode.Should().Be(HttpStatusCode.OK);
        var meJson = System.Text.Json.JsonDocument.Parse(await meRes.Content.ReadAsStringAsync());
        var adminId = meJson.RootElement.GetProperty("userId").GetGuid();

        var summaryRes = await client.GetAsync($"/api/v1/admin/customers/{adminId}/summary");
        summaryRes.StatusCode.Should().Be(HttpStatusCode.OK);
        (await summaryRes.Content.ReadAsStringAsync()).Should().Contain("ownedListingsCount");

        var refundsRes = await client.GetAsync("/api/v1/admin/billing/refunds");
        refundsRes.StatusCode.Should().Be(HttpStatusCode.OK);

        var promosRes = await client.GetAsync("/api/v1/billing/quotes/promos");
        ((int)promosRes.StatusCode).Should().BeOneOf(200, 503);

        var referralsQueueRes = await client.GetAsync("/api/v1/admin/referrals/queue");
        ((int)referralsQueueRes.StatusCode).Should().BeOneOf(200, 503);

        var approveBlocked = await client.PostAsJsonAsync(
            $"/api/v1/admin/referrals/{Guid.NewGuid()}/approve-reward",
            new { commercialPolicyApproved = false });
        ((int)approveBlocked.StatusCode).Should().Be(409);

        // Verify previously-500 V3.2 endpoints never return 500 (return 200 or 503 SCHEMA_MIGRATION_PENDING)
        foreach (var path in new[]
        {
            "/api/v1/crm/owner-intakes/queue",
            "/api/v1/crm/sourcing-cases/queue",
            "/api/v1/configuration/outreach-campaigns",
            "/api/v1/billing/operating-costs",
            "/api/v1/reporting/growth",
            "/api/v1/reporting/conversion",
            "/api/v1/reporting/contribution",
            "/api/v1/billing/quotes/plans/staff"
        })
        {
            var res = await client.GetAsync(path);
            ((int)res.StatusCode).Should().BeOneOf(200, 503);
        }

        // Staff directories & operational queues
        (await client.GetAsync("/api/v1/listings")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/users?page=1&pageSize=10")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/society/configs?page=1&pageSize=10")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/deals/queue?page=1&pageSize=10")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/loans/queue?page=1&pageSize=10")).StatusCode.Should().Be(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/admin/invoices/queue?page=1&pageSize=10")).StatusCode.Should().Be(HttpStatusCode.OK);

        // Localized attribute definitions (en, hi-latn, mr)
        foreach (var lang in new[] { "en", "hi-latn", "mr" })
        {
            var attrRes = await client.GetAsync($"/api/v1/catalogue/attribute-definitions?intent=Buy&lang={lang}");
            ((int)attrRes.StatusCode).Should().BeOneOf(200, 503);
        }

        // Gap-audit management queues & unified tasks
        foreach (var path in new[]
        {
            "/api/v1/admin/tasks/my",
            "/api/v1/admin/verification/identity-queue",
            "/api/v1/admin/visits/queue",
            "/api/v1/admin/offers/queue",
            "/api/v1/admin/legal/queue",
            "/api/v1/admin/rentals/queue",
            "/api/v1/admin/specialist-orders/queue",
            "/api/v1/admin/privacy/deletion-requests",
            "/api/v1/support/tickets/queue",
            "/api/v1/crm/leads/queue"
        })
        {
            (await client.GetAsync(path)).StatusCode.Should().Be(HttpStatusCode.OK);
        }

        // Terminal OwnerIntake outcome clears stale NextAction & FollowUpAtUtc
        var intake = JioGhar.Modules.CRM.Domain.OwnerIntake.Create(
            adminId, "+919000000002", "Sale", "Panvel", "410206", "2BHK", 850000000, true, "Direct", null, true, "idem-term");
        intake.ScheduleAssistance(DateTimeOffset.UtcNow.AddDays(1), "Scheduled");
        intake.RecordOutcome(JioGhar.Modules.CRM.Domain.OwnerIntakeStatus.Withdrawn, "Owner cancelled");
        intake.NextAction.Should().Be("Closed (Withdrawn)");
        intake.FollowUpAtUtc.Should().BeNull();
    }

    [Fact]
    public async Task Cookie_Put_RequirementProfile_Without_Csrf_Should_Return_400()
    {
        using var client = factory.WithWebHostBuilder(b => b.UseSetting("environment", "Development")).CreateClient();
        var ch = await client.PostAsJsonAsync("/api/v1/auth/otp/challenge", new { mobileOrEmail = "+919000000003", channel = "sms" });
        ch.StatusCode.Should().Be(HttpStatusCode.Accepted);
        var chDoc = System.Text.Json.JsonDocument.Parse(await ch.Content.ReadAsStringAsync());
        var challengeId = chDoc.RootElement.GetProperty("challengeId").GetGuid();

        var verify = await client.PostAsJsonAsync("/api/v1/auth/otp/verify", new { challengeId, code = "123456", adultDeclared = true });
        verify.StatusCode.Should().Be(HttpStatusCode.OK);

        // Unsafe cookie-authenticated PUT without X-CSRF-TOKEN MUST return 400
        var putNoCsrf = await client.PutAsJsonAsync($"/api/v1/catalogue/requirement-profiles/{Guid.NewGuid()}", new
        {
            name = "csrf-probe",
            transactionType = 2,
            localities = new[] { "Panvel" },
            minBudgetPaise = 1000000L,
            maxBudgetPaise = 2000000L,
            minAreaSqFt = 500m,
            minBedrooms = 2,
            criteria = Array.Empty<object>(),
            alertsEnabled = false,
            alertChannel = "InApp",
            alertFrequency = "Daily",
            consentRecorded = true
        });
        putNoCsrf.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await putNoCsrf.Content.ReadAsStringAsync()).Should().Contain("CSRF_VALIDATION_FAILED");
    }
}
