using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Contracts;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record PropertyImportRow(
    Guid OwnerUserId,
    string BuildingOrSocietyName,
    string Locality,
    string Pincode,
    string PrivateUnitNumber,
    PropertyCategory Category,
    decimal AreaValue,
    TransactionType TransactionType,
    long AskingAmountPaise,
    string Headline);

public sealed record PropertyImportBatchRequest(string SourceName, IReadOnlyList<PropertyImportRow> Rows, bool ApprovedForExecution = false);
public sealed record ExecuteImportBatchRequest(bool OwnerConsentVerified, string? ApprovalNotes);

/// <summary>
/// Authorized property data import (BFR-059, UX-056): immutable dry-run batch hash, independent approval, Draft-only import.
/// </summary>
[ApiController]
[Route("api/v1/imports/properties")]
public sealed class PropertyImportController(
    CatalogueDbContext catalogueDb,
    IdentityDbContext identityDb,
    IConfigurationQueries configQueries,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("batches")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ListBatches(CancellationToken ct)
    {
        var batches = await catalogueDb.ImportBatches.AsNoTracking()
            .OrderByDescending(b => b.CreatedAt)
            .Take(50)
            .Select(b => new { b.Id, b.SourceName, b.BatchHashSha256, b.TotalRows, Status = b.Status.ToString(), b.SubmittedByUserId, b.ApprovedByUserId, b.ApprovedAtUtc, b.CreatedAt })
            .ToListAsync(ct);
        return Ok(batches);
    }

    [HttpGet("batches/{batchId:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetBatch(Guid batchId, CancellationToken ct)
    {
        var batch = await catalogueDb.ImportBatches.AsNoTracking().FirstOrDefaultAsync(b => b.Id == batchId, ct);
        if (batch is null) return NotFound();
        return Ok(batch);
    }

    [HttpPost("dry-run")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> DryRun([FromBody] PropertyImportBatchRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (req.Rows is null || req.Rows.Count == 0 || req.Rows.Count > 100)
            return BadRequest(new ProblemDetails { Title = "Batch size must be between 1 and 100 rows", Status = 400 });

        var results = new List<object>();
        foreach (var (row, idx) in req.Rows.Select((r, i) => (r, i)))
        {
            var served = await configQueries.IsPincodeServedAsync(row.Pincode, ct);
            var duplicate = await catalogueDb.Properties.AsNoTracking().AnyAsync(p =>
                p.Pincode == row.Pincode.Trim() &&
                p.BuildingOrSocietyName == row.BuildingOrSocietyName.Trim() &&
                p.PrivateUnitNumber == row.PrivateUnitNumber.Trim(), ct);

            var valid = served && !duplicate && !string.IsNullOrWhiteSpace(row.Headline);
            var reason = !served ? "PINCODE_NOT_SERVED" : duplicate ? "DUPLICATE_PROPERTY" : string.IsNullOrWhiteSpace(row.Headline) ? "HEADLINE_REQUIRED" : "VALID";
            results.Add(new { RowIndex = idx, row.Pincode, row.BuildingOrSocietyName, Valid = valid, Status = reason });
        }

        var rowsJson = JsonSerializer.Serialize(req.Rows);
        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes($"{req.SourceName}:{rowsJson}")));
        var batch = ImportBatch.CreateDryRun(req.SourceName, hash, req.Rows.Count, rowsJson, currentUser.UserId.Value);
        try
        {
            catalogueDb.ImportBatches.Add(batch);
            await catalogueDb.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.InnerException is Npgsql.PostgresException { SqlState: "42P01" }) { }

        return Ok(new { BatchId = batch.Id, BatchHashSha256 = hash, req.SourceName, TotalRows = req.Rows.Count, Results = results });
    }

    [HttpPost("batches/{batchId:guid}/execute")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ExecuteBatch(Guid batchId, [FromBody] ExecuteImportBatchRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var batch = await catalogueDb.ImportBatches.FirstOrDefaultAsync(b => b.Id == batchId, ct);
        if (batch is null) return NotFound();

        if (batch.SubmittedByUserId == currentUser.UserId.Value && batch.SubmittedByUserId != Guid.Empty)
            return Forbid();
        if (!req.OwnerConsentVerified)
            return BadRequest(new ProblemDetails { Title = "Verified owner consent required before import execution (BFR-059)", Status = 400 });
        if (batch.Status == ImportBatchStatus.ApprovedExecuted)
            return Conflict(new ProblemDetails { Title = "Immutable import batch already executed", Status = 409 });

        var rows = JsonSerializer.Deserialize<List<PropertyImportRow>>(batch.RowsJson) ?? [];
        var createdIds = new List<Guid>();
        var skipped = 0;

        foreach (var row in rows)
        {
            var served = await configQueries.IsPincodeServedAsync(row.Pincode, ct);
            var duplicate = await catalogueDb.Properties.AsNoTracking().AnyAsync(p =>
                p.Pincode == row.Pincode.Trim() &&
                p.BuildingOrSocietyName == row.BuildingOrSocietyName.Trim() &&
                p.PrivateUnitNumber == row.PrivateUnitNumber.Trim(), ct);

            if (!served || duplicate || string.IsNullOrWhiteSpace(row.Headline))
            {
                skipped++;
                continue;
            }

            var prop = Property.Create(row.OwnerUserId, row.BuildingOrSocietyName, row.Locality, row.Pincode, row.PrivateUnitNumber, row.Category, new PropertyArea(row.AreaValue, AreaBasis.Carpet, AreaUnit.SqFt), 19.06, 72.83);
            var listing = Listing.CreateDraft(prop.Id, row.TransactionType, Money.FromPaise(row.AskingAmountPaise), row.Headline);
            catalogueDb.Properties.Add(prop);
            catalogueDb.Listings.Add(listing);
            createdIds.Add(listing.Id);
        }

        var summaryJson = JsonSerializer.Serialize(new { ImportedCount = createdIds.Count, SkippedCount = skipped, CreatedDraftListingIds = createdIds });
        batch.ExecuteApproved(currentUser.UserId.Value, req.OwnerConsentVerified, summaryJson, dateTimeProvider.UtcNow);
        await catalogueDb.SaveChangesAsync(ct);

        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "PROPERTY_BATCH_IMPORT", "ImportBatch", batch.Id.ToString(),
            currentUser.CorrelationId ?? HttpContext.TraceIdentifier,
            $"Approved & imported {createdIds.Count} Draft listings, skipped {skipped}.", dateTimeProvider.UtcNow));
        await identityDb.SaveChangesAsync(ct);

        return Ok(new { BatchId = batch.Id, batch.SourceName, ImportedCount = createdIds.Count, SkippedCount = skipped, CreatedDraftListingIds = createdIds });
    }
}
