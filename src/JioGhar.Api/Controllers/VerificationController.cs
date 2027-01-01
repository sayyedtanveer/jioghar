using JioGhar.Application.Abstractions;
using JioGhar.Modules.TrustAndVerification.Domain;
using JioGhar.Modules.TrustAndVerification.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record SubmitIdentityVerificationRequest(Guid DocumentVersionId);
public sealed record VerificationDecisionRequest(bool Approved, string? Notes);
public sealed record RequestCoOwnerApprovalRequest(Guid ListingId, Guid CoOwnerUserId);

[ApiController]
[Route("api/v1/verification")]
public sealed class VerificationController(
    TrustAndVerificationDbContext db,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost("identity")]
    [Authorize]
    public async Task<IActionResult> SubmitIdentity([FromBody] SubmitIdentityVerificationRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var item = IdentityVerificationCase.Submit(currentUser.UserId.Value, req.DocumentVersionId);
        db.IdentityVerificationCases.Add(item);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/verification/identity/{item.Id}", new { item.Id, Status = item.Status.ToString() });
    }

    [HttpPost("identity/{id:guid}/decide")]
    [Authorize(Roles = "VerificationReviewer,OperationsManager")]
    public async Task<IActionResult> DecideIdentity(Guid id, [FromBody] VerificationDecisionRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var item = await db.IdentityVerificationCases.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (item is null) return NotFound();
        if (item.UserId == currentUser.UserId.Value) return Forbid();

        item.Decide(currentUser.UserId.Value, req.Approved, req.Notes, dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("co-owners")]
    [Authorize]
    public async Task<IActionResult> RequestCoOwner([FromBody] RequestCoOwnerApprovalRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var existing = await db.CoOwnerApprovals.AsNoTracking()
            .FirstOrDefaultAsync(x => x.ListingId == req.ListingId && x.CoOwnerUserId == req.CoOwnerUserId, ct);
        if (existing is not null)
            return Ok(new { existing.Id, Status = existing.Status.ToString() });

        var approval = CoOwnerApproval.Request(req.ListingId, req.CoOwnerUserId);
        db.CoOwnerApprovals.Add(approval);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/verification/co-owners/{approval.Id}", new { approval.Id, Status = approval.Status.ToString() });
    }

    [HttpPost("co-owners/{id:guid}/decide")]
    [Authorize]
    public async Task<IActionResult> DecideCoOwner(Guid id, [FromBody] VerificationDecisionRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var approval = await db.CoOwnerApprovals.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (approval is null) return NotFound();
        if (approval.CoOwnerUserId != currentUser.UserId.Value) return Forbid();

        approval.Decide(currentUser.UserId.Value, req.Approved, req.Notes, dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("identity/my")]
    [Authorize]
    public async Task<IActionResult> MyIdentityCases(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var items = await db.IdentityVerificationCases.AsNoTracking()
            .Where(x => x.UserId == currentUser.UserId.Value)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new { x.Id, x.DocumentVersionId, Status = x.Status.ToString(), x.Notes, x.ReviewedAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpGet("co-owners/{listingId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetCoOwnerApprovals(Guid listingId, CancellationToken ct)
    {
        var items = await db.CoOwnerApprovals.AsNoTracking()
            .Where(x => x.ListingId == listingId)
            .Select(x => new { x.Id, x.ListingId, x.CoOwnerUserId, Status = x.Status.ToString(), x.DecidedAtUtc })
            .ToListAsync(ct);
        return Ok(items);
    }
}
