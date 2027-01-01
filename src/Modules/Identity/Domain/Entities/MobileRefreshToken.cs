using JioGhar.SharedKernel;

namespace JioGhar.Modules.Identity.Domain;

/// <summary>
/// Server-side hashed rotating refresh token for React Native public client (BRD V3.0 V3-06 / ADR-006).
/// </summary>
public sealed class MobileRefreshToken : Entity<Guid>
{
    public Guid UserId { get; private set; }
    public Guid TokenFamilyId { get; private set; }
    public string TokenHash { get; private set; } = string.Empty;
    public string DeviceLabel { get; private set; } = string.Empty;
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; private set; }
    public DateTimeOffset? UsedAtUtc { get; private set; }
    public DateTimeOffset? RevokedAtUtc { get; private set; }

    private MobileRefreshToken() { }

    public static MobileRefreshToken Issue(
        Guid userId,
        Guid tokenFamilyId,
        string tokenHash,
        string deviceLabel,
        DateTimeOffset nowUtc,
        TimeSpan ttl)
    {
        return new MobileRefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TokenFamilyId = tokenFamilyId,
            TokenHash = tokenHash,
            DeviceLabel = string.IsNullOrWhiteSpace(deviceLabel) ? "mobile" : deviceLabel.Trim(),
            CreatedAtUtc = nowUtc,
            ExpiresAtUtc = nowUtc.Add(ttl)
        };
    }

    public bool IsReplayDetected => UsedAtUtc is not null || RevokedAtUtc is not null;

    public bool TryConsume(DateTimeOffset nowUtc, out string? errorCode)
    {
        if (IsReplayDetected)
        {
            errorCode = "REFRESH_TOKEN_REUSED_OR_REVOKED";
            return false;
        }
        if (nowUtc > ExpiresAtUtc)
        {
            errorCode = "REFRESH_TOKEN_EXPIRED";
            return false;
        }

        UsedAtUtc = nowUtc;
        errorCode = null;
        return true;
    }

    public void Revoke(DateTimeOffset nowUtc)
    {
        RevokedAtUtc ??= nowUtc;
    }
}
