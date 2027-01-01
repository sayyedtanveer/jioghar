using JioGhar.Application.Abstractions;
using JioGhar.Modules.OffersAndDeals.Domain;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreateSocietyConfigRequest(string SocietyCode, string SocietyName, long TransferFeePaise, int TimelineDays, string RequirementsJson);
public sealed record UpdateSocietyItemStatusRequest(SocietyTransferItemStatus Status, string? RejectionReason);

[ApiController]
[Route("api/v1/society")]
public sealed class SocietyTransferController(
    OffersAndDealsDbContext db,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpGet("{societyId}/requirements")]
    [Authorize]
    public async Task<IActionResult> GetRequirements(string societyId, CancellationToken ct)
    {
        var code = societyId.Trim().ToUpperInvariant();
        var cfg = await db.SocietyConfigs.AsNoTracking().FirstOrDefaultAsync(c => c.SocietyCode == code, ct);
        if (cfg is not null)
        {
            return Ok(new
            {
                SocietyId = cfg.SocietyCode,
                cfg.SocietyName,
                cfg.TransferFeePaise,
                cfg.TimelineDays,
                IsDefaultMumbaiFallback = false,
                cfg.RequirementsJson
            });
        }

        return Ok(new
        {
            SocietyId = societyId,
            IsDefaultMumbaiFallback = true,
            Items = new[]
            {
                new { Code = "D-056", Title = "Society share-certificate transfer form" },
                new { Code = "D-057", Title = "Society no-dues certificate" },
                new { Code = "D-058", Title = "Society NOC for transfer" },
                new { Code = "D-059", Title = "Society membership form" }
            }
        });
    }

    [HttpGet("configs")]
    [Authorize(Roles = "OperationsManager,Administrator,LegalReviewer")]
    public async Task<IActionResult> ListConfigs([FromQuery] int page = 1, [FromQuery] int pageSize = 25, [FromQuery] string? search = null, CancellationToken ct = default)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 100);
        var q = db.SocietyConfigs.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            q = q.Where(c => c.SocietyCode.ToLower().Contains(term) || c.SocietyName.ToLower().Contains(term));
        }
        var totalCount = await q.CountAsync(ct);
        var items = await q.OrderBy(c => c.SocietyName).Skip((safePage - 1) * safeSize).Take(safeSize).ToListAsync(ct);
        return Ok(new { page = safePage, pageSize = safeSize, totalCount, items });
    }

    [HttpPost("configs")]
    [Authorize(Roles = "OperationsManager,Administrator")]
    public async Task<IActionResult> CreateConfig([FromBody] CreateSocietyConfigRequest req, CancellationToken ct)
    {
        var cfg = SocietyConfig.Create(req.SocietyCode, req.SocietyName, req.TransferFeePaise, req.TimelineDays, req.RequirementsJson);
        db.SocietyConfigs.Add(cfg);
        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/society/{cfg.SocietyCode}/requirements", new { cfg.Id, cfg.SocietyCode, cfg.SocietyName });
    }

    [HttpPut("configs/{societyCode}")]
    [Authorize(Roles = "OperationsManager,Administrator")]
    public async Task<IActionResult> UpdateConfig(string societyCode, [FromBody] CreateSocietyConfigRequest req, CancellationToken ct)
    {
        var code = societyCode.Trim().ToUpperInvariant();
        var cfg = await db.SocietyConfigs.FirstOrDefaultAsync(c => c.SocietyCode == code, ct);
        if (cfg is null) return NotFound();

        typeof(SocietyConfig).GetProperty(nameof(SocietyConfig.SocietyName))!.SetValue(cfg, req.SocietyName.Trim());
        typeof(SocietyConfig).GetProperty(nameof(SocietyConfig.TransferFeePaise))!.SetValue(cfg, req.TransferFeePaise);
        typeof(SocietyConfig).GetProperty(nameof(SocietyConfig.TimelineDays))!.SetValue(cfg, req.TimelineDays);
        typeof(SocietyConfig).GetProperty(nameof(SocietyConfig.RequirementsJson))!.SetValue(cfg, string.IsNullOrWhiteSpace(req.RequirementsJson) ? "[]" : req.RequirementsJson);
        await db.SaveChangesAsync(ct);
        return Ok(new { cfg.Id, cfg.SocietyCode, cfg.SocietyName, cfg.TransferFeePaise, cfg.TimelineDays, cfg.RequirementsJson });
    }

    [HttpPost("transfer/{dealId:guid}/checklist")]
    [Authorize]
    public async Task<IActionResult> GenerateChecklist(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("OperationsManager") && !User.IsInRole("LegalReviewer"))
            return Forbid();

        var existing = await db.SocietyTransferItems.AsNoTracking().Where(i => i.DealId == dealId).ToListAsync(ct);
        if (existing.Count == 0)
        {
            var items = SocietyTransferItem.CreateDefaultMumbaiChecklist(dealId);
            db.SocietyTransferItems.AddRange(items);
            await db.SaveChangesAsync(ct);
            existing = items.ToList();
        }

        return Ok(existing.Select(i => new { i.Id, i.DealId, i.DocumentCode, i.Title, Status = i.Status.ToString(), i.RejectionReason }));
    }

    [HttpGet("transfer/{dealId:guid}/checklist")]
    [Authorize]
    public async Task<IActionResult> GetChecklist(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("OperationsManager") && !User.IsInRole("LegalReviewer"))
            return Forbid();

        var items = await db.SocietyTransferItems.AsNoTracking().Where(i => i.DealId == dealId)
            .Select(i => new { i.Id, i.DealId, i.DocumentCode, i.Title, Status = i.Status.ToString(), i.RejectionReason })
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost("transfer/items/{itemId:guid}/status")]
    [Authorize]
    public async Task<IActionResult> UpdateItemStatus(Guid itemId, [FromBody] UpdateSocietyItemStatusRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var item = await db.SocietyTransferItems.FirstOrDefaultAsync(i => i.Id == itemId, ct);
        if (item is null) return NotFound();

        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == item.DealId, ct);
        if (deal is null || (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("OperationsManager") && !User.IsInRole("LegalReviewer")))
            return Forbid();

        item.UpdateStatus(req.Status, req.RejectionReason);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("transfer/{dealId:guid}/status")]
    [Authorize]
    public async Task<IActionResult> GetStatus(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("OperationsManager") && !User.IsInRole("LegalReviewer"))
            return Forbid();
        return Ok(new { deal.Id, deal.SocietyTransferCompletedOrAcknowledged, Stage = deal.Stage.ToString() });
    }

    [HttpPost("transfer/{dealId:guid}/acknowledge")]
    [Authorize]
    public async Task<IActionResult> AcknowledgePendingItems(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("OperationsManager") && !User.IsInRole("LegalReviewer"))
            return Forbid();

        deal.MarkHandoverAndSocietyReady(deal.HandoverChecklistSigned, societyReadyOrAcknowledged: true);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}

[ApiController]
[Route("api/v1/post-possession")]
public sealed class PostPossessionController(
    OffersAndDealsDbContext db,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpGet("utility-guide")]
    [Authorize]
    public IActionResult UtilityGuide() => Ok(new
    {
        City = "Mumbai",
        Utilities = new[]
        {
            new { Service = "Electricity", Providers = "BEST / Adani Electricity / Tata Power / MSEDCL", Action = "Name transfer with registered deed & NOC" },
            new { Service = "Piped Gas", Providers = "Mahanagar Gas (MGL)", Action = "Submit society possession & KYC for meter transfer" },
            new { Service = "Water", Providers = "BMC / Society Common Meter", Action = "Update society billing register" },
            new { Service = "Broadband", Providers = "Local / Fiber ISP", Action = "New installation or address shift" }
        }
    });

    [HttpGet("completion/{dealId:guid}")]
    [Authorize]
    public async Task<IActionResult> CompletionSummary(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("OperationsManager") && !User.IsInRole("LegalReviewer"))
            return Forbid();

        return Ok(new
        {
            DocumentCode = "D-064",
            IsOfficialTitleCertificate = false,
            Notice = "Operational completion summary issued by JioGhar. Not an official government title certificate (BFR-085).",
            deal.CaseReference,
            deal.PropertyId,
            AgreedAmountPaise = deal.AgreedAmount.Paise,
            Stage = deal.Stage.ToString(),
            deal.HandoverChecklistSigned,
            deal.SocietyTransferCompletedOrAcknowledged
        });
    }

    [HttpGet("move-in-inventory/{dealId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetMoveInInventory(Guid dealId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var deal = await db.Deals.AsNoTracking().FirstOrDefaultAsync(d => d.Id == dealId, ct);
        if (deal is null) return NotFound();
        if (!deal.IsParticipant(currentUser.UserId.Value) && !User.IsInRole("FieldExecutive") && !User.IsInRole("OperationsManager"))
            return Forbid();

        var records = await db.HandoverRecords.AsNoTracking()
            .Where(h => h.DealId == dealId)
            .OrderByDescending(h => h.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            DealId = dealId,
            Stage = deal.Stage.ToString(),
            deal.HandoverChecklistSigned,
            Records = records
        });
    }
}
