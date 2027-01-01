using JioGhar.Application.Abstractions;
using JioGhar.Modules.Communications.Domain;
using JioGhar.Modules.Communications.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record RegisterPushDeviceRequest(string Platform, string PushToken);
public sealed record UpdateNotificationPreferencesRequest(bool SmsEnabled, bool EmailEnabled, bool PushEnabled);

[ApiController]
[Route("api/v1/notifications")]
public sealed class NotificationsController(
    CommunicationsDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet]
    [Authorize]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.Notifications.AsNoTracking()
            .Where(n => n.RecipientUserId == currentUser.UserId.Value)
            .OrderByDescending(n => n.CreatedAt)
            .Take(50)
            .Select(n => new { n.Id, n.Title, n.Body, n.DeepLinkRoute, n.IsRead, n.CreatedAt })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("{id:guid}/read")]
    [Authorize]
    public async Task<IActionResult> MarkRead(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var n = await db.Notifications.FirstOrDefaultAsync(x => x.Id == id && x.RecipientUserId == currentUser.UserId.Value, ct);
        if (n is null) return NotFound();

        n.MarkRead(dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("devices")]
    [Authorize]
    public async Task<IActionResult> RegisterDevice([FromBody] RegisterPushDeviceRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var token = DevicePushToken.Register(currentUser.UserId.Value, req.Platform, req.PushToken, dateTimeProvider.UtcNow);
        db.DevicePushTokens.Add(token);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/notifications/devices/{token.Id}", new { token.Id, token.Platform });
    }

    [HttpGet("preferences")]
    [Authorize]
    public async Task<IActionResult> GetPreferences(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var pref = await db.NotificationPreferences.AsNoTracking()
            .FirstOrDefaultAsync(p => p.UserId == currentUser.UserId.Value, ct);
        return Ok(new
        {
            SmsEnabled = pref?.SmsEnabled ?? true,
            EmailEnabled = pref?.EmailEnabled ?? true,
            PushEnabled = pref?.PushEnabled ?? true
        });
    }

    [HttpPut("preferences")]
    [Authorize]
    public async Task<IActionResult> UpdatePreferences([FromBody] UpdateNotificationPreferencesRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var pref = await db.NotificationPreferences.FirstOrDefaultAsync(p => p.UserId == currentUser.UserId.Value, ct);
        if (pref is null)
        {
            pref = NotificationPreference.CreateDefault(currentUser.UserId.Value);
            db.NotificationPreferences.Add(pref);
        }
        pref.Update(req.SmsEnabled, req.EmailEnabled, req.PushEnabled);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
