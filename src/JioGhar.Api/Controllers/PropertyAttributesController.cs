using System.Text.Json;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.Identity.Domain;
using JioGhar.Modules.Identity.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record CreatePropertyAttributeRequest(
    string AttributeKey,
    string DisplayName,
    string? Description,
    string? HelpText,
    string Category,
    AttributeDataType DataType,
    string? Unit,
    string ApplicableIntentsJson,
    string ApplicablePropertyTypesJson,
    string ApplicableZonesJson,
    string AllowedOptionsJson,
    string? ConditionalRuleJson,
    bool IsMandatory,
    bool IsSearchable,
    bool IsFacetable,
    bool IsPublic,
    int DisplayOrder,
    bool IsMatchEligible,
    int MatchWeight,
    decimal? MinNumericValue,
    decimal? MaxNumericValue,
    bool RequiresVerifiedEvidence);

public sealed record UpdatePropertyAttributeDraftRequest(
    string DisplayName,
    string? Description,
    string? HelpText,
    string AllowedOptionsJson,
    string? ConditionalRuleJson,
    bool IsMandatory,
    bool IsSearchable,
    bool IsFacetable,
    bool IsPublic,
    int DisplayOrder,
    bool IsMatchEligible,
    int MatchWeight);

public sealed record PublishAttributeRequest(string? Notes);

public sealed record UpsertListingRentalTermsRequest(
    long? MonthlyRentPaise,
    long? RefundableDepositPaise,
    long? MaintenancePaise,
    bool MaintenanceIncluded,
    int? AdvanceRentMonths,
    string? FeePayer,
    bool Negotiable,
    FurnishingLevel Furnishing,
    AccommodationArrangement Arrangement,
    int? MaxOccupancy,
    int? MinLeaseMonths,
    int? MaxLeaseMonths,
    int? LockInMonths,
    int? NoticePeriodDays,
    DateOnly? AvailableFrom,
    int? Bedrooms,
    int? Bathrooms,
    int? Balconies,
    int? FloorNumber,
    int? TotalFloors,
    int? PropertyAgeYears,
    bool? HasLift,
    int? CarParkingCount,
    int? TwoWheelerParkingCount,
    bool? HasEvCharging,
    bool? HasStepFreeAccess,
    bool? HasPowerBackup,
    bool? PetFriendly,
    bool? SmokeFree,
    string? UtilitiesSummary,
    string? SocietyRulesSummary,
    string? ParkingType = null,
    bool? HasRamp = null,
    string? AmenitiesJson = null);

public sealed record ListingAttributeItemDto(
    string AttributeKey,
    string? StringValue,
    decimal? NumericValue,
    bool? BoolValue,
    string? OptionsJson);

public sealed record UpsertListingAttributesRequest(IReadOnlyList<ListingAttributeItemDto> Attributes);

/// <summary>
/// BRD V3.1 Dynamic Property Attribute Manager & Owner Rental/Attribute Capture (SD-002, SD-003, SD-004).
/// </summary>
[ApiController]
public sealed class PropertyAttributesController(
    ConfigurationDbContext configDb,
    CatalogueDbContext catalogueDb,
    IdentityDbContext identityDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpGet("/api/v1/configuration/localization/catalogue")]
    [AllowAnonymous]
    public IActionResult GetLocalizedCatalogue([FromQuery] string? lang = null)
    {
        var effectiveLang = lang ?? Request.Headers.AcceptLanguage.FirstOrDefault();
        return Ok(LocalizationCatalog.GetLocalizedCatalogue(effectiveLang));
    }

    [HttpGet("/api/v1/catalogue/attribute-definitions")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicDefinitions(
        [FromQuery] string? intent,
        [FromQuery] string? propertyType,
        [FromQuery] string? lang = null,
        CancellationToken ct = default)
    {
        var effectiveLang = LocalizationCatalog.NormalizeLanguage(lang ?? Request.Headers.AcceptLanguage.FirstOrDefault());
        var now = dateTimeProvider.UtcNow;
        List<object> defsList;
        try
        {
            var rawDefs = await configDb.PropertyAttributeDefinitions.AsNoTracking()
                .Where(d => d.Status == AttributeLifecycleStatus.Published && d.IsPublic && d.EffectiveFromUtc <= now && (d.EffectiveToUtc == null || d.EffectiveToUtc > now))
                .OrderBy(d => d.DisplayOrder)
                .ThenBy(d => d.AttributeKey)
                .ToListAsync(ct);

            if (!string.IsNullOrWhiteSpace(intent))
                rawDefs = rawDefs.Where(d => d.ApplicableIntentsJson.Contains(intent, StringComparison.OrdinalIgnoreCase)).ToList();
            if (!string.IsNullOrWhiteSpace(propertyType))
                rawDefs = rawDefs.Where(d => d.ApplicablePropertyTypesJson.Contains(propertyType, StringComparison.OrdinalIgnoreCase)).ToList();

            defsList = rawDefs.Select(d => (object)new
            {
                d.Id,
                d.AttributeKey,
                d.DefinitionVersion,
                Language = effectiveLang,
                DisplayName = LocalizationCatalog.ResolveFromJson(d.DisplayName, d.TranslationsJson, effectiveLang),
                d.Description,
                d.HelpText,
                d.Category,
                DataType = d.DataType.ToString(),
                d.Unit,
                d.ApplicableIntentsJson,
                d.ApplicablePropertyTypesJson,
                d.ApplicableZonesJson,
                d.AllowedOptionsJson,
                d.ConditionalRuleJson,
                d.IsMandatory,
                d.IsSearchable,
                d.IsFacetable,
                d.DisplayOrder,
                d.IsMatchEligible,
                d.MinNumericValue,
                d.MaxNumericValue,
                d.RequiresVerifiedEvidence,
                d.TranslationsJson
            }).ToList();

            Response.Headers.ETag = $"\"attr-v{rawDefs.Count}-{rawDefs.Sum(x => x.DefinitionVersion)}-{effectiveLang}\"";
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "42703")
        {
            var rawDefs = await configDb.PropertyAttributeDefinitions.AsNoTracking()
                .Where(d => d.Status == AttributeLifecycleStatus.Published && d.IsPublic && d.EffectiveFromUtc <= now && (d.EffectiveToUtc == null || d.EffectiveToUtc > now))
                .OrderBy(d => d.DisplayOrder)
                .ThenBy(d => d.AttributeKey)
                .Select(d => new
                {
                    d.Id,
                    d.AttributeKey,
                    d.DefinitionVersion,
                    d.DisplayName,
                    d.Description,
                    d.HelpText,
                    d.Category,
                    d.DataType,
                    d.Unit,
                    d.ApplicableIntentsJson,
                    d.ApplicablePropertyTypesJson,
                    d.ApplicableZonesJson,
                    d.AllowedOptionsJson,
                    d.ConditionalRuleJson,
                    d.IsMandatory,
                    d.IsSearchable,
                    d.IsFacetable,
                    d.DisplayOrder,
                    d.IsMatchEligible,
                    d.MinNumericValue,
                    d.MaxNumericValue,
                    d.RequiresVerifiedEvidence
                })
                .ToListAsync(ct);

            if (!string.IsNullOrWhiteSpace(intent))
                rawDefs = rawDefs.Where(d => d.ApplicableIntentsJson.Contains(intent, StringComparison.OrdinalIgnoreCase)).ToList();
            if (!string.IsNullOrWhiteSpace(propertyType))
                rawDefs = rawDefs.Where(d => d.ApplicablePropertyTypesJson.Contains(propertyType, StringComparison.OrdinalIgnoreCase)).ToList();

            defsList = rawDefs.Select(d =>
            {
                var fallbackTranslations = LocalizationCatalog.GetSeededAttributeTranslationsJson(d.AttributeKey);
                return (object)new
                {
                    d.Id,
                    d.AttributeKey,
                    d.DefinitionVersion,
                    Language = effectiveLang,
                    DisplayName = LocalizationCatalog.ResolveFromJson(d.DisplayName, fallbackTranslations, effectiveLang),
                    d.Description,
                    d.HelpText,
                    d.Category,
                    DataType = d.DataType.ToString(),
                    d.Unit,
                    d.ApplicableIntentsJson,
                    d.ApplicablePropertyTypesJson,
                    d.ApplicableZonesJson,
                    d.AllowedOptionsJson,
                    d.ConditionalRuleJson,
                    d.IsMandatory,
                    d.IsSearchable,
                    d.IsFacetable,
                    d.DisplayOrder,
                    d.IsMatchEligible,
                    d.MinNumericValue,
                    d.MaxNumericValue,
                    d.RequiresVerifiedEvidence,
                    TranslationsJson = fallbackTranslations
                };
            }).ToList();

            Response.Headers.ETag = $"\"attr-v{rawDefs.Count}-{rawDefs.Sum(x => x.DefinitionVersion)}-{effectiveLang}\"";
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState is "42P01" or "42501")
        {
            return SchemaReadiness.PendingMigration(this, "0037, 0047", ex);
        }
        return Ok(defsList);
    }

    [HttpGet("/api/v1/configuration/property-attributes")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ListAdminDefinitions(CancellationToken ct)
    {
        try
        {
            var defs = await configDb.PropertyAttributeDefinitions.AsNoTracking()
                .OrderBy(d => d.DisplayOrder)
                .ThenByDescending(d => d.DefinitionVersion)
                .ToListAsync(ct);
            return Ok(defs.Select(AdminDefinition));
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState is "42P01" or "42501")
        {
            return StatusCode(503, new ProblemDetails
            {
                Title = "Property attributes table awaiting SQL migration 0037",
                Status = 503,
                Detail = "Execute database/15_incremental_updates/0037_configuration_v31_attributes_match_policy.sql on jioghar_dev."
            });
        }
    }

    private object AdminDefinition(PropertyAttributeDefinition d) => new
    {
        d.Id, d.AttributeKey, d.DefinitionVersion, d.DisplayName, d.Description, d.HelpText,
        d.Category, d.DataType, d.Unit, d.ApplicableIntentsJson, d.ApplicablePropertyTypesJson,
        d.ApplicableZonesJson, d.AllowedOptionsJson, d.ConditionalRuleJson, d.IsMandatory,
        d.IsSearchable, d.IsFacetable, d.IsPublic, d.DisplayOrder, d.IsMatchEligible, d.MatchWeight,
        d.MinNumericValue, d.MaxNumericValue, d.RequiresVerifiedEvidence, d.EffectiveFromUtc,
        d.EffectiveToUtc, d.Status, d.CreatedByUserId, d.ReviewedByUserId, d.ReviewedAtUtc,
        d.ReviewNotes, d.Version, AllowedActions = AllowedActions(d)
    };

    private string[] AllowedActions(PropertyAttributeDefinition d) => currentUser.UserId switch
    {
        null => [],
        var actor when d.Status == AttributeLifecycleStatus.Draft && actor == d.CreatedByUserId => ["edit", "submit"],
        var actor when d.Status == AttributeLifecycleStatus.PendingReview && actor != d.CreatedByUserId => ["publish", "return"],
        var actor when d.Status == AttributeLifecycleStatus.Published && actor != d.CreatedByUserId => ["retire"],
        _ => []
    };

    [HttpGet("/api/v1/configuration/property-attributes/{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetAdminDefinition(Guid id, CancellationToken ct)
    {
        var d = await configDb.PropertyAttributeDefinitions.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id, ct);
        if (d is null) return NotFound();
        Response.Headers.ETag = $"\"v{d.Version}\"";
        return Ok(AdminDefinition(d));
    }

    private IActionResult? CheckMutation(PropertyAttributeDefinition d, string action)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!AllowedActions(d).Contains(action)) return Forbid();
        var match = Request.Headers.IfMatch.ToString();
        if (string.IsNullOrEmpty(match)) return Problem(statusCode: 428, title: "If-Match revision required.");
        if (match != $"\"v{d.Version}\"") return Problem(statusCode: 412, title: "Definition changed. Reload before retrying.");
        return null;
    }

    private async Task<IActionResult> SaveDefinition(PropertyAttributeDefinition d, CancellationToken ct)
    {
        try { await configDb.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Problem(statusCode: 412, title: "Definition changed. Reload before retrying."); }
        Response.Headers.ETag = $"\"v{d.Version}\"";
        return Ok(AdminDefinition(d));
    }

    [HttpPost("/api/v1/configuration/property-attributes")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> CreateDraft([FromBody] CreatePropertyAttributeRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (PropertyAttributePolicy.IsProhibitedKeyOrLabel(req.AttributeKey, req.DisplayName))
            return UnprocessableEntity(new ProblemDetails
            {
                Title = "Discriminatory or sensitive attribute prohibited",
                Status = 422,
                Detail = "Personal protected traits and proxies are prohibited in property attributes (SD-004)."
            });

        if (AttributeMetadataValidation.Validate(req) is { } issue)
            return Problem(statusCode: 422, title: issue);
        await using var transaction = await configDb.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable, ct);
        var normalizedKey = req.AttributeKey.Trim().ToLowerInvariant();
        if (await configDb.PropertyAttributeDefinitions.AnyAsync(d => d.AttributeKey == normalizedKey &&
            (d.Status == AttributeLifecycleStatus.Draft || d.Status == AttributeLifecycleStatus.PendingReview), ct))
            return Problem(statusCode: 409, title: "A working definition already exists for this key.");
        var maxVer = await configDb.PropertyAttributeDefinitions
            .Where(d => d.AttributeKey == req.AttributeKey.Trim().ToLowerInvariant())
            .MaxAsync(d => (int?)d.DefinitionVersion, ct) ?? 0;

        var def = PropertyAttributeDefinition.CreateDraft(
            req.AttributeKey, maxVer + 1, req.DisplayName, req.Description, req.HelpText,
            req.Category, req.DataType, req.Unit, req.ApplicableIntentsJson,
            req.ApplicablePropertyTypesJson, req.ApplicableZonesJson, req.AllowedOptionsJson,
            req.ConditionalRuleJson, req.IsMandatory, req.IsSearchable, req.IsFacetable,
            req.IsPublic, req.DisplayOrder, req.IsMatchEligible, req.MatchWeight,
            req.MinNumericValue, req.MaxNumericValue, req.RequiresVerifiedEvidence,
            dateTimeProvider.UtcNow, currentUser.UserId.Value);

        configDb.PropertyAttributeDefinitions.Add(def);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ATTRIBUTE_DRAFT_CREATED", "PropertyAttributeDefinition", def.Id.ToString(),
            HttpContext.TraceIdentifier, $"Created {def.AttributeKey} v{def.DefinitionVersion}", dateTimeProvider.UtcNow));
        try
        {
            await configDb.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
        }
        catch (Exception ex) when (IsDefinitionConflict(ex))
        { return Problem(statusCode: 409, title: "Definition creation conflicted. Reload before retrying."); }
        await identityDb.SaveChangesAsync(ct);

        return Created($"/api/v1/configuration/property-attributes/{def.Id}", new { def.Id, def.AttributeKey, def.DefinitionVersion, Status = def.Status.ToString() });
    }

    [HttpPut("/api/v1/configuration/property-attributes/{id:guid}/draft")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> UpdateDraft(Guid id, [FromBody] UpdatePropertyAttributeDraftRequest req, CancellationToken ct)
    {
        var def = await configDb.PropertyAttributeDefinitions.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (def is null) return NotFound();
        if (CheckMutation(def, "edit") is { } denied) return denied;
        if (AttributeMetadataValidation.ValidateUpdate(def, req) is { } issue) return Problem(statusCode: 422, title: issue);
        if (PropertyAttributePolicy.IsProhibitedKeyOrLabel(def.AttributeKey, req.DisplayName))
            return UnprocessableEntity(new ProblemDetails { Title = "Prohibited attribute policy", Status = 422 });

        def.UpdateDraft(req.DisplayName, req.Description, req.HelpText, req.AllowedOptionsJson, req.ConditionalRuleJson,
            req.IsMandatory, req.IsSearchable, req.IsFacetable, req.IsPublic, req.DisplayOrder, req.IsMatchEligible, req.MatchWeight);
        return await SaveDefinition(def, ct);
    }

    [HttpPost("/api/v1/configuration/property-attributes/{id:guid}/submit")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> Submit(Guid id, CancellationToken ct)
    {
        var def = await configDb.PropertyAttributeDefinitions.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (def is null) return NotFound();
        if (CheckMutation(def, "submit") is { } denied) return denied;
        if (AttributeMetadataValidation.ValidateExisting(def) is { } issue) return Problem(statusCode: 422, title: issue);
        def.SubmitForReview();
        return await SaveDefinition(def, ct);
    }

    [HttpPost("/api/v1/configuration/property-attributes/{id:guid}/publish")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> Publish(Guid id, [FromBody] PublishAttributeRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        await using var transaction = await configDb.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable, ct);
        var def = await configDb.PropertyAttributeDefinitions.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (def is null) return NotFound();
        if (CheckMutation(def, "publish") is { } denied) return denied;
        if (!ValidReviewNotes(req.Notes)) return Problem(statusCode: 422, title: "Review reason (1–400 characters) required.");
        if (AttributeMetadataValidation.ValidateExisting(def) is { } issue) return Problem(statusCode: 422, title: issue);

        var now = dateTimeProvider.UtcNow;
        var previous = await configDb.PropertyAttributeDefinitions.Where(d => d.AttributeKey == def.AttributeKey && d.Id != def.Id && d.Status == AttributeLifecycleStatus.Published).ToListAsync(ct);
        if (previous.Any(d => d.DefinitionVersion >= def.DefinitionVersion)) return Problem(statusCode: 409, title: "A newer definition is already published.");
        foreach (var old in previous) old.Retire(now);
        def.Publish(currentUser.UserId.Value, req.Notes, now);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "ATTRIBUTE_PUBLISHED", "PropertyAttributeDefinition", def.Id.ToString(),
            HttpContext.TraceIdentifier, $"Published {def.AttributeKey} v{def.DefinitionVersion}", dateTimeProvider.UtcNow));
        try
        {
            await configDb.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
        }
        catch (DbUpdateConcurrencyException) { return Problem(statusCode: 412, title: "Definition changed. Reload before retrying."); }
        catch (Exception ex) when (IsDefinitionConflict(ex))
        { return Problem(statusCode: 409, title: "Publication conflicted. Reload before retrying."); }
        await identityDb.SaveChangesAsync(ct);
        Response.Headers.ETag = $"\"v{def.Version}\"";
        return Ok(AdminDefinition(def));
    }

    private static bool ValidReviewNotes(string? value) => !string.IsNullOrWhiteSpace(value) && value.Trim().Length <= 400;
    private static bool IsDefinitionConflict(Exception ex) => ex is Npgsql.PostgresException { SqlState: "40001" or "23505" }
        || ex.InnerException is Npgsql.PostgresException { SqlState: "40001" or "23505" };

    [HttpPost("/api/v1/configuration/property-attributes/{id:guid}/return")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> Return(Guid id, [FromBody] PublishAttributeRequest req, CancellationToken ct)
    {
        var d = await configDb.PropertyAttributeDefinitions.SingleOrDefaultAsync(x => x.Id == id, ct);
        if (d is null) return NotFound();
        if (CheckMutation(d, "return") is { } denied) return denied;
        if (!ValidReviewNotes(req.Notes)) return Problem(statusCode: 422, title: "Review reason (1–400 characters) required.");
        d.ReturnToDraft(currentUser.UserId!.Value, req.Notes!, dateTimeProvider.UtcNow);
        return await SaveDefinition(d, ct);
    }

    [HttpPost("/api/v1/configuration/property-attributes/{id:guid}/retire")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> Retire(Guid id, [FromBody] PublishAttributeRequest req, CancellationToken ct)
    {
        var def = await configDb.PropertyAttributeDefinitions.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (def is null) return NotFound();
        if (CheckMutation(def, "retire") is { } denied) return denied;
        if (!ValidReviewNotes(req.Notes)) return Problem(statusCode: 422, title: "Review reason (1–400 characters) required.");
        def.RetireReviewed(currentUser.UserId!.Value, req.Notes!, dateTimeProvider.UtcNow);
        return await SaveDefinition(def, ct);
    }

    /// <summary>
    /// Idempotently seeds BRD V3.1 standard property attribute catalogue, default MatchPolicyVersion, and sample Mumbai/Panvel POIs.
    /// </summary>
    [HttpPost("/api/v1/configuration/property-attributes/seed-v31")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> SeedV31Catalogue(CancellationToken ct)
    {
        var now = dateTimeProvider.UtcNow;
        var seedDefs = new[]
        {
            ("bhk_config", "BHK Configuration", "Configuration", AttributeDataType.SingleEnum, (string?)null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[{\"code\":\"1RK\",\"label\":\"1 RK\"},{\"code\":\"1BHK\",\"label\":\"1 BHK\"},{\"code\":\"2BHK\",\"label\":\"2 BHK\"},{\"code\":\"3BHK\",\"label\":\"3 BHK\"},{\"code\":\"4BHK_PLUS\",\"label\":\"4+ BHK\"}]", true, true, true, 1, 20),
            ("furnishing", "Furnishing", "Furnishing", AttributeDataType.SingleEnum, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[{\"code\":\"Unfurnished\",\"label\":\"Unfurnished\"},{\"code\":\"SemiFurnished\",\"label\":\"Semi-Furnished\"},{\"code\":\"FullyFurnished\",\"label\":\"Fully Furnished\"}]", false, true, true, 2, 10),
            ("parking_car", "Car Parking", "Parking", AttributeDataType.Integer, "slots", "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 3, 10),
            ("pet_friendly", "Pet Friendly", "RentalRules", AttributeDataType.Boolean, null, "[\"Rent\",\"Let\"]", "[]", false, true, true, 4, 15),
            ("smoke_free", "Smoke Free", "RentalRules", AttributeDataType.Boolean, null, "[\"Rent\",\"Let\"]", "[]", false, true, true, 5, 5),
            ("has_lift", "Elevator / Lift", "Building", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 6, 5),
            ("power_backup", "Power Backup", "Utilities", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 7, 5),
            ("ev_charging", "EV Charging", "Parking", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 8, 5),
            ("step_free_access", "Step-Free Access", "Accessibility", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 9, 5),
            ("lock_in_months", "Lock-in Period", "RentalTerms", AttributeDataType.Integer, "months", "[\"Rent\",\"Let\"]", "[]", false, true, false, 10, 5),
            ("balconies", "Balconies", "Configuration", AttributeDataType.Integer, "count", "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 11, 5),
            ("wfh_fiber_ready", "Fiber Internet Ready", "Utilities", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 12, 5),
            ("study_room", "Study / Home Office Room", "Configuration", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 13, 5),
            ("carpet_area_sqft", "Carpet Area", "Area", AttributeDataType.Decimal, "sq.ft.", "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", true, true, false, 14, 15),
            ("floor_number", "Floor Number", "Building", AttributeDataType.Integer, "floor", "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 15, 5),
            ("property_age_years", "Property Age", "Building", AttributeDataType.Integer, "years", "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 16, 5),
            ("facing", "Orientation / Facing", "Building", AttributeDataType.SingleEnum, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[{\"code\":\"North\",\"label\":\"North\"},{\"code\":\"East\",\"label\":\"East\"},{\"code\":\"South\",\"label\":\"South\"},{\"code\":\"West\",\"label\":\"West\"}]", false, true, true, 17, 0),
            ("society_security_cctv", "24x7 Security & CCTV", "SocietyAmenities", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 18, 5),
            ("society_gym", "Gymnasium", "SocietyAmenities", AttributeDataType.Boolean, null, "[\"Buy\",\"Rent\",\"Sell\",\"Let\"]", "[]", false, true, true, 19, 0),
            ("max_occupancy", "Maximum Occupancy", "RentalArrangement", AttributeDataType.Integer, "persons", "[\"Rent\",\"Let\"]", "[]", false, true, false, 20, 10),
            ("notice_period_days", "Notice Period", "RentalTerms", AttributeDataType.Integer, "days", "[\"Rent\",\"Let\"]", "[]", false, true, false, 21, 5),
            ("inventory_verified", "Move-in Inventory Included", "Inventory", AttributeDataType.Boolean, null, "[\"Rent\",\"Let\"]", "[]", false, true, true, 22, 0)
        };

        var inserted = 0;
        foreach (var s in seedDefs)
        {
            var existing = await configDb.PropertyAttributeDefinitions.FirstOrDefaultAsync(d => d.AttributeKey == s.Item1, ct);
            if (existing is not null)
            {
                existing.SetTranslationsJson(LocalizationCatalog.GetSeededAttributeTranslationsJson(s.Item1));
                continue;
            }
            var def = PropertyAttributeDefinition.CreateDraft(
                s.Item1, 1, s.Item2, s.Item2, null, s.Item3, s.Item4, s.Item5,
                s.Item6, "[\"ResidentialApartment\",\"IndependentHouse\",\"CommercialOfficeShop\"]", "[\"*\"]",
                s.Item7, null, s.Item8, s.Item9, s.Item10, true, s.Item11, s.Item12 > 0, s.Item12,
                null, null, false, now, Guid.Empty);
            def.SetTranslationsJson(LocalizationCatalog.GetSeededAttributeTranslationsJson(s.Item1));
            def.SubmitForReview();
            def.Publish(currentUser.UserId ?? throw new InvalidOperationException("Authorized seed actor required."), "BRD V3.1 baseline seed", now);
            configDb.PropertyAttributeDefinitions.Add(def);
            inserted++;
        }

        if (!await configDb.MatchPolicyVersions.AnyAsync(m => m.IsActive, ct))
        {
            configDb.MatchPolicyVersions.Add(MatchPolicyVersion.Create(
                "DEFAULT_MATCH", 1, 60,
                "{\"budget\":30,\"location\":25,\"bhk\":20,\"pet_friendly\":15,\"parking\":10}",
                true, now));
        }

        if (!await catalogueDb.LocalityPois.AnyAsync(ct))
        {
            catalogueDb.LocalityPois.AddRange(
                LocalityPoi.Create("Railway", "Panvel Railway Station", "Panvel", 18.9894, 73.1175, "Indian Railways / OSM"),
                LocalityPoi.Create("Metro", "Bandra Metro Station", "Bandra West", 19.0544, 72.8402, "MMRDA / OSM"),
                LocalityPoi.Create("Hospital", "Lilavati Hospital", "Bandra West", 19.0510, 72.8286, "Municipal Registry"),
                LocalityPoi.Create("School", "DAV Public School New Panvel", "Panvel", 18.9960, 73.1240, "Education Directory"),
                LocalityPoi.Create("Park", "Joggers Park Bandra", "Bandra West", 19.0607, 72.8260, "BMC Parks")
            );
        }

        await configDb.SaveChangesAsync(ct);
        await catalogueDb.SaveChangesAsync(ct);
        return Ok(new { SeededAttributes = inserted, PolicySeeded = true });
    }

    [HttpPut("/api/v1/listings/{listingId:guid}/rental-terms")]
    [Authorize]
    public async Task<IActionResult> UpsertRentalTerms(Guid listingId, [FromBody] UpsertListingRentalTermsRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!Request.Headers.TryGetValue("If-Match", out var ifMatch) || string.IsNullOrWhiteSpace(ifMatch.ToString()))
            return StatusCode(428, new ProblemDetails { Title = "If-Match header is required", Status = 428 });

        var listing = await catalogueDb.Listings.FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || (property.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("Administrator") && !User.IsInRole("OperationsManager")))
            return Forbid();

        var expectedEtag = $"\"v{listing.Version}\"";
        if (!string.Equals(ifMatch.ToString().Trim(), expectedEtag, StringComparison.Ordinal))
            return StatusCode(412, new ProblemDetails { Title = "Stale listing revision", Status = 412, Detail = $"Expected {expectedEtag}" });

        if (req.MaxOccupancy.HasValue && req.MaxOccupancy <= 0)
            return BadRequest(new ProblemDetails { Title = "MaxOccupancy must be positive", Status = 400 });

        var existing = await catalogueDb.ListingRentalTerms.FirstOrDefaultAsync(t => t.ListingId == listingId, ct);
        if (existing is null)
        {
            existing = ListingRentalTerms.CreateOrUpdate(
                listingId, req.MonthlyRentPaise, req.RefundableDepositPaise, req.MaintenancePaise, req.MaintenanceIncluded,
                req.AdvanceRentMonths, req.FeePayer, req.Negotiable, req.Furnishing, req.Arrangement, req.MaxOccupancy,
                req.MinLeaseMonths, req.MaxLeaseMonths, req.LockInMonths, req.NoticePeriodDays, req.AvailableFrom,
                req.Bedrooms, req.Bathrooms, req.Balconies, req.FloorNumber, req.TotalFloors, req.PropertyAgeYears,
                req.HasLift, req.CarParkingCount, req.TwoWheelerParkingCount, req.HasEvCharging, req.HasStepFreeAccess,
                req.HasPowerBackup, req.PetFriendly, req.SmokeFree, req.UtilitiesSummary, req.SocietyRulesSummary,
                req.ParkingType, req.HasRamp, req.AmenitiesJson);
            catalogueDb.ListingRentalTerms.Add(existing);
        }
        else
        {
            existing.Update(
                req.MonthlyRentPaise, req.RefundableDepositPaise, req.MaintenancePaise, req.MaintenanceIncluded,
                req.AdvanceRentMonths, req.FeePayer, req.Negotiable, req.Furnishing, req.Arrangement, req.MaxOccupancy,
                req.MinLeaseMonths, req.MaxLeaseMonths, req.LockInMonths, req.NoticePeriodDays, req.AvailableFrom,
                req.Bedrooms, req.Bathrooms, req.Balconies, req.FloorNumber, req.TotalFloors, req.PropertyAgeYears,
                req.HasLift, req.CarParkingCount, req.TwoWheelerParkingCount, req.HasEvCharging, req.HasStepFreeAccess,
                req.HasPowerBackup, req.PetFriendly, req.SmokeFree, req.UtilitiesSummary, req.SocietyRulesSummary,
                req.ParkingType, req.HasRamp, req.AmenitiesJson);
        }

        catalogueDb.ListingRevisions.Add(ListingRevision.Record(
            listing.Id, listing.Version + 1, currentUser.UserId.Value,
            "Updated rental/property configuration terms", JsonSerializer.Serialize(req), dateTimeProvider.UtcNow));

        await catalogueDb.SaveChangesAsync(ct);
        Response.Headers.ETag = $"\"v{listing.Version}\"";
        return Ok(new { existing.ListingId, existing.Furnishing, existing.Arrangement, existing.PetFriendly, existing.SmokeFree, ListingVersion = listing.Version });
    }

    [HttpPut("/api/v1/listings/{listingId:guid}/attributes")]
    [Authorize]
    public async Task<IActionResult> UpsertListingAttributes(Guid listingId, [FromBody] UpsertListingAttributesRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!Request.Headers.TryGetValue("If-Match", out var ifMatch) || string.IsNullOrWhiteSpace(ifMatch.ToString()))
            return StatusCode(428, new ProblemDetails { Title = "If-Match header is required", Status = 428 });

        var listing = await catalogueDb.Listings.FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var property = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (property is null || (property.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("Administrator")))
            return Forbid();

        var expectedEtag = $"\"v{listing.Version}\"";
        if (!string.Equals(ifMatch.ToString().Trim(), expectedEtag, StringComparison.Ordinal))
            return StatusCode(412, new ProblemDetails { Title = "Stale listing revision", Status = 412 });

        var publishedDefs = await configDb.PropertyAttributeDefinitions.AsNoTracking()
            .Where(d => d.Status == AttributeLifecycleStatus.Published)
            .ToListAsync(ct);
        var defMap = publishedDefs.GroupBy(d => d.AttributeKey).ToDictionary(g => g.Key, g => g.OrderByDescending(x => x.DefinitionVersion).First());

        foreach (var item in req.Attributes)
        {
            var key = item.AttributeKey.Trim().ToLowerInvariant();
            if (PropertyAttributePolicy.IsProhibitedKeyOrLabel(key, key))
                return UnprocessableEntity(new ProblemDetails { Title = "Prohibited attribute key", Status = 422, Detail = key });
            if (!defMap.TryGetValue(key, out var def))
                return BadRequest(new ProblemDetails { Title = "Unknown or unpublished attribute key", Status = 400, Detail = key });

            var existing = await catalogueDb.ListingAttributeValues.FirstOrDefaultAsync(
                v => v.ListingId == listingId && v.ListingRevision == listing.Version && v.AttributeKey == key, ct);
            if (existing is not null) catalogueDb.ListingAttributeValues.Remove(existing);

            catalogueDb.ListingAttributeValues.Add(ListingAttributeValue.Set(
                listingId, listing.Version, key, def.DefinitionVersion,
                item.StringValue, item.NumericValue, item.BoolValue, item.OptionsJson,
                FactEvidenceStatus.OwnerDeclared, dateTimeProvider.UtcNow));
        }

        await catalogueDb.SaveChangesAsync(ct);
        return Ok(new { ListingId = listingId, ListingRevision = listing.Version, SavedCount = req.Attributes.Count });
    }

    [HttpGet("/api/v1/configuration/property-attributes/{id:guid}/history")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetAttributeHistory(Guid id, CancellationToken ct)
    {
        var def = await configDb.PropertyAttributeDefinitions.AsNoTracking().FirstOrDefaultAsync(d => d.Id == id, ct);
        if (def is null) return NotFound();

        var versions = await configDb.PropertyAttributeDefinitions.AsNoTracking()
            .Where(d => d.AttributeKey == def.AttributeKey)
            .OrderByDescending(d => d.DefinitionVersion)
            .Select(d => new { d.Id, d.DefinitionVersion, Status = d.Status.ToString(), d.CreatedByUserId, d.ReviewedByUserId, d.ReviewedAtUtc, d.ReviewNotes })
            .ToListAsync(ct);

        var idStr = id.ToString();
        var audits = await identityDb.AuditEvents.AsNoTracking()
            .Where(a => a.ResourceType == "PropertyAttributeDefinition" && a.ResourceId == idStr)
            .OrderByDescending(a => a.OccurredAtUtc)
            .ToListAsync(ct);

        return Ok(new { def.AttributeKey, Versions = versions, AuditTrail = audits });
    }

    [HttpGet("/api/v1/configuration/match-policies")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> ListMatchPolicies(CancellationToken ct)
    {
        var policies = await configDb.MatchPolicyVersions.AsNoTracking()
            .OrderByDescending(p => p.PolicyVersion)
            .ToListAsync(ct);
        return Ok(policies);
    }

    [HttpPost("/api/v1/configuration/match-policies")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> CreateMatchPolicy([FromQuery] string policyCode = "DEFAULT_MATCH", [FromQuery] int minCoveragePercent = 60, [FromBody] string weightsJson = "{}", CancellationToken ct = default)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var code = policyCode.Trim().ToUpperInvariant();
        var maxVer = await configDb.MatchPolicyVersions
            .Where(p => p.PolicyCode == code)
            .MaxAsync(p => (int?)p.PolicyVersion, ct) ?? 0;

        var policy = MatchPolicyVersion.Create(code, maxVer + 1, minCoveragePercent, weightsJson, false, dateTimeProvider.UtcNow);
        configDb.MatchPolicyVersions.Add(policy);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "MATCH_POLICY_CREATED", "MatchPolicyVersion", policy.Id.ToString(),
            HttpContext.TraceIdentifier, $"Created {code} v{policy.PolicyVersion}", dateTimeProvider.UtcNow));

        await configDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Created($"/api/v1/configuration/match-policies", policy);
    }

    [HttpPost("/api/v1/configuration/match-policies/{id:guid}/activate")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> ActivateMatchPolicy(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var target = await configDb.MatchPolicyVersions.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (target is null) return NotFound();
        if (target.CreatedBy == currentUser.UserId.Value)
            return Forbid();

        var allSameCode = await configDb.MatchPolicyVersions.Where(p => p.PolicyCode == target.PolicyCode).ToListAsync(ct);
        foreach (var p in allSameCode)
            typeof(MatchPolicyVersion).GetProperty(nameof(MatchPolicyVersion.IsActive))!.SetValue(p, p.Id == id);

        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "MATCH_POLICY_ACTIVATED", "MatchPolicyVersion", id.ToString(),
            HttpContext.TraceIdentifier, $"Activated {target.PolicyCode} v{target.PolicyVersion}", dateTimeProvider.UtcNow));
        await configDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(target);
    }

    [HttpPut("/api/v1/configuration/match-policies/{id:guid}")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> UpdateMatchPolicyDraft(Guid id, [FromQuery] int minCoveragePercent = 60, [FromBody] string weightsJson = "{}", CancellationToken ct = default)
    {
        var policy = await configDb.MatchPolicyVersions.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (policy is null) return NotFound();
        if (policy.IsActive) return Conflict(new ProblemDetails { Title = "Active match policy cannot be edited; create a new version", Status = 409 });

        typeof(MatchPolicyVersion).GetProperty(nameof(MatchPolicyVersion.MinCoveragePercent))!.SetValue(policy, minCoveragePercent);
        typeof(MatchPolicyVersion).GetProperty(nameof(MatchPolicyVersion.WeightsJson))!.SetValue(policy, string.IsNullOrWhiteSpace(weightsJson) ? "{}" : weightsJson);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "MATCH_POLICY_UPDATED", "MatchPolicyVersion", id.ToString(),
            HttpContext.TraceIdentifier, $"Updated draft {policy.PolicyCode} v{policy.PolicyVersion}", dateTimeProvider.UtcNow));
        await configDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(policy);
    }

    [HttpPost("/api/v1/configuration/match-policies/{id:guid}/retire")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> RetireMatchPolicy(Guid id, CancellationToken ct)
    {
        var policy = await configDb.MatchPolicyVersions.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (policy is null) return NotFound();
        typeof(MatchPolicyVersion).GetProperty(nameof(MatchPolicyVersion.IsActive))!.SetValue(policy, false);
        identityDb.AuditEvents.Add(new AuditEvent(
            currentUser.UserId, "MATCH_POLICY_RETIRED", "MatchPolicyVersion", id.ToString(),
            HttpContext.TraceIdentifier, $"Retired {policy.PolicyCode} v{policy.PolicyVersion}", dateTimeProvider.UtcNow));
        await configDb.SaveChangesAsync(ct);
        await identityDb.SaveChangesAsync(ct);
        return Ok(policy);
    }
}
