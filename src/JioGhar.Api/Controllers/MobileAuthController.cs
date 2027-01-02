using System.Security.Cryptography;
using System.Text;
using JioGhar.Api.Authorization;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record MobileOtpVerifyRequest(Guid ChallengeId, string Code, string? FullName, bool AdultDeclared, string DeviceLabel = "mobile");
public sealed record MobileRefreshRequest(string RefreshToken);
public sealed record MobileAuthTokenResponse(
    string AccessToken,
    int ExpiresInSeconds,
    string RefreshToken,
    Guid UserId,
    string FullName,
    string[] Roles);

[ApiController]
[Route("api/v1/auth/mobile")]
public sealed class MobileAuthController(
    IdentityDbContext db,
    IDateTimeProvider dateTimeProvider,
    IConfiguration configuration,
    OtpChallengeCodeService otpCodes) : ControllerBase
{
    [HttpPost("otp/verify")]
    [AllowAnonymous]
    public async Task<ActionResult<MobileAuthTokenResponse>> Verify([FromBody] MobileOtpVerifyRequest req, CancellationToken ct)
    {
        var challenge = await db.OtpChallenges.FirstOrDefaultAsync(c => c.Id == req.ChallengeId, ct);
        if (challenge is null) return NotFound(new ProblemDetails { Title = "Challenge not found", Status = 404 });

        if (!otpCodes.TryVerify(challenge, req.Code, dateTimeProvider.UtcNow, out var failureCode))
        {
            await db.SaveChangesAsync(ct);
            return BadRequest(new ProblemDetails { Title = "OTP verification failed", Status = 400, Detail = failureCode });
        }

        var user = await db.Users.Include(u => u.RoleGrants)
            .FirstOrDefaultAsync(u => u.NormalizedMobile == challenge.NormalizedTarget, ct);
        if (user is null)
        {
            user = UserAccount.Register(
                challenge.NormalizedTarget,
                string.IsNullOrWhiteSpace(req.FullName) ? "JioGhar User" : req.FullName,
                req.AdultDeclared);
            db.Users.Add(user);
        }

        var rawRefresh = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));
        var refreshEntity = MobileRefreshToken.Issue(
            user.Id,
            Guid.NewGuid(),
            Sha256Hex(rawRefresh),
            req.DeviceLabel,
            dateTimeProvider.UtcNow,
            TimeSpan.FromDays(30));

        db.MobileRefreshTokens.Add(refreshEntity);
        db.AuditEvents.Add(new AuditEvent(
            user.Id, "MOBILE_AUTH_LOGIN", "UserAccount", user.Id.ToString(),
            HttpContext.TraceIdentifier, "Authenticated native mobile session.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);

        var roles = user.RoleGrants.Where(r => r.RevokedAtUtc is null).Select(r => r.Role).ToArray();
        var signingKey = configuration["Security:MobileTokenSigningKey"]
            ?? "dev-only-jioghar-mobile-signing-key-change-in-prod-32chars!";
        var accessToken = JioGhar.Api.Authorization.MobileTokenSigner.IssueAccessToken(
            user.Id, user.FullName, roles, signingKey, dateTimeProvider.UtcNow, 900);
        return Ok(new MobileAuthTokenResponse(accessToken, 900, rawRefresh, user.Id, user.FullName, roles));
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<ActionResult<MobileAuthTokenResponse>> Refresh([FromBody] MobileRefreshRequest req, CancellationToken ct)
    {
        var hash = Sha256Hex(req.RefreshToken);
        var token = await db.MobileRefreshTokens.FirstOrDefaultAsync(t => t.TokenHash == hash, ct);
        if (token is null) return Unauthorized();

        var now = dateTimeProvider.UtcNow;
        if (!token.TryConsume(now, out var errorCode))
        {
            // Replay or revoked token detected -> revoke entire token family (V3-06)
            var familyTokens = await db.MobileRefreshTokens
                .Where(t => t.TokenFamilyId == token.TokenFamilyId && t.RevokedAtUtc == null)
                .ToListAsync(ct);
            foreach (var ft in familyTokens) ft.Revoke(now);
            await db.SaveChangesAsync(ct);

            return Unauthorized(new ProblemDetails { Title = "Session revoked", Status = 401, Detail = errorCode });
        }

        var user = await db.Users.Include(u => u.RoleGrants).FirstOrDefaultAsync(u => u.Id == token.UserId, ct);
        if (user is null || user.Status != AccountStatus.Active) return Unauthorized();

        var nextRaw = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));
        var nextEntity = MobileRefreshToken.Issue(
            user.Id, token.TokenFamilyId, Sha256Hex(nextRaw), token.DeviceLabel, now, TimeSpan.FromDays(30));
        db.MobileRefreshTokens.Add(nextEntity);
        await db.SaveChangesAsync(ct);

        var roles = user.RoleGrants.Where(r => r.RevokedAtUtc is null).Select(r => r.Role).ToArray();
        var signingKey = configuration["Security:MobileTokenSigningKey"]
            ?? "dev-only-jioghar-mobile-signing-key-change-in-prod-32chars!";
        var accessToken = JioGhar.Api.Authorization.MobileTokenSigner.IssueAccessToken(
            user.Id, user.FullName, roles, signingKey, now, 900);
        return Ok(new MobileAuthTokenResponse(accessToken, 900, nextRaw, user.Id, user.FullName, roles));
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout([FromBody] MobileRefreshRequest req, CancellationToken ct)
    {
        var hash = Sha256Hex(req.RefreshToken);
        var token = await db.MobileRefreshTokens.FirstOrDefaultAsync(t => t.TokenHash == hash, ct);
        if (token is not null)
        {
            var now = dateTimeProvider.UtcNow;
            var family = await db.MobileRefreshTokens
                .Where(t => t.TokenFamilyId == token.TokenFamilyId && t.RevokedAtUtc == null)
                .ToListAsync(ct);
            foreach (var ft in family) ft.Revoke(now);
            await db.SaveChangesAsync(ct);
        }
        return NoContent();
    }

    private static string Sha256Hex(string raw) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw)));
}
