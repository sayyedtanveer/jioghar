using JioGhar.Api.Authorization;
using JioGhar.Modules.Identity.Domain;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Xunit;

namespace JioGhar.IntegrationTests;

// No database or hosted service is required for these focused policy tests.
public sealed class QaOtpChallengeCodeTests
{
    private const string TestTarget = "+919000000099";
    private const string TestCode = "804731";
    private static readonly DateTimeOffset Now = new(2027, 1, 2, 10, 0, 0, TimeSpan.Zero);

    [Fact]
    public void EnabledQa_IssuesUniqueChallengeWithoutCodeHint_AndVerifiesOnlySecret()
    {
        var service = CreateService("QA");
        var issue = service.Issue(TestTarget);
        Assert.Null(issue.DevOnlyOtpHint);
        Assert.StartsWith("QA:v1:", issue.CodeHash);
        Assert.NotEqual(TestCode, issue.CodeHash);
        Assert.NotEqual(issue.CodeHash, service.Issue(TestTarget).CodeHash);
        var challenge = OtpChallenge.Create(TestTarget, "sms", issue.CodeHash, Now, TimeSpan.FromMinutes(5));

        Assert.False(service.TryVerify(challenge, "000000", Now, out var failure));
        Assert.Equal("OTP_INVALID", failure);
        Assert.True(service.TryVerify(challenge, TestCode, Now, out failure));
        Assert.Null(failure);
        Assert.False(service.TryVerify(challenge, TestCode, Now, out failure));
        Assert.Equal("OTP_ALREADY_USED", failure);
    }

    [Theory]
    [InlineData("Production", true)]
    [InlineData("Staging", true)]
    [InlineData("Testing", true)]
    [InlineData("QA", false)]
    public void QaOverride_IsUnavailableInOtherEnvironmentsOrWhenDisabled(string environment, bool enabled)
    {
        var service = CreateService(environment, enabled);
        var issue = service.Issue(TestTarget);
        Assert.False(issue.CodeHash.StartsWith("QA:v1:", StringComparison.Ordinal));
        Assert.Null(issue.DevOnlyOtpHint);

        // A previously-issued QA challenge must not work outside QA (or when disabled).
        var carriedChallenge = CreateQaChallenge();
        Assert.False(service.TryVerify(carriedChallenge, TestCode, Now, out var failure));
        Assert.Equal("OTP_INVALID", failure);
    }

    [Theory]
    [InlineData("+919000000098")]
    [InlineData("9000000099")]
    [InlineData("+9190000000990")]
    [InlineData("test@example.invalid")]
    public void OtherTargets_DoNotGetQaOverride(string otherTarget)
    {
        var service = CreateService("QA");
        Assert.False(service.Issue(otherTarget).CodeHash.StartsWith("QA:v1:", StringComparison.Ordinal));
        var qaMarker = service.Issue(TestTarget).CodeHash;
        var copiedChallenge = OtpChallenge.Create(otherTarget, "sms", qaMarker, Now, TimeSpan.FromMinutes(5));
        Assert.False(service.TryVerify(copiedChallenge, TestCode, Now, out var failure));
        Assert.Equal("OTP_INVALID", failure);
    }

    [Fact]
    public void MultipleQaTargets_AuthenticateIndependently_WithoutBroadeningScope()
    {
        const string reviewer = "+919000000010";
        const string buyer = "+919000000003";
        const string unrelated = "+919000000097";
        var service = CreateService("QA", target: $"{TestTarget}, {reviewer},{buyer}");

        foreach (var target in new[] { TestTarget, reviewer, buyer })
        {
            var issue = service.Issue(target);
            Assert.StartsWith("QA:v1:", issue.CodeHash);
            Assert.Null(issue.DevOnlyOtpHint);
            var challenge = OtpChallenge.Create(target, "sms", issue.CodeHash, Now, TimeSpan.FromMinutes(5));
            Assert.True(service.TryVerify(challenge, TestCode, Now, out _));
            Assert.False(service.TryVerify(challenge, TestCode, Now, out var failure));
            Assert.Equal("OTP_ALREADY_USED", failure);
        }

        Assert.False(service.Issue(unrelated).CodeHash.StartsWith("QA:v1:", StringComparison.Ordinal));
        var marker = service.Issue(TestTarget).CodeHash;
        Assert.False(service.TryVerify(OtpChallenge.Create(unrelated, "sms", marker, Now, TimeSpan.FromMinutes(5)),
            TestCode, Now, out var rejected));
        Assert.Equal("OTP_INVALID", rejected);
    }

    [Fact]
    public void RemovingQaTarget_InvalidatesPreviouslyIssuedChallenge()
    {
        const string reviewer = "+919000000010";
        var oldService = CreateService("QA", target: $"{TestTarget},{reviewer}");
        var challenge = OtpChallenge.Create(reviewer, "sms", oldService.Issue(reviewer).CodeHash, Now, TimeSpan.FromMinutes(5));
        Assert.False(CreateService("QA", target: TestTarget).TryVerify(challenge, TestCode, Now, out var failure));
        Assert.Equal("OTP_INVALID", failure);
    }

    [Theory]
    [InlineData("+919000000099,")]
    [InlineData(",+919000000099")]
    [InlineData("+919000000099,,+919000000010")]
    [InlineData("+919000000099,any")]
    [InlineData("+919000000099,+919000000099")]
    public void MalformedOrDuplicateTargetLists_FailClosed(string targets)
    {
        Assert.Throws<InvalidOperationException>(() => CreateService("QA", target: targets));
    }

    [Fact]
    public void MultipleQaTargets_AreIgnoredOutsideQa()
    {
        var service = CreateService("Production", target: $"{TestTarget},+919000000010");
        Assert.False(service.Issue(TestTarget).CodeHash.StartsWith("QA:v1:", StringComparison.Ordinal));
        Assert.False(service.Issue("+919000000010").CodeHash.StartsWith("QA:v1:", StringComparison.Ordinal));
    }

    [Fact]
    public void Development_RetainsExistingTestHint_AndCannotVerifyQaChallenge()
    {
        var service = CreateService("Development");
        Assert.Equal("123456", service.Issue(TestTarget).DevOnlyOtpHint);
        Assert.False(service.TryVerify(CreateQaChallenge(), TestCode, Now, out _));
    }

    [Fact]
    public void QaChallenge_StillEnforcesExpirationAndAttemptLimit()
    {
        var service = CreateService("QA");
        Assert.False(service.TryVerify(CreateQaChallenge(), TestCode, Now.AddMinutes(6), out var failure));
        Assert.Equal("OTP_EXPIRED", failure);

        var challenge = CreateQaChallenge();
        for (var i = 0; i < 5; i++)
            Assert.False(service.TryVerify(challenge, "000000", Now, out _));
        Assert.False(service.TryVerify(challenge, TestCode, Now, out failure));
        Assert.Equal("OTP_MAX_ATTEMPTS", failure);
    }

    [Theory]
    [InlineData("qa@example.invalid", TestCode)]
    [InlineData(TestTarget, "ABCDE1")]
    [InlineData(TestTarget, "12345")]
    [InlineData(TestTarget, null)]
    [InlineData(null, TestCode)]
    public void InvalidEnabledQaConfig_FailsClosed(string? target, string? code)
    {
        var error = Assert.Throws<InvalidOperationException>(() => CreateService("QA", true, target, code));
        Assert.DoesNotContain(TestCode, error.Message);
    }

    private static OtpChallenge CreateQaChallenge() =>
        OtpChallenge.Create(TestTarget, "sms", CreateService("QA").Issue(TestTarget).CodeHash, Now, TimeSpan.FromMinutes(5));

    private static OtpChallengeCodeService CreateService(string environment, bool enabled = true, string? target = TestTarget, string? code = TestCode)
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Security:QaOtp:Enabled"] = enabled.ToString(),
            ["Security:QaOtp:Target"] = target,
            ["Security:QaOtp:Code"] = code
        }).Build();
        return new OtpChallengeCodeService(new TestEnvironment { EnvironmentName = environment }, config);
    }

    private sealed class TestEnvironment : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = "QA";
        public string ApplicationName { get; set; } = "JioGhar.Api";
        public string ContentRootPath { get; set; } = ".";
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }
}
