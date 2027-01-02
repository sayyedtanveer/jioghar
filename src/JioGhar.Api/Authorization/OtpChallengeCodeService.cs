using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using JioGhar.Modules.Identity.Domain;

namespace JioGhar.Api.Authorization;

/// <summary>
/// Issues ordinary OTP challenges and an explicitly allowlisted QA-only challenge.
/// QA codes are supplied by secret configuration and are never stored or returned.
/// </summary>
public sealed class OtpChallengeCodeService
{
    private const string QaChallengePrefix = "QA:v1:";
    private readonly bool _development;
    private readonly HashSet<string> _qaTargets = new(StringComparer.Ordinal);
    private readonly byte[]? _qaCode;

    public OtpChallengeCodeService(IHostEnvironment environment, IConfiguration configuration)
    {
        _development = environment.IsDevelopment();

        // Ignore QA configuration in every other environment, including Production.
        // QA is an explicit deployment environment, not Development or Staging.
        if (!environment.IsEnvironment("QA") || !configuration.GetValue<bool>("Security:QaOtp:Enabled"))
            return;

        // Retain the existing configuration key and legacy single-target format.
        // Explicit comma-separated targets allow independent test accounts to
        // exercise maker/checker workflows without changing OTP configuration.
        var targets = configuration["Security:QaOtp:Target"]?.Split(',', StringSplitOptions.TrimEntries);
        var code = configuration["Security:QaOtp:Code"];
        if (targets is null || targets.Length is < 1 or > 10 ||
            targets.Any(target => !IsIndianMobile(target)) ||
            targets.Distinct(StringComparer.Ordinal).Count() != targets.Length ||
            code is null || code.Length != 6 || !code.All(char.IsAsciiDigit))
            throw new InvalidOperationException("QA OTP is enabled but its configuration is invalid. Set one to ten distinct exact mobile targets and a six-digit secret.");

        _qaTargets.UnionWith(targets);
        _qaCode = Encoding.UTF8.GetBytes(code);
    }

    public (string CodeHash, string? DevOnlyOtpHint) Issue(string normalizedTarget)
    {
        if (IsQaTarget(normalizedTarget))
        {
            // A random challenge marker avoids persisting a brute-forceable hash of
            // the long-lived QA OTP. Verification matches the configured secret
            // first, then uses the unchanged domain attempt/expiry/replay checks.
            return (QaChallengePrefix + Convert.ToHexString(RandomNumberGenerator.GetBytes(32)), null);
        }

        var code = _development ? "123456" : RandomNumberGenerator.GetInt32(100000, 999999).ToString(CultureInfo.InvariantCulture);
        return (HashCode(code), _development ? code : null);
    }

    public bool TryVerify(OtpChallenge challenge, string candidateCode, DateTimeOffset nowUtc, out string? failureCode)
    {
        var code = candidateCode.Trim();
        if (!challenge.CodeHash.StartsWith(QaChallengePrefix, StringComparison.Ordinal))
            return challenge.TryVerify(HashCode(code), nowUtc, out failureCode);

        // A QA challenge must fail in Production, even if a QA challenge record
        // were accidentally carried into a deployment's database.
        var matches = IsQaTarget(challenge.NormalizedTarget) && _qaCode is not null &&
            CryptographicOperations.FixedTimeEquals(_qaCode, Encoding.UTF8.GetBytes(code));
        return challenge.TryVerify(matches ? challenge.CodeHash : string.Empty, nowUtc, out failureCode);
    }

    private bool IsQaTarget(string normalizedTarget) =>
        _qaTargets.Contains(normalizedTarget);

    private static bool IsIndianMobile(string? target)
    {
        if (target is null) return false;
        var nationalNumber = target.StartsWith("+91", StringComparison.Ordinal) ? target[3..] : target;
        return nationalNumber.Length == 10 && nationalNumber[0] is >= '6' and <= '9' && nationalNumber.All(char.IsAsciiDigit);
    }

    private static string HashCode(string raw) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw)));
}
