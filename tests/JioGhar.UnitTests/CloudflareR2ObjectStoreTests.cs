using System.Net;
using System.Net.Http;
using System.Text;
using FluentAssertions;
using JioGhar.Infrastructure.Shared;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class CloudflareR2ObjectStoreTests
{
    [Fact]
    public void CreateSignedRequest_Should_Generate_Valid_AwsSigV4_Headers_For_R2()
    {
        var store = new CloudflareR2ObjectStore(new CloudflareR2Options
        {
            AccountId = "acc123456",
            BucketName = "jioghar-private-vault",
            AccessKeyId = "AKIAEXAMPLE",
            SecretAccessKey = "secret-example-key",
            KeyPrefix = "jioghar"
        });

        var now = new DateTimeOffset(2026, 12, 30, 15, 0, 0, TimeSpan.Zero);
        var payload = Encoding.UTF8.GetBytes("%PDF-1.4");
        using var req = store.CreateSignedRequest(HttpMethod.Put, "jioghar/quarantine/doc.pdf", payload, "application/pdf", now);

        req.RequestUri!.ToString().Should().Be("https://acc123456.r2.cloudflarestorage.com/jioghar-private-vault/jioghar/quarantine/doc.pdf");
        req.Headers.GetValues("x-amz-date").Should().ContainSingle("20261230T150000Z");
        req.Headers.GetValues("x-amz-content-sha256").Single().Should().HaveLength(64);
        var auth = req.Headers.GetValues("Authorization").Single();
        auth.Should().StartWith("AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE/20261230/auto/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=");
    }

    [Fact]
    public async Task SaveQuarantineAsync_Should_Upload_To_R2_And_Reject_Disallowed_Mime()
    {
        var handler = new StubHttpHandler();
        var store = new CloudflareR2ObjectStore(new CloudflareR2Options
        {
            AccountId = "acc123456",
            BucketName = "jioghar-private-vault",
            AccessKeyId = "AKIAEXAMPLE",
            SecretAccessKey = "secret-example-key",
            KeyPrefix = "jioghar"
        }, new HttpClient(handler));

        await using var goodStream = new MemoryStream(Encoding.UTF8.GetBytes("%PDF-1.4"));
        var key = await store.SaveQuarantineAsync("deed.pdf", "application/pdf", goodStream);
        key.Should().StartWith("jioghar/quarantine/").And.EndWith("_deed.pdf");
        handler.LastMethod.Should().Be(HttpMethod.Put);

        await using var badStream = new MemoryStream(Encoding.UTF8.GetBytes("alert(1)"));
        var badAct = async () => await store.SaveQuarantineAsync("evil.html", "text/html", badStream);
        await badAct.Should().ThrowAsync<BusinessRuleValidationException>();
    }

    [Fact]
    public async Task OpenReadAsync_Should_Block_Path_Traversal()
    {
        var store = new CloudflareR2ObjectStore(new CloudflareR2Options
        {
            AccountId = "acc123456",
            BucketName = "jioghar-private-vault",
            AccessKeyId = "AKIAEXAMPLE",
            SecretAccessKey = "secret-example-key"
        }, new HttpClient(new StubHttpHandler()));

        var act = async () => await store.OpenReadAsync("../../etc/passwd");
        await act.Should().ThrowAsync<UnauthorizedAccessException>();
    }

    private sealed class StubHttpHandler : HttpMessageHandler
    {
        public HttpMethod? LastMethod { get; private set; }
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            LastMethod = request.Method;
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK));
        }
    }
}
