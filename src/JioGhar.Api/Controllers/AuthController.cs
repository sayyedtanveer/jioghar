using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record OtpChallengeRequest(string MobileOrEmail, string Channel = "sms");
public sealed record OtpChallengeResponse(Guid ChallengeId, string MaskedTarget, DateTimeOffset ExpiresAtUtc, string? DevOnlyOtpHint);
public sealed record OtpVerifyRequest(Guid ChallengeId, string Code, string? FullName, bool AdultDeclared);
public sealed record RecordConsentRequest(string Purpose, string PolicyVersion, bool Granted);

[ApiController]
[Route("api/v1/auth")]
public sealed class AuthController(
    IdentityDbContext db,
    IDateTimeProvider dateTimeProvider,
    ICurrentUser currentUser,
    IHostEnvironment environment) : ControllerBase
{
    [HttpPost("otp/challenge")]
    [AllowAnonymous]
    public async Task<ActionResult<OtpChallengeResponse>> Challenge([FromBody] OtpChallengeRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.MobileOrEmail))
            return BadRequest(new ProblemDetails { Title = "Target is required", Status = 400 });

        var target = request.MobileOrEmail.Trim();
        var code = environment.IsDevelopment() ? "123456" : RandomNumberGenerator.GetInt32(100000, 999999).ToString();
        var hash = HashCode(code);

        var challenge = OtpChallenge.Create(target, request.Channel, hash, dateTimeProvider.UtcNow, TimeSpan.FromMinutes(5));
        db.OtpChallenges.Add(challenge);
        await db.SaveChangesAsync(ct);

        var masked = target.Length > 4 ? $"******{target[^4..]}" : "****";
        return Accepted(new OtpChallengeResponse(
            challenge.Id,
            masked,
            challenge.ExpiresAtUtc,
            environment.IsDevelopment() ? code : null));
    }

    [HttpPost("otp/verify")]
    [AllowAnonymous]
    public async Task<IActionResult> Verify([FromBody] OtpVerifyRequest request, CancellationToken ct)
    {
        var challenge = await db.OtpChallenges.FirstOrDefaultAsync(c => c.Id == request.ChallengeId, ct);
        if (challenge is null)
            return NotFound(new ProblemDetails { Title = "Challenge not found", Status = 404 });

        if (!challenge.TryVerify(HashCode(request.Code.Trim()), dateTimeProvider.UtcNow, out var failureCode))
        {
            await db.SaveChangesAsync(ct);
            return BadRequest(new ProblemDetails
            {
                Title = "OTP verification failed",
                Status = 400,
                Detail = failureCode
            });
        }

        var user = await db.Users
            .Include(u => u.RoleGrants)
            .FirstOrDefaultAsync(u => u.NormalizedMobile == challenge.NormalizedTarget, ct);

        if (user is null)
        {
            user = UserAccount.Register(
                challenge.NormalizedTarget,
                string.IsNullOrWhiteSpace(request.FullName) ? "JioGhar User" : request.FullName,
                request.AdultDeclared);
            db.Users.Add(user);
        }

        db.AuditEvents.Add(new AuditEvent(
            user.Id,
            "AUTH_LOGIN_OTP",
            "UserAccount",
            user.Id.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier,
            "Authenticated via OTP challenge.",
            dateTimeProvider.UtcNow));

        await db.SaveChangesAsync(ct);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Name, user.FullName)
        };
        foreach (var role in user.RoleGrants.Where(r => r.RevokedAtUtc is null))
        {
            claims.Add(new Claim(ClaimTypes.Role, role.Role));
        }

        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity));

        return Ok(new
        {
            user.Id,
            user.FullName,
            Roles = user.RoleGrants.Where(r => r.RevokedAtUtc is null).Select(r => r.Role).ToArray()
        });
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return NoContent();
    }

    [HttpGet("csrf")]
    [AllowAnonymous]
    public IActionResult GetCsrf([FromServices] IAntiforgery antiforgery)
    {
        var tokens = antiforgery.GetAndStoreTokens(HttpContext);
        return Ok(new { tokens.HeaderName, tokens.RequestToken });
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var user = await db.Users.AsNoTracking()
            .Include(u => u.RoleGrants)
            .FirstOrDefaultAsync(u => u.Id == currentUser.UserId.Value, ct);
        if (user is null) return Unauthorized();

        return Ok(new
        {
            UserId = user.Id,
            user.FullName,
            AccountStatus = user.Status.ToString(),
            Roles = user.RoleGrants.Where(r => r.RevokedAtUtc is null).Select(r => r.Role).ToArray(),
            currentUser.IsAuthenticated
        });
    }

    [HttpPost("consents")]
    [Authorize]
    public async Task<IActionResult> RecordConsent([FromBody] RecordConsentRequest request, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == currentUser.UserId, ct);
        if (user is null) return NotFound();

        user.RecordConsent(request.Purpose, request.PolicyVersion, request.Granted, dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static string HashCode(string raw) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw)));
}
