using System.Text.Json;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Communications.Infrastructure.Persistence;
using JioGhar.Modules.Configuration.Domain;
using JioGhar.Modules.Configuration.Infrastructure.Persistence;
using JioGhar.Modules.Documents.Domain;
using JioGhar.Modules.Documents.Infrastructure.Persistence;
using JioGhar.Modules.TrustAndVerification.Domain;
using JioGhar.Modules.TrustAndVerification.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public enum CriterionImportance { NoPreference = 0, NiceToHave = 1, MustHave = 2 }

public sealed record MatchCriterionInput(
    string Key,
    CriterionImportance Importance,
    string? DesiredString,
    decimal? MinNumeric,
    decimal? MaxNumeric,
    bool? DesiredBool,
    int Weight = 10);

public sealed record SaveRequirementProfileRequest(
    string Name,
    TransactionType TransactionType,
    IReadOnlyList<string> Localities,
    long? MinBudgetPaise,
    long? MaxBudgetPaise,
    decimal? MinAreaSqFt,
    int? MinBedrooms,
    IReadOnlyList<MatchCriterionInput> Criteria,
    bool AlertsEnabled,
    string AlertChannel,
    string AlertFrequency,
    bool ConsentRecorded);

public sealed record SmartMatchRequest(
    Guid? ProfileId,
    TransactionType? TransactionType,
    IReadOnlyList<string>? Localities,
    long? MaxBudgetPaise,
    int? MinBedrooms,
    IReadOnlyList<MatchCriterionInput>? Criteria,
    bool IncludeNeedsConfirmation = false);

public sealed record CostEstimateRequest(
    TransactionType TransactionType,
    long PrincipalOrRentPaise,
    long MaintenancePaise = 0,
    bool MaintenanceIncludedInRent = false,
    long RefundableDepositPaise = 0,
    int AdvanceRentMonths = 1,
    long OneTimeServiceFeePaise = 0,
    long AgreementChargesPaise = 0,
    decimal TaxPercent = 18m,
    long DownPaymentPaise = 0,
    decimal AnnualInterestRatePercent = 8.5m,
    int TenureMonths = 240,
    decimal RegistrationAndStampPercent = 6.0m);

/// <summary>
/// Deterministic, explainable Smart Match & True Cost Calculator helpers (SD-008..SD-013).
/// </summary>
public static class SmartDiscoveryCalculations
{
    public static long ComputeMonthlyEmiPaise(long principalPaise, decimal annualRatePercent, int tenureMonths)
    {
        if (principalPaise <= 0 || tenureMonths <= 0) return 0;
        if (annualRatePercent <= 0) return (long)Math.Round((decimal)principalPaise / tenureMonths, MidpointRounding.AwayFromZero);

        var r = (double)annualRatePercent / 1200.0;
        var factor = Math.Pow(1.0 + r, tenureMonths);
        var emi = principalPaise * r * factor / (factor - 1.0);
        return (long)Math.Round(emi, MidpointRounding.AwayFromZero);
    }

    public static (long MonthlyRecurringPaise, long InitialMoveInPaise) ComputeRentalCost(CostEstimateRequest req)
    {
        var monthlyMaintenance = req.MaintenanceIncludedInRent ? 0L : Math.Max(0L, req.MaintenancePaise);
        var monthlyRecurring = Math.Max(0L, req.PrincipalOrRentPaise) + monthlyMaintenance;
        var taxOnFee = (long)Math.Round(Math.Max(0L, req.OneTimeServiceFeePaise) * (req.TaxPercent / 100m), MidpointRounding.AwayFromZero);
        var advanceRent = Math.Max(0L, req.PrincipalOrRentPaise) * Math.Max(0, req.AdvanceRentMonths);
        var initialMoveIn = advanceRent + monthlyMaintenance + Math.Max(0L, req.RefundableDepositPaise) + Math.Max(0L, req.OneTimeServiceFeePaise) + taxOnFee + Math.Max(0L, req.AgreementChargesPaise);
        return (monthlyRecurring, initialMoveIn);
    }
}

/// <summary>
/// BRD V3.1 Slices S2 & S3: Faceted Search, Requirement Profiles, Smart Match, Smart Compare, True Cost, Trust Passport.
/// </summary>
[ApiController]
[Route("api/v1/catalogue")]
public sealed class SmartDiscoveryController(
    CatalogueDbContext db,
    ConfigurationDbContext configDb,
    TrustAndVerificationDbContext verificationDb,
    DocumentsDbContext documentsDb,
    CommunicationsDbContext commsDb,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpGet("search/advanced")]
    [AllowAnonymous]
    public async Task<IActionResult> AdvancedSearch(
        [FromQuery] string? intent,
        [FromQuery] string? localities,
        [FromQuery] string? pincodes,
        [FromQuery] string? propertyTypes,
        [FromQuery] int? minBhk,
        [FromQuery] string? bhkValues,
        [FromQuery] long? minPricePaise,
        [FromQuery] long? maxPricePaise,
        [FromQuery] decimal? minAreaSqFt,
        [FromQuery] decimal? maxAreaSqFt,
        [FromQuery] string? areaUnit = "SqFt",
        [FromQuery] string? areaBasis = null,
        [FromQuery] string? furnishing = null,
        [FromQuery] string? furnishings = null,
        [FromQuery] bool? petFriendly = null,
        [FromQuery] bool? smokeFree = null,
        [FromQuery] bool? hasLift = null,
        [FromQuery] bool? hasParking = null,
        [FromQuery] string? carParkingType = null,
        [FromQuery] bool? hasEvCharging = null,
        [FromQuery] string? floorPreference = null,
        [FromQuery] string? amenities = null,
        [FromQuery] string? utilities = null,
        [FromQuery] int? minBathrooms = null,
        [FromQuery] int? minBalconies = null,
        [FromQuery] int? exactBalconies = null,
        [FromQuery] bool? hasPowerBackup = null,
        [FromQuery] bool? hasStepFreeAccess = null,
        [FromQuery] bool? hasRamp = null,
        [FromQuery] int? minLeaseMonths = null,
        [FromQuery] int? maxLockInMonths = null,
        [FromQuery] long? maxDepositPaise = null,
        [FromQuery] AccommodationArrangement? arrangement = null,
        [FromQuery] DateOnly? moveInBy = null,
        [FromQuery] string? nearCategory = null,
        [FromQuery] double? maxPoiDistanceKm = null,
        [FromQuery] string? attributes = null,
        [FromQuery] bool? has360 = null,
        [FromQuery] bool? hasVideo = null,
        [FromQuery] bool? hasFloorPlan = null,
        [FromQuery] double? minLat = null,
        [FromQuery] double? maxLat = null,
        [FromQuery] double? minLng = null,
        [FromQuery] double? maxLng = null,
        [FromQuery] string? sort = "newest",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        if (string.Equals(intent, "Sell", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(intent, "Let", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new ProblemDetails
            {
                Title = "Sell/Let is an owner onboarding intent, not a buyer search mode (SD-001)",
                Status = 400,
                Detail = "Route the user to /api/v1/listings owner onboarding."
            });
        }

        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 50);

        var isSqM = string.Equals(areaUnit, "SqM", StringComparison.OrdinalIgnoreCase);
        var minSqFtNorm = minAreaSqFt.HasValue ? (isSqM ? minAreaSqFt.Value * 10.7639m : minAreaSqFt.Value) : (decimal?)null;
        var maxSqFtNorm = maxAreaSqFt.HasValue ? (isSqM ? maxAreaSqFt.Value * 10.7639m : maxAreaSqFt.Value) : (decimal?)null;

        var query = from l in db.Listings.AsNoTracking()
                    join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                    where l.Status == ListingStatus.Published
                    select new { Listing = l, Property = p };

        if (Enum.TryParse<TransactionType>(intent, true, out var txType))
            query = query.Where(x => x.Listing.TransactionType == txType);

        var locList = string.IsNullOrWhiteSpace(localities)
            ? []
            : localities.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Select(s => s.ToLowerInvariant()).ToList();
        if (locList.Count > 0)
            query = query.Where(x => locList.Contains(x.Property.Locality.ToLower()));

        var pinList = string.IsNullOrWhiteSpace(pincodes)
            ? []
            : pincodes.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();
        if (pinList.Count > 0)
            query = query.Where(x => pinList.Contains(x.Property.Pincode));

        if (!string.IsNullOrWhiteSpace(propertyTypes))
        {
            var cats = propertyTypes.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(s => Enum.TryParse<PropertyCategory>(s, true, out var c) ? (PropertyCategory?)c : null)
                .Where(c => c.HasValue)
                .Select(c => c!.Value)
                .ToList();
            if (cats.Count > 0) query = query.Where(x => cats.Contains(x.Property.Category));
        }

        if (minPricePaise.HasValue) query = query.Where(x => x.Listing.AskingAmount.Paise >= minPricePaise.Value);
        if (maxPricePaise.HasValue) query = query.Where(x => x.Listing.AskingAmount.Paise <= maxPricePaise.Value);

        if (minLat.HasValue && maxLat.HasValue && minLng.HasValue && maxLng.HasValue)
            query = query.Where(x => x.Property.ApproxLatitude >= minLat.Value && x.Property.ApproxLatitude <= maxLat.Value
                                  && x.Property.ApproxLongitude >= minLng.Value && x.Property.ApproxLongitude <= maxLng.Value);

        var baseRows = await query.ToListAsync(ct);
        var listingIds = baseRows.Select(x => x.Listing.Id).ToList();

        Dictionary<Guid, ListingRentalTerms> rentalTermsMap = new();
        Dictionary<Guid, List<ListingAttributeValue>> attrValuesMap = new();
        HashSet<Guid> tourIds = new();
        List<LocalityPoi> pois = new();
        try
        {
            rentalTermsMap = (await db.ListingRentalTerms.AsNoTracking().Where(t => listingIds.Contains(t.ListingId)).ToListAsync(ct))
                .ToDictionary(t => t.ListingId);
            attrValuesMap = (await db.ListingAttributeValues.AsNoTracking().Where(v => listingIds.Contains(v.ListingId)).ToListAsync(ct))
                .GroupBy(v => v.ListingId)
                .ToDictionary(g => g.Key, g => g.ToList());
            tourIds = (await db.PropertyTours.AsNoTracking()
                .Where(t => listingIds.Contains(t.ListingId) && t.IsPublished)
                .Select(t => t.ListingId)
                .ToListAsync(ct)).ToHashSet();
            if (!string.IsNullOrWhiteSpace(nearCategory))
                pois = await db.LocalityPois.AsNoTracking().Where(p => p.Category.ToLower() == nearCategory.Trim().ToLower()).ToListAsync(ct);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "42P01") { }

        List<MediaAsset> mediaList = [];
        try
        {
            mediaList = await db.MediaAssets.AsNoTracking()
                .Where(m => listingIds.Contains(m.ListingId) && m.ReviewStatus == MediaReviewStatus.Approved)
                .ToListAsync(ct);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState is "42P01" or "42703") { }

        var bhkTokens = string.IsNullOrWhiteSpace(bhkValues)
            ? []
            : bhkValues.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();
        var include4Plus = bhkTokens.Any(t => t is "4+" or "4plus");
        var bhkFilterSet = bhkTokens
            .Select(s => int.TryParse(s.TrimEnd('+'), out var v) ? (int?)v : null)
            .Where(v => v.HasValue).Select(v => v!.Value).ToHashSet();
        var furnishingSet = string.Join(',', new[] { furnishing, furnishings }.Where(s => !string.IsNullOrWhiteSpace(s)))
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(s => Enum.TryParse<FurnishingLevel>(s, true, out var f) ? (FurnishingLevel?)f : null)
            .Where(f => f.HasValue).Select(f => f!.Value).ToHashSet();
        var utilityFilterList = string.IsNullOrWhiteSpace(utilities)
            ? []
            : utilities.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Select(u => u.ToLowerInvariant()).ToList();
        var amenityFilterList = string.IsNullOrWhiteSpace(amenities)
            ? []
            : amenities.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Select(a => a.ToLowerInvariant()).ToList();
        var dynAttrFilters = string.IsNullOrWhiteSpace(attributes)
            ? []
            : attributes.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(p => p.Split(':', 2))
                .Where(parts => parts.Length == 2)
                .Select(parts => (Key: parts[0].Trim().ToLowerInvariant(), Val: parts[1].Trim().ToLowerInvariant()))
                .ToList();

        var filtered = baseRows.Where(row =>
        {
            rentalTermsMap.TryGetValue(row.Listing.Id, out var terms);
            var areaInSqFt = row.Property.Area.Unit == AreaUnit.SqM ? row.Property.Area.Value * 10.7639m : row.Property.Area.Value;
            if (minSqFtNorm.HasValue && areaInSqFt < minSqFtNorm.Value) return false;
            if (maxSqFtNorm.HasValue && areaInSqFt > maxSqFtNorm.Value) return false;
            if (!string.IsNullOrWhiteSpace(areaBasis) && !string.Equals(row.Property.Area.Basis.ToString(), areaBasis.Trim(), StringComparison.OrdinalIgnoreCase)) return false;

            if (minBhk.HasValue && (terms?.Bedrooms is null || terms.Bedrooms < minBhk.Value)) return false;
            if (bhkFilterSet.Count > 0)
            {
                if (terms?.Bedrooms is null) return false;
                var b = terms.Bedrooms.Value;
                if (!bhkFilterSet.Contains(b) && !(include4Plus && b >= 4)) return false;
            }
            if (furnishingSet.Count > 0 && (terms is null || !furnishingSet.Contains(terms.Furnishing))) return false;
            if (petFriendly.HasValue && terms?.PetFriendly != petFriendly.Value) return false;
            if (smokeFree.HasValue && terms?.SmokeFree != smokeFree.Value) return false;
            if (hasLift == true && terms?.HasLift != true) return false;
            if (hasParking == true && (terms?.CarParkingCount ?? 0) <= 0 && (terms?.TwoWheelerParkingCount ?? 0) <= 0) return false;
            if (!string.IsNullOrWhiteSpace(carParkingType) && !string.Equals(terms?.ParkingType, carParkingType.Trim(), StringComparison.OrdinalIgnoreCase)) return false;
            if (hasEvCharging == true && terms?.HasEvCharging != true) return false;
            if (minBathrooms.HasValue && (terms?.Bathrooms is null || terms.Bathrooms < minBathrooms.Value)) return false;
            if (minBalconies.HasValue && (terms?.Balconies is null || terms.Balconies < minBalconies.Value)) return false;
            if (exactBalconies.HasValue && (terms?.Balconies is null || terms.Balconies != exactBalconies.Value)) return false;
            if (utilityFilterList.Count > 0)
            {
                var utilStr = (terms?.UtilitiesSummary ?? string.Empty).ToLowerInvariant();
                if (utilityFilterList.Any(u => !(u == "power_backup" ? terms?.HasPowerBackup == true : utilStr.Contains(u, StringComparison.Ordinal))))
                    return false;
            }
            if (hasPowerBackup == true && terms?.HasPowerBackup != true) return false;
            if (hasStepFreeAccess == true && terms?.HasStepFreeAccess != true) return false;
            if (hasRamp == true && terms?.HasRamp != true) return false;
            if (minLeaseMonths.HasValue && (terms?.MinLeaseMonths is null || terms.MinLeaseMonths < minLeaseMonths.Value)) return false;
            if (maxLockInMonths.HasValue && (terms?.LockInMonths is null || terms.LockInMonths > maxLockInMonths.Value)) return false;
            if (maxDepositPaise.HasValue && (terms?.RefundableDepositPaise is null || terms.RefundableDepositPaise > maxDepositPaise.Value)) return false;
            if (arrangement.HasValue && (terms is null || terms.Arrangement != arrangement.Value)) return false;
            if (moveInBy.HasValue && terms?.AvailableFrom is not null && terms.AvailableFrom.Value > moveInBy.Value) return false;

            if (!string.IsNullOrWhiteSpace(floorPreference))
            {
                if (terms?.FloorNumber is null) return false;
                var fl = terms.FloorNumber.Value;
                var matchFloor = floorPreference.Trim().ToLowerInvariant() switch
                {
                    "low" => fl <= 3,
                    "middle" => fl >= 4 && fl <= 10,
                    "high" => fl > 10,
                    _ => true
                };
                if (!matchFloor) return false;
            }

            if (amenityFilterList.Count > 0)
            {
                var amJson = (terms?.AmenitiesJson ?? string.Empty).ToLowerInvariant();
                if (amenityFilterList.Any(a => !amJson.Contains(a, StringComparison.Ordinal))) return false;
            }

            if (dynAttrFilters.Count > 0)
            {
                attrValuesMap.TryGetValue(row.Listing.Id, out var vals);
                foreach (var (k, v) in dynAttrFilters)
                {
                    var match = vals?.Any(av => av.AttributeKey == k &&
                        ((av.StringValue != null && av.StringValue.Equals(v, StringComparison.OrdinalIgnoreCase)) ||
                         (av.BoolValue.HasValue && av.BoolValue.Value.ToString().Equals(v, StringComparison.OrdinalIgnoreCase)))) ?? false;
                    if (!match) return false;
                }
            }

            if (pois.Count > 0)
            {
                var maxKm = maxPoiDistanceKm ?? 3.0;
                var anyNear = pois.Any(p => NaturalLanguageSearchParser.HaversineKm(row.Property.ApproxLatitude, row.Property.ApproxLongitude, p.Latitude, p.Longitude) <= maxKm);
                if (!anyNear) return false;
            }

            var mForListing = mediaList.Where(m => m.ListingId == row.Listing.Id).ToList();
            if (has360 == true && !tourIds.Contains(row.Listing.Id)) return false;
            if (hasVideo == true && !mForListing.Any(m => m.MediaKind == "video" || m.MediaKind == "reel")) return false;
            if (hasFloorPlan == true && !mForListing.Any(m => m.MediaKind == "floor_plan")) return false;
            return true;
        }).ToList();

        var sorted = sort?.ToLowerInvariant() switch
        {
            "price_asc" => filtered.OrderBy(x => x.Listing.AskingAmount.Paise).ThenBy(x => x.Listing.Id),
            "price_desc" => filtered.OrderByDescending(x => x.Listing.AskingAmount.Paise).ThenBy(x => x.Listing.Id),
            "area_desc" => filtered.OrderByDescending(x => x.Property.Area.Unit == AreaUnit.SqM ? x.Property.Area.Value * 10.7639m : x.Property.Area.Value).ThenBy(x => x.Listing.Id),
            _ => filtered.OrderByDescending(x => x.Listing.CreatedAt).ThenBy(x => x.Listing.Id)
        };

        var totalCount = filtered.Count;
        var items = sorted.Skip((page - 1) * pageSize).Take(pageSize).Select(x =>
        {
            rentalTermsMap.TryGetValue(x.Listing.Id, out var terms);
            var mForListing = mediaList.Where(m => m.ListingId == x.Listing.Id).ToList();
            var areaSqFt = Math.Round(x.Property.Area.Unit == AreaUnit.SqM ? x.Property.Area.Value * 10.7639m : x.Property.Area.Value, 2);
            var areaSqM = Math.Round(areaSqFt / 10.7639m, 2);
            return new
            {
                x.Listing.Id,
                x.Listing.Headline,
                TransactionType = x.Listing.TransactionType.ToString(),
                AskingAmountPaise = x.Listing.AskingAmount.Paise,
                x.Property.Locality,
                x.Property.Pincode,
                Category = x.Property.Category.ToString(),
                AreaValue = x.Property.Area.Value,
                AreaSqFt = areaSqFt,
                AreaSqM = areaSqM,
                AreaBasis = x.Property.Area.Basis.ToString(),
                x.Property.ApproxLatitude,
                x.Property.ApproxLongitude,
                Bedrooms = terms?.Bedrooms,
                Bathrooms = terms?.Bathrooms,
                Balconies = terms?.Balconies,
                FloorNumber = terms?.FloorNumber,
                Furnishing = terms?.Furnishing.ToString() ?? "Unknown",
                ParkingType = terms?.ParkingType ?? "Unknown",
                HasEvCharging = terms?.HasEvCharging,
                HasStepFreeAccess = terms?.HasStepFreeAccess,
                HasRamp = terms?.HasRamp,
                PetFriendly = terms?.PetFriendly,
                SmokeFree = terms?.SmokeFree,
                AvailableFrom = terms?.AvailableFrom,
                Has360Tour = tourIds.Contains(x.Listing.Id),
                HasVideo = mForListing.Any(m => m.MediaKind == "video" || m.MediaKind == "reel"),
                HasFloorPlan = mForListing.Any(m => m.MediaKind == "floor_plan"),
                ApprovedMediaCount = mForListing.Count
            };
        }).ToList();

        var facets = new
        {
            ByLocality = filtered.GroupBy(x => x.Property.Locality).Select(g => new { Key = g.Key, Count = g.Count() }),
            ByCategory = filtered.GroupBy(x => x.Property.Category.ToString()).Select(g => new { Key = g.Key, Count = g.Count() }),
            ByTransactionType = filtered.GroupBy(x => x.Listing.TransactionType.ToString()).Select(g => new { Key = g.Key, Count = g.Count() }),
            ByAreaBasis = filtered.GroupBy(x => x.Property.Area.Basis.ToString()).Select(g => new { Key = g.Key, Count = g.Count() }),
            ByFurnishing = filtered.GroupBy(x => rentalTermsMap.TryGetValue(x.Listing.Id, out var t) ? t.Furnishing.ToString() : "Unknown").Select(g => new { Key = g.Key, Count = g.Count() }),
            ByBedrooms = filtered.GroupBy(x => rentalTermsMap.TryGetValue(x.Listing.Id, out var t) && t.Bedrooms.HasValue ? t.Bedrooms.Value.ToString() : "Unknown").Select(g => new { Key = g.Key, Count = g.Count() })
        };

        var relaxedHints = totalCount == 0 && maxPricePaise.HasValue
            ? new[] { $"No exact matches. Try relaxing maxPricePaise to {maxPricePaise.Value + maxPricePaise.Value / 10}." }
            : Array.Empty<string>();

        return Ok(new { TotalCount = totalCount, Page = page, PageSize = pageSize, Items = items, Facets = facets, ExplicitRelaxationHints = relaxedHints });
    }

    [HttpGet("requirement-profiles/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> GetProfileById(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var profile = await db.SavedRequirementProfiles.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);
        if (profile is null) return NotFound();
        if (profile.UserId != currentUser.UserId.Value) return Forbid();

        Response.Headers.ETag = $"\"v{profile.Version}\"";
        return Ok(profile);
    }

    [HttpGet("requirement-profiles")]
    [Authorize]
    public async Task<IActionResult> GetMyProfiles(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var list = await db.SavedRequirementProfiles.AsNoTracking()
            .Where(p => p.UserId == currentUser.UserId.Value)
            .OrderByDescending(p => p.UpdatedAt)
            .ToListAsync(ct);
        return Ok(list);
    }

    [HttpPost("requirement-profiles")]
    [Authorize]
    public async Task<IActionResult> CreateProfile([FromBody] SaveRequirementProfileRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        if (!req.ConsentRecorded)
            return BadRequest(new ProblemDetails { Title = "Explicit consent required for saving requirement profile (SD-005)", Status = 400 });
        if (string.IsNullOrWhiteSpace(req.Name) || req.MinBudgetPaise < 0 || (req.MaxBudgetPaise.HasValue && req.MaxBudgetPaise < req.MinBudgetPaise) || req.MinAreaSqFt < 0 || req.MinBedrooms < 0)
            return BadRequest(new ProblemDetails { Title = "Invalid requirement profile bounds or name (SD-005)", Status = 400 });
        if (req.Criteria.Any(c => PropertyAttributePolicy.IsProhibitedKeyOrLabel(c.Key, c.Key)))
            return UnprocessableEntity(new ProblemDetails { Title = "Prohibited sensitive criteria rejected (SD-004)", Status = 422 });

        var profile = SavedRequirementProfile.Create(
            currentUser.UserId.Value,
            req.Name,
            req.TransactionType,
            JsonSerializer.Serialize(req.Localities ?? []),
            req.MinBudgetPaise,
            req.MaxBudgetPaise,
            req.MinAreaSqFt,
            req.MinBedrooms,
            JsonSerializer.Serialize(req.Criteria ?? []),
            req.AlertsEnabled,
            req.AlertChannel,
            req.AlertFrequency,
            req.ConsentRecorded);

        db.SavedRequirementProfiles.Add(profile);
        await db.SaveChangesAsync(ct);
        Response.Headers.ETag = $"\"v{profile.Version}\"";
        return Created($"/api/v1/catalogue/requirement-profiles/{profile.Id}", profile);
    }

    [HttpPut("requirement-profiles/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> UpdateProfile(Guid id, [FromBody] SaveRequirementProfileRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var profile = await db.SavedRequirementProfiles.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (profile is null) return NotFound();
        if (profile.UserId != currentUser.UserId.Value) return Forbid();

        if (!Request.Headers.TryGetValue("If-Match", out var ifMatch) || string.IsNullOrWhiteSpace(ifMatch.ToString()))
            return StatusCode(428, new ProblemDetails { Title = "If-Match header is required for requirement profile updates", Status = 428 });

        var expectedEtag = $"\"v{profile.Version}\"";
        if (!string.Equals(ifMatch.ToString().Trim(), expectedEtag, StringComparison.Ordinal))
            return StatusCode(412, new ProblemDetails { Title = "Stale requirement profile revision", Status = 412, Detail = $"Expected {expectedEtag}" });

        if (string.IsNullOrWhiteSpace(req.Name) || req.MinBudgetPaise < 0 || (req.MaxBudgetPaise.HasValue && req.MaxBudgetPaise < req.MinBudgetPaise) || req.MinAreaSqFt < 0 || req.MinBedrooms < 0)
            return BadRequest(new ProblemDetails { Title = "Invalid requirement profile bounds or name (SD-005)", Status = 400 });
        if (req.Criteria.Any(c => PropertyAttributePolicy.IsProhibitedKeyOrLabel(c.Key, c.Key)))
            return UnprocessableEntity(new ProblemDetails { Title = "Prohibited sensitive criteria rejected (SD-004)", Status = 422 });

        profile.Update(
            req.Name, req.TransactionType, JsonSerializer.Serialize(req.Localities ?? []),
            req.MinBudgetPaise, req.MaxBudgetPaise, req.MinAreaSqFt, req.MinBedrooms,
            JsonSerializer.Serialize(req.Criteria ?? []), req.AlertsEnabled, req.AlertChannel, req.AlertFrequency);
        await db.SaveChangesAsync(ct);
        Response.Headers.ETag = $"\"v{profile.Version}\"";
        return Ok(profile);
    }

    [HttpDelete("requirement-profiles/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> DeleteProfile(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var profile = await db.SavedRequirementProfiles.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (profile is null) return NotFound();
        if (profile.UserId != currentUser.UserId.Value) return Forbid();

        if (!Request.Headers.TryGetValue("If-Match", out var ifMatch) || string.IsNullOrWhiteSpace(ifMatch.ToString()))
            return StatusCode(428, new ProblemDetails { Title = "If-Match header is required for requirement profile deletion", Status = 428 });

        var expectedEtag = $"\"v{profile.Version}\"";
        if (!string.Equals(ifMatch.ToString().Trim(), expectedEtag, StringComparison.Ordinal))
            return StatusCode(412, new ProblemDetails { Title = "Stale requirement profile revision", Status = 412, Detail = $"Expected {expectedEtag}" });

        try
        {
            var alerts = await commsDb.SavedSearchAlerts.Where(a => a.RequirementProfileId == id && a.IsEnabled).ToListAsync(ct);
            foreach (var alert in alerts) alert.Update(alert.Channel, alert.Frequency, false, alert.QuietStartHourIst, alert.QuietEndHourIst);
        }
        catch (Npgsql.PostgresException ex) when (SchemaReadiness.IsSchemaOrPermissionIssue(ex)) { }

        db.SavedRequirementProfiles.Remove(profile);
        await db.SaveChangesAsync(ct);
        await commsDb.SaveChangesAsync(ct);
        return NoContent();
    }

    /// <summary>
    /// Deterministic rule-based Smart Property Match Engine (SD-008, SD-009, SD-010).
    /// </summary>
    [HttpPost("matches")]
    [AllowAnonymous]
    public async Task<IActionResult> ComputeMatches([FromBody] SmartMatchRequest req, CancellationToken ct)
    {
        MatchPolicyVersion? policy = null;
        try
        {
            policy = await configDb.MatchPolicyVersions.AsNoTracking().FirstOrDefaultAsync(p => p.IsActive, ct);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "42P01") { }
        var minCoverage = policy?.MinCoveragePercent ?? 60;
        var policyVersion = policy?.PolicyVersion ?? 1;

        var txType = req.TransactionType;
        var localities = req.Localities?.Select(l => l.ToLowerInvariant()).ToList() ?? [];
        var maxBudget = req.MaxBudgetPaise;
        var minBedrooms = req.MinBedrooms;
        var criteria = req.Criteria?.ToList() ?? [];

        if (req.ProfileId.HasValue)
        {
            if (currentUser.UserId is null) return Unauthorized();
            var profile = await db.SavedRequirementProfiles.AsNoTracking().FirstOrDefaultAsync(p => p.Id == req.ProfileId.Value, ct);
            if (profile is null) return NotFound();
            if (profile.UserId != currentUser.UserId.Value) return Forbid();

            txType = profile.TransactionType;
            localities = (JsonSerializer.Deserialize<List<string>>(profile.LocalitiesJson) ?? []).Select(l => l.ToLowerInvariant()).ToList();
            maxBudget = profile.MaxBudgetPaise;
            minBedrooms = profile.MinBedrooms;
            criteria = JsonSerializer.Deserialize<List<MatchCriterionInput>>(profile.CriteriaJson) ?? [];
        }

        if (criteria.Any(c => PropertyAttributePolicy.IsProhibitedKeyOrLabel(c.Key, c.Key)))
            return UnprocessableEntity(new ProblemDetails { Title = "Prohibited sensitive matching criterion (SD-010)", Status = 422 });

        var candidates = await (from l in db.Listings.AsNoTracking()
                                join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                                where l.Status == ListingStatus.Published && (!txType.HasValue || l.TransactionType == txType.Value)
                                select new { Listing = l, Property = p }).ToListAsync(ct);

        var candidateIds = candidates.Select(c => c.Listing.Id).ToList();
        Dictionary<Guid, ListingRentalTerms> termsMap = new();
        try
        {
            termsMap = (await db.ListingRentalTerms.AsNoTracking().Where(t => candidateIds.Contains(t.ListingId)).ToListAsync(ct))
                .ToDictionary(t => t.ListingId);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "42P01") { }

        var matchedResults = new List<object>();
        var needsConfirmation = new List<object>();

        foreach (var c in candidates)
        {
            termsMap.TryGetValue(c.Listing.Id, out var terms);
            var matched = new List<string>();
            var unmatched = new List<string>();
            var unknowns = new List<string>();
            var hardFailed = false;
            var hardUnknown = false;

            double totalWeight = 0;
            double earnedWeight = 0;
            double knownWeight = 0;

            void Evaluate(string label, CriterionImportance imp, int weight, bool? matchOutcome)
            {
                if (imp == CriterionImportance.NoPreference) return;
                if (imp == CriterionImportance.MustHave)
                {
                    if (matchOutcome is null) { hardUnknown = true; unknowns.Add(label); }
                    else if (matchOutcome == false) { hardFailed = true; unmatched.Add(label); }
                    else { matched.Add(label); }
                    return;
                }

                if (weight <= 0) return;
                totalWeight += weight;
                if (matchOutcome is null) { unknowns.Add(label); }
                else
                {
                    knownWeight += weight;
                    if (matchOutcome == true) { earnedWeight += weight; matched.Add(label); }
                    else { unmatched.Add(label); }
                }
            }

            if (maxBudget.HasValue)
                Evaluate("BUDGET_WITHIN_LIMIT", CriterionImportance.MustHave, 30, c.Listing.AskingAmount.Paise <= maxBudget.Value);
            if (localities.Count > 0)
                Evaluate("LOCALITY_MATCH", CriterionImportance.MustHave, 25, localities.Contains(c.Property.Locality.ToLowerInvariant()));
            if (minBedrooms.HasValue)
                Evaluate("MIN_BEDROOMS", CriterionImportance.MustHave, 20, terms?.Bedrooms is null ? null : terms.Bedrooms >= minBedrooms.Value);

            foreach (var cr in criteria)
            {
                bool? outcome = cr.Key.ToLowerInvariant() switch
                {
                    "pet_friendly" => terms?.PetFriendly is null ? null : terms.PetFriendly == (cr.DesiredBool ?? true),
                    "smoke_free" => terms?.SmokeFree is null ? null : terms.SmokeFree == (cr.DesiredBool ?? true),
                    "has_lift" => terms?.HasLift is null ? null : terms.HasLift == (cr.DesiredBool ?? true),
                    "parking_car" => terms?.CarParkingCount is null ? null : terms.CarParkingCount >= (int)(cr.MinNumeric ?? 1),
                    "ev_charging" => terms?.HasEvCharging is null ? null : terms.HasEvCharging == (cr.DesiredBool ?? true),
                    "step_free_access" => terms?.HasStepFreeAccess is null ? null : terms.HasStepFreeAccess == (cr.DesiredBool ?? true),
                    "has_ramp" => terms?.HasRamp is null ? null : terms.HasRamp == (cr.DesiredBool ?? true),
                    "power_backup" => terms?.HasPowerBackup is null ? null : terms.HasPowerBackup == (cr.DesiredBool ?? true),
                    "max_lock_in" => terms?.LockInMonths is null ? null : terms.LockInMonths <= (int)(cr.MaxNumeric ?? 0),
                    "min_lease" => terms?.MinLeaseMonths is null ? null : terms.MinLeaseMonths >= (int)(cr.MinNumeric ?? 1),
                    "min_bathrooms" => terms?.Bathrooms is null ? null : terms.Bathrooms >= (int)(cr.MinNumeric ?? 1),
                    "min_balconies" => terms?.Balconies is null ? null : terms.Balconies >= (int)(cr.MinNumeric ?? 1),
                    "arrangement" => terms is null ? null : string.Equals(terms.Arrangement.ToString(), cr.DesiredString, StringComparison.OrdinalIgnoreCase),
                    "furnishing" => terms is null || terms.Furnishing == FurnishingLevel.Unknown ? null : string.Equals(terms.Furnishing.ToString(), cr.DesiredString, StringComparison.OrdinalIgnoreCase),
                    "floor_preference" => terms?.FloorNumber is null ? null : (cr.DesiredString?.ToLowerInvariant() switch
                    {
                        "low" => terms.FloorNumber.Value <= 3,
                        "middle" => terms.FloorNumber.Value >= 4 && terms.FloorNumber.Value <= 10,
                        "high" => terms.FloorNumber.Value > 10,
                        _ => (bool?)null
                    }),
                    _ => null
                };
                Evaluate(cr.Key.ToUpperInvariant(), cr.Importance, cr.Weight, outcome);
            }

            if (hardFailed) continue;
            if (hardUnknown)
            {
                if (req.IncludeNeedsConfirmation)
                    needsConfirmation.Add(new { c.Listing.Id, c.Listing.Headline, UnknownFacts = unknowns });
                continue;
            }

            int? coveragePct = totalWeight > 0 ? (int)Math.Round(100.0 * knownWeight / totalWeight) : null;
            int? scorePct = totalWeight > 0 && coveragePct >= minCoverage
                ? (int)Math.Round(100.0 * earnedWeight / totalWeight)
                : null;
            var scoreStatus = totalWeight == 0
                ? "NoSoftPreferences"
                : (coveragePct >= minCoverage ? "Scored" : "InsufficientInformation");

            matchedResults.Add(new
            {
                c.Listing.Id,
                c.Listing.Headline,
                c.Property.Locality,
                AskingAmountPaise = c.Listing.AskingAmount.Paise,
                MatchScorePercent = scorePct,
                CoveragePercent = coveragePct,
                ScoreStatus = scoreStatus,
                PolicyVersion = policyVersion,
                MatchedReasons = matched,
                UnmatchedReasons = unmatched,
                UnknownFacts = unknowns
            });
        }

        return Ok(new
        {
            PolicyVersion = policyVersion,
            MinCoveragePercent = minCoverage,
            Results = matchedResults,
            NeedsConfirmation = needsConfirmation,
            ExplicitRelaxationSuggestions = matchedResults.Count == 0 && maxBudget.HasValue
                ? new[] { $"Try increasing budget by 10% (up to {maxBudget.Value + maxBudget.Value / 10} paise)" }
                : Array.Empty<string>()
        });
    }

    [HttpGet("compare/smart")]
    [AllowAnonymous]
    public async Task<IActionResult> SmartCompare([FromQuery] string listingIds, CancellationToken ct)
    {
        var ids = (listingIds ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries)
            .Select(s => Guid.TryParse(s, out var g) ? (Guid?)g : null)
            .Where(g => g.HasValue)
            .Select(g => g!.Value)
            .Distinct()
            .Take(4)
            .ToList();

        var rows = await (from l in db.Listings.AsNoTracking()
                          join p in db.Properties.AsNoTracking() on l.PropertyId equals p.Id
                          where ids.Contains(l.Id) && l.Status == ListingStatus.Published
                          select new { Listing = l, Property = p }).ToListAsync(ct);

        if (rows.Count == 0) return Ok(Array.Empty<object>());

        var termsMap = (await db.ListingRentalTerms.AsNoTracking().Where(t => ids.Contains(t.ListingId)).ToListAsync(ct))
            .ToDictionary(t => t.ListingId);
        var approvedMediaCounts = await db.MediaAssets.AsNoTracking()
            .Where(m => ids.Contains(m.ListingId) && m.ReviewStatus == MediaReviewStatus.Approved)
            .GroupBy(m => m.ListingId)
            .Select(g => new { ListingId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.ListingId, x => x.Count, ct);
        var tourSet = (await db.PropertyTours.AsNoTracking()
            .Where(t => ids.Contains(t.ListingId) && t.IsPublished)
            .Select(t => t.ListingId)
            .ToListAsync(ct)).ToHashSet();

        return Ok(rows.Select(r =>
        {
            termsMap.TryGetValue(r.Listing.Id, out var t);
            return new
            {
                r.Listing.Id,
                ListingRevision = r.Listing.Version,
                r.Listing.Headline,
                TransactionType = r.Listing.TransactionType.ToString(),
                AskingAmountPaise = r.Listing.AskingAmount.Paise,
                AreaSqFt = r.Property.Area.Value,
                AreaBasis = r.Property.Area.Basis.ToString(),
                AreaProvenance = "OwnerDeclared",
                r.Property.Locality,
                Bedrooms = t?.Bedrooms,
                Furnishing = t?.Furnishing.ToString() ?? "Unknown",
                RefundableDepositPaise = t?.RefundableDepositPaise,
                MaintenancePaise = t?.MaintenancePaise,
                MaintenanceIncluded = t?.MaintenanceIncluded,
                PetFriendly = t?.PetFriendly,
                CarParkingCount = t?.CarParkingCount,
                ApprovedMediaCount = approvedMediaCounts.GetValueOrDefault(r.Listing.Id, 0),
                Has360Tour = tourSet.Contains(r.Listing.Id),
                BrokerRiskCleared = r.Listing.BrokerRiskCleared
            };
        }));
    }

    /// <summary>
    /// True Cost Calculator for Rental and Purchase (SD-012, SD-013).
    /// </summary>
    [HttpPost("cost-estimates")]
    [AllowAnonymous]
    public IActionResult EstimateTrueCost([FromBody] CostEstimateRequest req)
    {
        if (req.PrincipalOrRentPaise < 0 || req.DownPaymentPaise < 0 || req.TenureMonths < 0)
            return BadRequest(new ProblemDetails { Title = "Amounts and tenure must be non-negative", Status = 400 });

        if (req.TransactionType == TransactionType.Rent)
        {
            var (monthlyRecurring, initialMoveIn) = SmartDiscoveryCalculations.ComputeRentalCost(req);
            var unknownFields = new List<string>();
            if (req.MaintenancePaise == 0 && !req.MaintenanceIncludedInRent) unknownFields.Add("MaintenancePaise");
            if (req.AgreementChargesPaise == 0) unknownFields.Add("AgreementChargesPaise");
            return Ok(new
            {
                TransactionType = "Rent",
                Currency = "INR",
                MonthlyRentPaise = req.PrincipalOrRentPaise,
                MonthlyMaintenancePaise = req.MaintenanceIncludedInRent ? 0L : req.MaintenancePaise,
                MaintenanceIncludedInRent = req.MaintenanceIncludedInRent,
                RefundableDepositPaise = req.RefundableDepositPaise,
                MonthlyRecurringPaise = monthlyRecurring,
                InitialMoveInPaise = initialMoveIn,
                UnknownFields = unknownFields,
                IsEstimateOnly = true,
                AsOfUtc = DateTimeOffset.UtcNow,
                EstimateVsQuoteDisclaimer = "Indicative estimate only; authoritative fees are governed by an accepted ServiceQuote.",
                Assumptions = new[] { "Refundable deposit is excluded from recurring monthly cost.", "Included maintenance is not double-counted." }
            });
        }

        var loanPrincipal = Math.Max(0L, req.PrincipalOrRentPaise - req.DownPaymentPaise);
        var emi = SmartDiscoveryCalculations.ComputeMonthlyEmiPaise(loanPrincipal, req.AnnualInterestRatePercent, req.TenureMonths);
        var statutory = (long)Math.Round(req.PrincipalOrRentPaise * (req.RegistrationAndStampPercent / 100m), MidpointRounding.AwayFromZero);
        var taxOnFee = (long)Math.Round(req.OneTimeServiceFeePaise * (req.TaxPercent / 100m), MidpointRounding.AwayFromZero);
        var totalAcquisition = req.PrincipalOrRentPaise + statutory + req.OneTimeServiceFeePaise + taxOnFee;

        return Ok(new
        {
            TransactionType = "Sale",
            Currency = "INR",
            PropertyPricePaise = req.PrincipalOrRentPaise,
            DownPaymentPaise = req.DownPaymentPaise,
            IndicativeLoanPrincipalPaise = loanPrincipal,
            MonthlyEmiPaise = emi,
            EstimatedRegistrationAndStampPaise = statutory,
            ServiceFeePlusTaxPaise = req.OneTimeServiceFeePaise + taxOnFee,
            TotalAcquisitionEstimatePaise = totalAcquisition,
            IsEstimateOnly = true,
            Disclaimer = "Estimates only; not an invoice, tax advice, or loan sanction."
        });
    }

    /// <summary>
    /// Public, privacy-safe JioGhar Trust Passport (SD-014, BRD V3.1 Sec 11).
    /// </summary>
    [HttpGet("listings/{id:guid}/trust")]
    [AllowAnonymous]
    public async Task<IActionResult> GetTrustPassport(Guid id, CancellationToken ct)
    {
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id && l.Status == ListingStatus.Published, ct);
        if (listing is null) return NotFound();

        var property = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        var identityVerified = property is not null && await verificationDb.IdentityVerificationCases.AsNoTracking()
            .AnyAsync(i => i.UserId == property.PrimaryOwnerUserId && i.Status == VerificationDecisionStatus.Verified, ct);

        var riskCase = await verificationDb.BrokerRiskCases.AsNoTracking().FirstOrDefaultAsync(r => r.ListingId == id, ct);
        var approvedMediaCount = await db.MediaAssets.AsNoTracking()
            .CountAsync(m => m.ListingId == id && m.ReviewStatus == MediaReviewStatus.Approved, ct);
        var docCount = await documentsDb.ChecklistRequirements.AsNoTracking()
            .CountAsync(c => c.CaseId == id && c.Status == RequirementSatisfactionStatus.Accepted, ct);

        return Ok(new
        {
            ListingId = id,
            ListingRevision = listing.Version,
            OwnerIdentityStatus = identityVerified ? "ReviewedForStatedPurpose" : "ReviewPending",
            OwnershipEvidenceStatus = docCount > 0 ? "ReviewedForStatedPurpose" : "OwnerDeclared",
            ApprovedMediaStatus = approvedMediaCount > 0 ? "ReviewedForStatedPurpose" : "NotAvailable",
            AvailabilityConfirmedAtUtc = listing.AvailabilityConfirmedAtUtc,
            BrokerExclusionStatus = listing.BrokerRiskCleared && riskCase?.Decision == RiskCaseDecision.ClearedLegitimateOwner
                ? "ReviewedForStatedPurpose"
                : "ReviewPending",
            LegalReviewStatus = "SeparateTransactionGate",
            Disclaimer = "Trust Passport summarizes review recency and does not replace G0-G6 gates or guarantee legal title."
        });
    }
}
