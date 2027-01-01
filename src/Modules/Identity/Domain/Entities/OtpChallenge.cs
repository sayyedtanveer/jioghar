using JioGhar.SharedKernel;

namespace JioGhar.Modules.Identity.Domain;

public sealed class OtpChallenge : Entity<Guid>
{
    public string NormalizedTarget { get; private set; } = string.Empty;
    public string Channel { get; private set; } = "sms";
    public string CodeHash { get; private set; } = string.Empty;
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public int Attempts { get; private set; }
    public DateTimeOffset? VerifiedAtUtc { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; private set; }

    private OtpChallenge() { }

    public static OtpChallenge Create(string normalizedTarget, string channel, string codeHash, DateTimeOffset nowUtc, TimeSpan ttl)
    {
        return new OtpChallenge
        {
            Id = Guid.NewGuid(),
            NormalizedTarget = normalizedTarget.Trim(),
            Channel = channel.Trim().ToLowerInvariant(),
            CodeHash = codeHash,
            CreatedAtUtc = nowUtc,
            ExpiresAtUtc = nowUtc.Add(ttl)
        };
    }

    public bool TryVerify(string candidateHash, DateTimeOffset nowUtc, out string? failureCode)
    {
        if (VerifiedAtUtc is not null)
        {
            failureCode = "OTP_ALREADY_USED";
            return false;
        }
        if (nowUtc > ExpiresAtUtc)
        {
            failureCode = "OTP_EXPIRED";
            return false;
        }
        if (Attempts >= 5)
        {
            failureCode = "OTP_MAX_ATTEMPTS";
            return false;
        }

        Attempts++;
        if (!string.Equals(CodeHash, candidateHash, StringComparison.Ordinal))
        {
            failureCode = "OTP_INVALID";
            return false;
        }

        VerifiedAtUtc = nowUtc;
        failureCode = null;
        return true;
    }
}
