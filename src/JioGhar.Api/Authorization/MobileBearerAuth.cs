using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

namespace JioGhar.Api.Authorization;

public static class MobileTokenSigner
{
    public sealed record TokenPayload(Guid UserId, string FullName, string[] Roles, long ExpUnixSeconds);

    public static string IssueAccessToken(Guid userId, string fullName, string[] roles, string signingKey, DateTimeOffset nowUtc, int ttlSeconds = 900)
    {
        var payload = new TokenPayload(userId, fullName, roles, nowUtc.AddSeconds(ttlSeconds).ToUnixTimeSeconds());
        var payloadBytes = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(payload));
        var payloadB64 = Base64UrlEncode(payloadBytes);
        var sig = ComputeHmac(payloadB64, signingKey);
        return $"{payloadB64}.{sig}";
    }

    public static bool TryValidateAccessToken(string token, string signingKey, DateTimeOffset nowUtc, out TokenPayload? payload)
    {
        payload = null;
        var parts = token.Split('.');
        if (parts.Length != 2) return false;

        var expectedSig = ComputeHmac(parts[0], signingKey);
        var sigBytes = Encoding.UTF8.GetBytes(parts[1]);
        var expectedBytes = Encoding.UTF8.GetBytes(expectedSig);
        if (sigBytes.Length != expectedBytes.Length || !CryptographicOperations.FixedTimeEquals(sigBytes, expectedBytes))
            return false;

        try
        {
            var json = Encoding.UTF8.GetString(Base64UrlDecode(parts[0]));
            var parsed = JsonSerializer.Deserialize<TokenPayload>(json);
            if (parsed is null || parsed.ExpUnixSeconds < nowUtc.ToUnixTimeSeconds())
                return false;

            payload = parsed;
            return true;
        }
        catch
        {
            return false;
        }
    }

    private static string ComputeHmac(string data, string key)
    {
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(key));
        return Base64UrlEncode(hmac.ComputeHash(Encoding.UTF8.GetBytes(data)));
    }

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static byte[] Base64UrlDecode(string s)
    {
        var padded = s.Replace('-', '+').Replace('_', '/');
        switch (padded.Length % 4)
        {
            case 2: padded += "=="; break;
            case 3: padded += "="; break;
        }
        return Convert.FromBase64String(padded);
    }
}

public sealed class JioGharBearerAuthHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder,
    IConfiguration configuration)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "JioGharBearer";

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var authHeader = Request.Headers.Authorization.FirstOrDefault();
        if (string.IsNullOrWhiteSpace(authHeader) || !authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            return Task.FromResult(AuthenticateResult.NoResult());

        var token = authHeader["Bearer ".Length..].Trim();
        var signingKey = configuration["Security:MobileTokenSigningKey"]
            ?? "dev-only-jioghar-mobile-signing-key-change-in-prod-32chars!";

        if (!MobileTokenSigner.TryValidateAccessToken(token, signingKey, DateTimeOffset.UtcNow, out var payload) || payload is null)
            return Task.FromResult(AuthenticateResult.Fail("Invalid or expired mobile bearer token."));

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, payload.UserId.ToString()),
            new(ClaimTypes.Name, payload.FullName)
        };
        foreach (var r in payload.Roles)
            claims.Add(new Claim(ClaimTypes.Role, r));

        var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, SchemeName));
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(principal, SchemeName)));
    }
}
