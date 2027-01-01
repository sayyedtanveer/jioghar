using FluentAssertions;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Identity.Domain;
using JioGhar.SharedKernel;
using Xunit;

namespace JioGhar.UnitTests;

public sealed class Phase1ComplianceAndAuthTests
{
    [Fact]
    public void CompanyComplianceItem_Should_Require_Evidence_Before_Verify_And_Check_Expiry()
    {
        var item = CompanyComplianceItem.Create(
            ComplianceDocumentKind.CompanyReraCertificate,
            "JioGhar Realty Pvt Ltd",
            "A51900000001",
            "Mumbai",
            new DateOnly(2026, 1, 1),
            new DateOnly(2027, 12, 31),
            isMandatoryForPaidTransactions: true);

        var verifyWithoutEvidence = () => item.Verify(Guid.NewGuid(), DateTimeOffset.UtcNow, new DateOnly(2026, 12, 29));
        verifyWithoutEvidence.Should().Throw<BusinessRuleValidationException>()
            .Which.Code.Should().Be("COMPLIANCE_EVIDENCE_REQUIRED");

        item.AttachEvidence("vault://compliance/rera-cert-v1.pdf");
        item.Verify(Guid.NewGuid(), DateTimeOffset.UtcNow, new DateOnly(2026, 12, 29));
        item.IsCurrentlyValid(new DateOnly(2026, 12, 29)).Should().BeTrue();
        item.IsCurrentlyValid(new DateOnly(2028, 1, 1)).Should().BeFalse();
    }

    [Fact]
    public void MarketingClaimsPolicy_Should_Flag_Prohibited_Phrases()
    {
        MarketingClaimsPolicy.CheckViolations("Direct owner-buyer connection, registered real estate agent.")
            .Should().BeEmpty();

        MarketingClaimsPolicy.CheckViolations("100% No Brokerage and Clear Title Guaranteed!")
            .Should().Contain(["no brokerage", "clear title guaranteed"]);
    }

    [Fact]
    public void OtpChallenge_Should_Enforce_Expiry_And_Single_Use()
    {
        var now = DateTimeOffset.UtcNow;
        var challenge = OtpChallenge.Create("+919820012345", "sms", "HASH123", now, TimeSpan.FromMinutes(5));

        challenge.TryVerify("WRONG", now.AddMinutes(1), out var err1).Should().BeFalse();
        err1.Should().Be("OTP_INVALID");

        challenge.TryVerify("HASH123", now.AddMinutes(6), out var err2).Should().BeFalse();
        err2.Should().Be("OTP_EXPIRED");

        challenge.TryVerify("HASH123", now.AddMinutes(2), out var err3).Should().BeTrue();
        err3.Should().BeNull();

        challenge.TryVerify("HASH123", now.AddMinutes(2), out var err4).Should().BeFalse();
        err4.Should().Be("OTP_ALREADY_USED");
    }

    [Fact]
    public void MobileRefreshToken_Should_Detect_Replay_And_Support_Revocation()
    {
        var now = DateTimeOffset.UtcNow;
        var token = MobileRefreshToken.Issue(Guid.NewGuid(), Guid.NewGuid(), "HASH_A", "android-pixel", now, TimeSpan.FromDays(30));

        token.TryConsume(now.AddMinutes(5), out var err1).Should().BeTrue();
        err1.Should().BeNull();

        token.TryConsume(now.AddMinutes(6), out var err2).Should().BeFalse();
        err2.Should().Be("REFRESH_TOKEN_REUSED_OR_REVOKED");
        token.IsReplayDetected.Should().BeTrue();
    }
}
