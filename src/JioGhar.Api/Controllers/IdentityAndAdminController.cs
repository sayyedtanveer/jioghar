using JioGhar.Application.Abstractions;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateAdminUserRequest(string Mobile, string FullName, string? Email, string Role, string? ServiceZoneCode, string PreferredLanguage = "en");
public sealed record UpdateAdminUserRequest(string FullName, string? Email, string PreferredLanguage = "en");
public sealed record GrantRoleRequest(string Role, string? ServiceZoneCode);
public sealed record RestrictUserRequest(string Reason);
public sealed record DeletionRequestPayload(string Reason);
public sealed record UpdateProfilePayload(string FullName, string PreferredLanguage);
public sealed record UpdateLanguagePayload(string PreferredLanguage);

[ApiController]
[Route("api/v1/identity")]
public sealed class IdentityProfileController(
    IdentityDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("profile")]
    [Authorize]
    public async Task<IActionResult> GetProfile(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var user = await db.Users.AsNoTracking()
            .Include(u => u.RoleGrants)
            .Include(u => u.Consents)
            .FirstOrDefaultAsync(u => u.Id == currentUser.UserId.Value, ct);
        if (user is null) return NotFound();

        return Ok(new
        {
            user.Id,
            user.FullName,
            MaskedMobile = user.NormalizedMobile.Length > 4 ? $"******{user.NormalizedMobile[^4..]}" : "****",
            user.PreferredLanguage,
            Status = user.Status.ToString(),
            Roles = user.RoleGrants.Where(r => r.RevokedAtUtc is null).Select(r => r.Role).ToArray(),
            Consents = user.Consents.Select(c => new { c.Purpose, c.PolicyVersion, c.Granted, c.RecordedAtUtc })
        });
    }

    [HttpPut("profile")]
    [Authorize]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfilePayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == currentUser.UserId.Value, ct);
        if (user is null) return NotFound();

        user.UpdateProfile(req.FullName, LocalizationCatalog.NormalizeLanguage(req.PreferredLanguage));
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("language")]
    [Authorize]
    public async Task<IActionResult> GetLanguage(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == currentUser.UserId.Value, ct);
        if (user is null) return NotFound();
        return Ok(new
        {
            PreferredLanguage = LocalizationCatalog.NormalizeLanguage(user.PreferredLanguage),
            SupportedLanguages = LocalizationCatalog.SupportedLanguages,
            FallbackLanguage = "en"
        });
    }

    [HttpPut("language")]
    [Authorize]
    public async Task<IActionResult> UpdateLanguage([FromBody] UpdateLanguagePayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == currentUser.UserId.Value, ct);
        if (user is null) return NotFound();

        var normalized = LocalizationCatalog.NormalizeLanguage(req.PreferredLanguage);
        user.UpdateProfile(user.FullName, normalized);
        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "USER_LANGUAGE_UPDATED", "UserAccount", user.Id.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, $"PreferredLanguage={normalized}", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return Ok(new { PreferredLanguage = normalized, SupportedLanguages = LocalizationCatalog.SupportedLanguages });
    }

    [HttpPost("deletion-request")]
    [Authorize]
    public async Task<IActionResult> RequestDeletion([FromBody] DeletionRequestPayload req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var dr = AccountDeletionRequest.Submit(currentUser.UserId.Value, req.Reason, dateTimeProvider.UtcNow);
        db.AccountDeletionRequests.Add(dr);
        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId.Value, "PRIVACY_DELETION_REQUEST", "AccountDeletionRequest", dr.Id.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, "Submitted account deletion request.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);

        return Accepted(new { dr.Id, Status = dr.Status.ToString(), dr.DueAtUtc });
    }
}

[ApiController]
[Route("api/v1/admin")]
public sealed class AdminGovernanceController(
    IdentityDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost("users/{userId:guid}/roles")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> GrantRole(Guid userId, [FromBody] GrantRoleRequest req, CancellationToken ct)
    {
        var user = await db.Users.Include(u => u.RoleGrants).FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null) return NotFound();

        user.GrantRole(req.Role, req.ServiceZoneCode);
        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ROLE_GRANTED", "UserAccount", userId.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, $"Granted role {req.Role}.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("users/{userId:guid}/restrict")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> RestrictUser(Guid userId, [FromBody] RestrictUserRequest req, CancellationToken ct)
    {
        var restriction = AccountRestriction.Apply(userId, req.Reason, currentUser.UserId ?? Guid.Empty, dateTimeProvider.UtcNow);
        db.AccountRestrictions.Add(restriction);

        // Immediately revoke active mobile refresh tokens (BFR-056)
        var tokens = await db.MobileRefreshTokens.Where(t => t.UserId == userId && t.RevokedAtUtc == null).ToListAsync(ct);
        foreach (var t in tokens) t.Revoke(dateTimeProvider.UtcNow);

        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ACCOUNT_RESTRICTED", "UserAccount", userId.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, "Restricted account and revoked active sessions.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("audit")]
    [Authorize(Roles = "Administrator,OperationsManager,LegalReviewer")]
    public async Task<IActionResult> GetAuditEvents(
        [FromQuery] string? eventType = null,
        [FromQuery] Guid? actorUserId = null,
        [FromQuery] DateTimeOffset? fromUtc = null,
        [FromQuery] DateTimeOffset? toUtc = null,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        var size = Math.Clamp(limit, 1, 100);
        var q = db.AuditEvents.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(eventType)) q = q.Where(e => e.Action == eventType.Trim());
        if (actorUserId.HasValue) q = q.Where(e => e.ActorUserId == actorUserId.Value);
        if (fromUtc.HasValue) q = q.Where(e => e.OccurredAtUtc >= fromUtc.Value.ToUniversalTime());
        if (toUtc.HasValue) q = q.Where(e => e.OccurredAtUtc <= toUtc.Value.ToUniversalTime());

        var events = await q
            .OrderByDescending(e => e.OccurredAtUtc)
            .Skip((page - 1) * size)
            .Take(size)
            .ToListAsync(ct);
        return Ok(events);
    }

    [HttpGet("restrictions")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ListRestrictions([FromQuery] bool activeOnly = true, CancellationToken ct = default)
    {
        var q = db.AccountRestrictions.AsNoTracking().AsQueryable();
        if (activeOnly) q = q.Where(r => r.LiftedAtUtc == null);
        var items = await q.OrderByDescending(r => r.RestrictedAtUtc).Take(100).ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("users/{userId:guid}/restrictions/{restrictionId:guid}/lift")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> LiftRestriction(Guid userId, Guid restrictionId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var restriction = await db.AccountRestrictions.FirstOrDefaultAsync(r => r.Id == restrictionId && r.UserId == userId, ct);
        if (restriction is null) return NotFound();
        if (restriction.RestrictedByUserId == currentUser.UserId.Value && restriction.RestrictedByUserId != Guid.Empty)
            return Forbid();

        restriction.Lift(currentUser.UserId.Value, dateTimeProvider.UtcNow);
        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ACCOUNT_RESTRICTION_LIFTED", "UserAccount", userId.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, $"Lifted restriction {restrictionId}.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return Ok(new { restriction.Id, restriction.LiftedAtUtc });
    }

    [HttpPost("users/{userId:guid}/revoke-sessions")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> RevokeSessions(Guid userId, CancellationToken ct)
    {
        var tokens = await db.MobileRefreshTokens.Where(t => t.UserId == userId && t.RevokedAtUtc == null).ToListAsync(ct);
        foreach (var t in tokens) t.Revoke(dateTimeProvider.UtcNow);

        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "USER_SESSIONS_REVOKED", "UserAccount", userId.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, $"Revoked {tokens.Count} active mobile refresh tokens.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return Ok(new { UserId = userId, RevokedTokenCount = tokens.Count });
    }

    [HttpPost("privacy/deletion-requests/{id:guid}/decision")]
    [Authorize(Roles = "Administrator,LegalReviewer")]
    public async Task<IActionResult> DecideDeletionRequest(Guid id, [FromQuery] DeletionRequestStatus status, [FromQuery] string? explanation, CancellationToken ct)
    {
        var req = await db.AccountDeletionRequests.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (req is null) return NotFound();
        req.Decide(status, explanation);
        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "PRIVACY_DELETION_DECIDED", "AccountDeletionRequest", id.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, $"Decision={status}: {explanation}", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return Ok(new { req.Id, Status = req.Status.ToString(), req.RetentionExplanation });
    }

    [HttpGet("deletion-requests")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetDeletionRequests(CancellationToken ct)
    {
        var items = await db.AccountDeletionRequests.AsNoTracking()
            .OrderByDescending(d => d.CreatedAt)
            .Take(100)
            .Select(d => new { d.Id, d.UserId, d.Reason, Status = d.Status.ToString(), RequestedAtUtc = d.CreatedAt, d.DueAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("users")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ListUsers(
        [FromQuery] string? role = null,
        [FromQuery] string? status = null,
        [FromQuery] string? userKind = null,
        [FromQuery] string? serviceZoneCode = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 25,
        CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var staffRoles = new[] { "Administrator", "OperationsManager", "ListingModerator", "DocumentReviewer", "LegalReviewer", "RelationshipManager", "FieldExecutive", "FinanceUser", "SupportAgent" };

        var q = db.Users.AsNoTracking().Include(u => u.RoleGrants).AsQueryable();

        if (!string.IsNullOrWhiteSpace(role))
        {
            var rFilter = role.Trim();
            q = q.Where(u => u.RoleGrants.Any(g => g.RevokedAtUtc == null && g.Role == rFilter));
        }
        if (!string.IsNullOrWhiteSpace(serviceZoneCode))
        {
            var zFilter = serviceZoneCode.Trim().ToUpperInvariant();
            q = q.Where(u => u.RoleGrants.Any(g => g.RevokedAtUtc == null && g.ServiceZoneCode == zFilter));
        }
        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<AccountStatus>(status.Trim(), true, out var parsedStatus))
        {
            q = q.Where(u => u.Status == parsedStatus);
        }
        if (string.Equals(userKind, "Staff", StringComparison.OrdinalIgnoreCase))
        {
            q = q.Where(u => u.RoleGrants.Any(g => g.RevokedAtUtc == null && staffRoles.Contains(g.Role)));
        }
        else if (string.Equals(userKind, "CustomerOwner", StringComparison.OrdinalIgnoreCase))
        {
            q = q.Where(u => !u.RoleGrants.Any(g => g.RevokedAtUtc == null && staffRoles.Contains(g.Role)));
        }
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            q = q.Where(u => u.FullName.ToLower().Contains(term) || (u.Email != null && u.Email.ToLower().Contains(term)));
        }

        var totalCount = await q.CountAsync(ct);
        var users = await q
            .OrderByDescending(u => u.CreatedAt)
            .Skip((safePage - 1) * safeSize)
            .Take(safeSize)
            .ToListAsync(ct);

        var items = users.Select(u =>
        {
            var activeRoles = u.RoleGrants.Where(r => r.RevokedAtUtc == null).ToList();
            var isStaff = activeRoles.Any(r => staffRoles.Contains(r.Role));
            var maskedEmail = string.IsNullOrWhiteSpace(u.Email) || !u.Email.Contains('@')
                ? null
                : $"{u.Email[0]}***@{u.Email.Split('@')[1]}";
            return new
            {
                u.Id,
                u.FullName,
                UserKind = isStaff ? "Staff" : "CustomerOwner",
                MaskedMobile = u.NormalizedMobile.Length > 4 ? $"******{u.NormalizedMobile[^4..]}" : "****",
                MaskedEmail = maskedEmail,
                Status = u.Status.ToString(),
                Roles = activeRoles.Select(r => new { r.Role, r.ServiceZoneCode }),
                SummaryLink = $"/api/v1/admin/customers/{u.Id}/summary",
                DetailLink = $"/api/v1/admin/users/{u.Id}"
            };
        });

        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpGet("users/{userId:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetUserDetail(Guid userId, CancellationToken ct)
    {
        var user = await db.Users.AsNoTracking()
            .Include(u => u.RoleGrants)
            .Include(u => u.Consents)
            .FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null) return NotFound();

        var restrictions = await db.AccountRestrictions.AsNoTracking()
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new { r.Id, r.Reason, AppliedAtUtc = r.RestrictedAtUtc, RevokedAtUtc = r.LiftedAtUtc })
            .ToListAsync(ct);

        return Ok(new
        {
            user.Id,
            user.FullName,
            user.Email,
            user.PreferredLanguage,
            Status = user.Status.ToString(),
            Roles = user.RoleGrants.Where(r => r.RevokedAtUtc == null).Select(r => new { r.Role, r.ServiceZoneCode, r.GrantedAtUtc }),
            Restrictions = restrictions,
            Consents = user.Consents.Select(c => new { c.Purpose, c.PolicyVersion, c.Granted, c.RecordedAtUtc })
        });
    }

    [HttpDelete("users/{userId:guid}/roles/{role}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> RevokeRole(Guid userId, string role, CancellationToken ct)
    {
        if (userId == currentUser.UserId && string.Equals(role, "Administrator", StringComparison.OrdinalIgnoreCase))
            return BadRequest(new ProblemDetails { Title = "Cannot revoke own Administrator role", Status = 400 });

        if (string.Equals(role, "Administrator", StringComparison.OrdinalIgnoreCase))
        {
            var activeAdminCount = await db.Set<RoleGrant>().CountAsync(r => r.Role == "Administrator" && r.RevokedAtUtc == null, ct);
            if (activeAdminCount <= 1)
                return Conflict(new ProblemDetails { Type = "https://jioghar.in/errors/LAST_ADMIN_PROTECTED", Title = "Cannot revoke the last active Administrator", Status = 409 });
        }

        var grant = await db.Set<RoleGrant>().FirstOrDefaultAsync(r => r.UserId == userId && r.Role == role && r.RevokedAtUtc == null, ct);
        if (grant is null) return NotFound();

        grant.Revoke(dateTimeProvider.UtcNow);
        var tokens = await db.MobileRefreshTokens.Where(t => t.UserId == userId && t.RevokedAtUtc == null).ToListAsync(ct);
        foreach (var t in tokens) t.Revoke(dateTimeProvider.UtcNow);

        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ROLE_REVOKED", "UserAccount", userId.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, $"Revoked role {role}.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("users")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> CreateUser([FromBody] CreateAdminUserRequest req, CancellationToken ct)
    {
        var mobile = req.Mobile.Trim();
        if (await db.Users.AnyAsync(u => u.NormalizedMobile == mobile, ct))
            return Conflict(new ProblemDetails { Title = "User with this mobile already exists", Status = 409 });

        var user = UserAccount.Register(mobile, req.FullName, true);
        if (!string.IsNullOrWhiteSpace(req.Email))
            typeof(UserAccount).GetProperty(nameof(UserAccount.Email))!.SetValue(user, req.Email.Trim().ToLowerInvariant());
        user.UpdateProfile(req.FullName, LocalizationCatalog.NormalizeLanguage(req.PreferredLanguage));
        if (!string.IsNullOrWhiteSpace(req.Role))
            user.GrantRole(req.Role.Trim(), req.ServiceZoneCode?.Trim().ToUpperInvariant());

        db.Users.Add(user);
        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ADMIN_USER_CREATED", "UserAccount", user.Id.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, $"Created user with role {req.Role}.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/admin/users/{user.Id}", new { user.Id, user.FullName, req.Role, req.ServiceZoneCode });
    }

    [HttpPut("users/{userId:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> UpdateUserProfile(Guid userId, [FromBody] UpdateAdminUserRequest req, CancellationToken ct)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null) return NotFound();

        user.UpdateProfile(req.FullName, LocalizationCatalog.NormalizeLanguage(req.PreferredLanguage));
        if (req.Email is not null)
            typeof(UserAccount).GetProperty(nameof(UserAccount.Email))!.SetValue(user, string.IsNullOrWhiteSpace(req.Email) ? null : req.Email.Trim().ToLowerInvariant());

        db.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ADMIN_USER_UPDATED", "UserAccount", userId.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier, "Updated user profile by admin.", dateTimeProvider.UtcNow));
        await db.SaveChangesAsync(ct);
        return Ok(new { user.Id, user.FullName, user.Email, user.PreferredLanguage });
    }

    [HttpGet("privacy/deletion-requests")]
    [Authorize(Roles = "Administrator,LegalReviewer")]
    public async Task<IActionResult> ListDeletionRequests([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = db.AccountDeletionRequests.AsNoTracking();
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderByDescending(d => d.CreatedAt)
            .Skip((safePage - 1) * safeSize).Take(safeSize)
            .Select(d => new { d.Id, d.UserId, d.Reason, Status = d.Status.ToString(), d.DueAtUtc, d.CreatedAt })
            .ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpGet("/api/v1/system/app-policy")]
    [AllowAnonymous]
    public IActionResult GetAppPolicy() => Ok(new
    {
        MinSupportedWebVersion = "1.0.0",
        MinSupportedMobileVersion = "1.0.0",
        LatestApiVersion = "v1",
        MaintenanceMode = false
    });
}
