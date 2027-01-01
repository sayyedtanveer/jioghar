using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using JioGhar.Application.Abstractions;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.Modules.Communications.Domain;
using JioGhar.Modules.Communications.Infrastructure.Persistence;
using JioGhar.Modules.CRM.Infrastructure.Persistence;
using JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence;
using JioGhar.Modules.Visits.Domain;
using JioGhar.Modules.Visits.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record ParseSearchRequest(string Query);
public sealed record CommuteEstimateRequest(Guid ListingId, double DestinationLat, double DestinationLng, string Mode = "Transit");
public sealed record CreateShortlistRequest(string Name);
public sealed record InviteShortlistMemberRequest(ShortlistRole Role, int ExpiryHours = 72);
public sealed record AcceptShortlistInviteRequest(string Token);
public sealed record AddShortlistItemRequest(Guid ListingId);
public sealed record AddShortlistCommentRequest(Guid ListingId, string Body);
public sealed record VisitPlanRequest(IReadOnlyList<Guid> ListingIds, DateOnly PreferredDate, int BufferMinutes = 45);
public sealed record UpsertSearchAlertRequest(Guid RequirementProfileId, string Channel, string Frequency, bool IsEnabled, int QuietStartHourIst = 22, int QuietEndHourIst = 7);
public sealed record RecordInsightEventRequest(string EventType);

/// <summary>
/// Deterministic rule-based English/Hindi/Hinglish NL search parser & Haversine distance helper (SD-022..SD-024).
/// </summary>
public static partial class NaturalLanguageSearchParser
{
    private static readonly string[] KnownLocalities = ["panvel", "bandra west", "bandra", "andheri", "powai", "thane", "navi mumbai", "wadala", "dadar", "chembur"];

    public static object Parse(string rawQuery)
    {
        var q = (rawQuery ?? string.Empty).Trim();
        var lower = q.ToLowerInvariant();
        var ambiguities = new List<string>();

        string? intent = null;
        if (lower.Contains("rent") || lower.Contains("kiraya") || lower.Contains("lease") || lower.Contains("hazaar"))
            intent = "Rent";
        if (lower.Contains("buy") || lower.Contains("sale") || lower.Contains("kharid") || lower.Contains("crore") || lower.Contains("lakh"))
            intent = intent == "Rent" ? null : "Sale";
        if (intent is null && (lower.Contains("chahiye") || lower.Contains("bhk")))
            ambiguities.Add("Intent (Buy vs Rent) inferred from budget unit or needs confirmation.");

        var matchedLocalities = KnownLocalities.Where(loc => lower.Contains(loc, StringComparison.Ordinal)).Distinct().ToList();

        int? bhk = null;
        var bhkMatch = BhkRegex().Match(lower);
        if (bhkMatch.Success && int.TryParse(bhkMatch.Groups[1].Value, out var b)) bhk = b;

        long? maxBudgetPaise = null;
        var moneyMatch = MoneyRegex().Match(lower);
        if (moneyMatch.Success && decimal.TryParse(moneyMatch.Groups[1].Value, out var num))
        {
            var unit = moneyMatch.Groups[2].Value.ToLowerInvariant();
            maxBudgetPaise = unit switch
            {
                "k" or "hazaar" or "hazar" => (long)(num * 1_000m * 100m),
                "lakh" or "lac" or "l" => (long)(num * 100_000m * 100m),
                "crore" or "cr" => (long)(num * 10_000_000m * 100m),
                _ => (long)(num * 100m)
            };
            if (unit is "k" or "hazaar" or "hazar" && intent is null) intent = "Rent";
            if (unit is "crore" or "cr" && intent is null) intent = "Sale";
        }

        bool? hasParking = lower.Contains("parking") ? true : null;
        bool? petFriendly = (lower.Contains("pet") || lower.Contains("dog") || lower.Contains("cat")) ? true : null;
        bool? noLockIn = (lower.Contains("no lock-in") || lower.Contains("no lockin") || lower.Contains("bina lock")) ? true : null;
        string? furnishing = lower.Contains("fully furnished") ? "FullyFurnished" : (lower.Contains("semi") ? "SemiFurnished" : (lower.Contains("unfurnished") ? "Unfurnished" : null));

        return new
        {
            OriginalQuery = q,
            Intent = intent,
            Localities = matchedLocalities,
            MinBhk = bhk,
            MaxBudgetPaise = maxBudgetPaise,
            HasParking = hasParking,
            PetFriendly = petFriendly,
            NoLockIn = noLockIn,
            Furnishing = furnishing,
            Ambiguities = ambiguities,
            EditableChips = true
        };
    }

    public static double HaversineKm(double lat1, double lon1, double lat2, double lon2)
    {
        const double R = 6371.0;
        var dLat = (lat2 - lat1) * Math.PI / 180.0;
        var dLon = (lon2 - lon1) * Math.PI / 180.0;
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2)
              + Math.Cos(lat1 * Math.PI / 180.0) * Math.Cos(lat2 * Math.PI / 180.0)
              * Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        return Math.Round(R * 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a)), 2);
    }

    [GeneratedRegex(@"(\d)\s*bhk", RegexOptions.IgnoreCase)]
    private static partial Regex BhkRegex();

    [GeneratedRegex(@"(\d+(?:\.\d+)?)\s*(hazaar|hazar|k|lakh|lac|crore|cr)", RegexOptions.IgnoreCase)]
    private static partial Regex MoneyRegex();
}

/// <summary>
/// BRD V3.1 Slice S5 + S3 Alerts/Insights: Locality Intelligence, Hinglish NL Search, Shared Shortlists, Visit Planner, Search Alerts & Insights.
/// </summary>
[ApiController]
public sealed class LocalityAndCollaborationController(
    CatalogueDbContext catalogueDb,
    CommunicationsDbContext commsDb,
    VisitsDbContext visitsDb,
    CrmDbContext crmDb,
    OffersAndDealsDbContext dealsDb,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost("/api/v1/catalogue/parse-search")]
    [AllowAnonymous]
    public IActionResult ParseNaturalLanguageSearch([FromBody] ParseSearchRequest req)
        => Ok(NaturalLanguageSearchParser.Parse(req.Query));

    [HttpGet("/api/v1/catalogue/listings/{listingId:guid}/locality")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLocalityIntelligence(Guid listingId, CancellationToken ct)
    {
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId && l.Status == ListingStatus.Published, ct);
        if (listing is null) return NotFound();
        var prop = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null) return NotFound();

        var pois = await catalogueDb.LocalityPois.AsNoTracking().ToListAsync(ct);
        var nearby = pois
            .Select(p => new
            {
                p.Category,
                p.Name,
                p.Locality,
                ApproxDistanceKm = NaturalLanguageSearchParser.HaversineKm(prop.ApproxLatitude, prop.ApproxLongitude, p.Latitude, p.Longitude),
                p.SourceAttribution
            })
            .OrderBy(p => p.ApproxDistanceKm)
            .Take(10)
            .ToList();

        return Ok(new
        {
            ListingId = listingId,
            PublicApproxLatitude = prop.ApproxLatitude,
            PublicApproxLongitude = prop.ApproxLongitude,
            DistanceType = "ApproximateStraightLineKm",
            NearbyPois = nearby
        });
    }

    [HttpPost("/api/v1/catalogue/commute-estimates")]
    [AllowAnonymous]
    public async Task<IActionResult> EstimateCommute([FromBody] CommuteEstimateRequest req, CancellationToken ct)
    {
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == req.ListingId && l.Status == ListingStatus.Published, ct);
        if (listing is null) return NotFound();
        var prop = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null) return NotFound();

        var distKm = NaturalLanguageSearchParser.HaversineKm(prop.ApproxLatitude, prop.ApproxLongitude, req.DestinationLat, req.DestinationLng);
        return Ok(new
        {
            req.ListingId,
            req.Mode,
            ApproxStraightLineKm = distKm,
            IsRouteProviderAvailable = false,
            EstimatedTravelMinutes = (int?)null,
            Disclaimer = "External routing provider not active; showing approximate straight-line distance only (SD-023).",
            ComputedAtUtc = dateTimeProvider.UtcNow
        });
    }

    [HttpGet("/api/v1/catalogue/shortlists")]
    [Authorize]
    public async Task<IActionResult> GetMyShortlists(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var memberListIds = await catalogueDb.SharedShortlistMembers.AsNoTracking()
            .Where(m => m.MemberUserId == uid && m.RevokedAtUtc == null && m.ExpiresAtUtc > dateTimeProvider.UtcNow)
            .Select(m => m.ShortlistId)
            .ToListAsync(ct);

        var lists = await catalogueDb.SharedShortlists.AsNoTracking()
            .Where(s => s.OwnerUserId == uid || memberListIds.Contains(s.Id))
            .OrderByDescending(s => s.CreatedAtUtc)
            .ToListAsync(ct);
        return Ok(lists);
    }

    [HttpGet("/api/v1/catalogue/shortlists/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> GetShortlistDetail(Guid id, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var sl = await catalogueDb.SharedShortlists.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sl is null) return NotFound();

        var isMember = sl.OwnerUserId == uid || await catalogueDb.SharedShortlistMembers.AsNoTracking()
            .AnyAsync(m => m.ShortlistId == id && m.MemberUserId == uid && m.RevokedAtUtc == null && m.ExpiresAtUtc > dateTimeProvider.UtcNow, ct);
        if (!isMember) return Forbid();

        var items = await catalogueDb.SharedShortlistItems.AsNoTracking().Where(i => i.ShortlistId == id).ToListAsync(ct);
        var comments = await catalogueDb.SharedShortlistComments.AsNoTracking().Where(c => c.ShortlistId == id).ToListAsync(ct);
        var members = await catalogueDb.SharedShortlistMembers.AsNoTracking()
            .Where(m => m.ShortlistId == id && m.RevokedAtUtc == null)
            .Select(m => new { m.Id, m.MemberUserId, Role = m.Role.ToString(), m.ExpiresAtUtc })
            .ToListAsync(ct);

        return Ok(new { sl.Id, sl.Name, sl.OwnerUserId, Items = items, Comments = comments, Members = members });
    }

    [HttpDelete("/api/v1/catalogue/shortlists/{id:guid}/items/{listingId:guid}")]
    [Authorize]
    public async Task<IActionResult> RemoveShortlistItem(Guid id, Guid listingId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var sl = await catalogueDb.SharedShortlists.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sl is null) return NotFound();
        var isEditor = sl.OwnerUserId == uid || await catalogueDb.SharedShortlistMembers.AsNoTracking()
            .AnyAsync(m => m.ShortlistId == id && m.MemberUserId == uid && m.Role == ShortlistRole.Editor && m.RevokedAtUtc == null && m.ExpiresAtUtc > dateTimeProvider.UtcNow, ct);
        if (!isEditor) return Forbid();

        var item = await catalogueDb.SharedShortlistItems.FirstOrDefaultAsync(i => i.ShortlistId == id && i.ListingId == listingId, ct);
        if (item is null) return NotFound();
        catalogueDb.SharedShortlistItems.Remove(item);
        await catalogueDb.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("/api/v1/catalogue/shortlists")]
    [Authorize]
    public async Task<IActionResult> CreateShortlist([FromBody] CreateShortlistRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var sl = SharedShortlist.Create(currentUser.UserId.Value, req.Name, dateTimeProvider.UtcNow);
        catalogueDb.SharedShortlists.Add(sl);
        await catalogueDb.SaveChangesAsync(ct);
        return Created($"/api/v1/catalogue/shortlists/{sl.Id}", sl);
    }

    [HttpPost("/api/v1/catalogue/shortlists/{id:guid}/invite")]
    [Authorize]
    public async Task<IActionResult> InviteMember(Guid id, [FromBody] InviteShortlistMemberRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var sl = await catalogueDb.SharedShortlists.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sl is null) return NotFound();
        if (sl.OwnerUserId != currentUser.UserId.Value) return Forbid();

        var rawToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(24));
        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawToken)));
        var member = SharedShortlistMember.Create(id, null, hash, req.Role, dateTimeProvider.UtcNow.AddHours(Math.Clamp(req.ExpiryHours, 1, 168)));
        catalogueDb.SharedShortlistMembers.Add(member);
        await catalogueDb.SaveChangesAsync(ct);

        return Ok(new { MemberId = member.Id, InviteToken = rawToken, member.Role, member.ExpiresAtUtc });
    }

    [HttpPost("/api/v1/catalogue/shortlists/accept-invite")]
    [Authorize]
    public async Task<IActionResult> AcceptInvite([FromBody] AcceptShortlistInviteRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(req.Token)));
        var member = await catalogueDb.SharedShortlistMembers.FirstOrDefaultAsync(m => m.InviteTokenHash == hash, ct);
        if (member is null || member.RevokedAtUtc != null || member.ExpiresAtUtc <= dateTimeProvider.UtcNow)
            return Forbid();

        member.Accept(currentUser.UserId.Value);
        await catalogueDb.SaveChangesAsync(ct);
        return Ok(new { member.ShortlistId, member.Role });
    }

    [HttpPost("/api/v1/catalogue/shortlists/{id:guid}/items")]
    [Authorize]
    public async Task<IActionResult> AddItem(Guid id, [FromBody] AddShortlistItemRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var sl = await catalogueDb.SharedShortlists.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sl is null) return NotFound();

        var isEditor = sl.OwnerUserId == uid || await catalogueDb.SharedShortlistMembers.AsNoTracking()
            .AnyAsync(m => m.ShortlistId == id && m.MemberUserId == uid && m.Role == ShortlistRole.Editor && m.RevokedAtUtc == null && m.ExpiresAtUtc > dateTimeProvider.UtcNow, ct);
        if (!isEditor) return Forbid();

        var isPublished = await catalogueDb.Listings.AsNoTracking().AnyAsync(l => l.Id == req.ListingId && l.Status == ListingStatus.Published, ct);
        if (!isPublished) return BadRequest(new ProblemDetails { Title = "Only published listings can be shortlisted", Status = 400 });

        var item = SharedShortlistItem.Create(id, req.ListingId, uid, dateTimeProvider.UtcNow);
        catalogueDb.SharedShortlistItems.Add(item);
        await catalogueDb.SaveChangesAsync(ct);
        return Created($"/api/v1/catalogue/shortlists/{id}", item);
    }

    [HttpPost("/api/v1/catalogue/shortlists/{id:guid}/comments")]
    [Authorize]
    public async Task<IActionResult> AddComment(Guid id, [FromBody] AddShortlistCommentRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var sl = await catalogueDb.SharedShortlists.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sl is null) return NotFound();

        var isMember = sl.OwnerUserId == uid || await catalogueDb.SharedShortlistMembers.AsNoTracking()
            .AnyAsync(m => m.ShortlistId == id && m.MemberUserId == uid && m.RevokedAtUtc == null && m.ExpiresAtUtc > dateTimeProvider.UtcNow, ct);
        if (!isMember) return Forbid();

        var comment = SharedShortlistComment.Create(id, req.ListingId, uid, req.Body, dateTimeProvider.UtcNow);
        catalogueDb.SharedShortlistComments.Add(comment);
        await catalogueDb.SaveChangesAsync(ct);
        return Ok(comment);
    }

    [HttpDelete("/api/v1/catalogue/shortlists/{id:guid}/members/{memberId:guid}")]
    [Authorize]
    public async Task<IActionResult> RevokeMember(Guid id, Guid memberId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var sl = await catalogueDb.SharedShortlists.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
        if (sl is null) return NotFound();
        if (sl.OwnerUserId != currentUser.UserId.Value) return Forbid();

        var member = await catalogueDb.SharedShortlistMembers.FirstOrDefaultAsync(m => m.Id == memberId && m.ShortlistId == id, ct);
        if (member is null) return NotFound();
        member.Revoke(dateTimeProvider.UtcNow);
        await catalogueDb.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("/api/v1/visits/plans")]
    [Authorize]
    public async Task<IActionResult> PlanVisits([FromBody] VisitPlanRequest req, CancellationToken ct)
    {
        var dayStart = new DateTimeOffset(req.PreferredDate.ToDateTime(new TimeOnly(10, 0)), TimeSpan.FromMinutes(330)).ToUniversalTime();
        var existingVisits = await visitsDb.Visits.AsNoTracking()
            .Where(v => req.ListingIds.Contains(v.ListingId) && v.Status == VisitStatus.Confirmed && v.SlotEndUtc >= dayStart)
            .ToListAsync(ct);

        var suggestions = new List<object>();
        var cursor = dayStart;
        foreach (var lid in req.ListingIds.Distinct().Take(5))
        {
            while (existingVisits.Any(v => v.ListingId == lid && v.SlotStartUtc < cursor.AddMinutes(45) && v.SlotEndUtc > cursor))
                cursor = cursor.AddMinutes(60);

            suggestions.Add(new
            {
                ListingId = lid,
                SuggestedStartUtc = cursor,
                SuggestedEndUtc = cursor.AddMinutes(45),
                RequiresIndividualAtomicBooking = true
            });
            cursor = cursor.AddMinutes(45 + Math.Clamp(req.BufferMinutes, 15, 120));
        }

        return Ok(new { req.PreferredDate, Suggestions = suggestions });
    }

    [HttpGet("/api/v1/communications/search-alerts")]
    [Authorize]
    public async Task<IActionResult> GetMySearchAlerts(CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var alerts = await commsDb.SavedSearchAlerts.AsNoTracking()
            .Where(a => a.UserId == currentUser.UserId.Value)
            .ToListAsync(ct);
        return Ok(alerts);
    }

    [HttpPut("/api/v1/communications/search-alerts")]
    [Authorize]
    public async Task<IActionResult> UpsertSearchAlert([FromBody] UpsertSearchAlertRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var uid = currentUser.UserId.Value;
        var profileExists = await catalogueDb.SavedRequirementProfiles.AsNoTracking()
            .AnyAsync(p => p.Id == req.RequirementProfileId && p.UserId == uid, ct);
        if (!profileExists) return NotFound();

        var existing = await commsDb.SavedSearchAlerts.FirstOrDefaultAsync(a => a.UserId == uid && a.RequirementProfileId == req.RequirementProfileId, ct);
        if (existing is null)
        {
            existing = SavedSearchAlertSubscription.Upsert(uid, req.RequirementProfileId, req.Channel, req.Frequency, req.IsEnabled, req.QuietStartHourIst, req.QuietEndHourIst);
            commsDb.SavedSearchAlerts.Add(existing);
        }
        else
        {
            existing.Update(req.Channel, req.Frequency, req.IsEnabled, req.QuietStartHourIst, req.QuietEndHourIst);
        }

        await commsDb.SaveChangesAsync(ct);
        return Ok(existing);
    }

    [HttpPost("/api/v1/catalogue/listings/{listingId:guid}/insight-event")]
    [AllowAnonymous]
    public async Task<IActionResult> RecordInsightEvent(Guid listingId, [FromBody] RecordInsightEventRequest req, CancellationToken ct)
    {
        var actorKey = currentUser.UserId?.ToString() ?? HttpContext.Connection.RemoteIpAddress?.ToString() ?? "anon";
        var today = DateOnly.FromDateTime(dateTimeProvider.UtcNow.UtcDateTime);
        var dedupeKey = $"{listingId}:{req.EventType.ToLowerInvariant()}:{actorKey}:{today:yyyyMMdd}";
        var exists = await catalogueDb.ListingInsightEvents.AnyAsync(e => e.DedupeKey == dedupeKey, ct);
        if (!exists)
        {
            catalogueDb.ListingInsightEvents.Add(ListingInsightEvent.Record(listingId, req.EventType, dedupeKey, dateTimeProvider.UtcNow));
            await catalogueDb.SaveChangesAsync(ct);
        }
        return NoContent();
    }

    [HttpGet("/api/v1/reporting/owner-listings/{listingId:guid}/insights")]
    [Authorize]
    public async Task<IActionResult> GetOwnerListingInsights(Guid listingId, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await catalogueDb.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var prop = await catalogueDb.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null || (prop.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("Administrator")))
            return Forbid();

        var views = await catalogueDb.ListingInsightEvents.CountAsync(e => e.ListingId == listingId && e.EventType == "View", ct);
        var saves = await catalogueDb.SavedFavorites.CountAsync(f => f.ListingId == listingId, ct);
        var enquiries = await crmDb.Leads.CountAsync(l => l.ListingId == listingId, ct);
        var visits = await visitsDb.Visits.CountAsync(v => v.ListingId == listingId, ct);
        var offers = await dealsDb.Offers.CountAsync(o => o.ListingId == listingId, ct);

        return Ok(new
        {
            ListingId = listingId,
            DeduplicatedViews = views,
            Saves = saves,
            Enquiries = enquiries,
            Visits = visits,
            Offers = offers,
            FreshnessUtc = dateTimeProvider.UtcNow
        });
    }

    [HttpGet("/api/v1/reporting/demand")]
    [Authorize(Roles = "Administrator,OperationsManager")]
    public async Task<IActionResult> GetAggregatedDemandInsights([FromQuery] int minCohortSize = 10, CancellationToken ct = default)
    {
        var threshold = Math.Max(10, minCohortSize);
        List<DemandCohortAggregate> cohorts;
        try
        {
            // Count distinct profile owners in the database, never transfer raw private profiles.
            cohorts = await catalogueDb.SavedRequirementProfiles.AsNoTracking()
                .Where(p => p.ConsentRecorded)
                .GroupBy(p => new { p.TransactionType, p.MinBedrooms })
                .Select(g => new DemandCohortAggregate(g.Key.TransactionType, g.Key.MinBedrooms, g.Select(p => p.UserId).Distinct().Count()))
                .ToListAsync(ct);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "42P01")
        {
            return StatusCode(503, new ProblemDetails
            {
                Title = "Demand insights table awaiting SQL migration 0038",
                Status = 503,
                Detail = "Execute database/15_incremental_updates/0038_catalogue_v31_discovery_media_shortlists.sql on jioghar_dev."
            });
        }
        var groups = cohorts
            .Select(g => new { TransactionType = g.TransactionType.ToString(), g.MinBedrooms,
                DemandCount = g.DistinctOwners < threshold ? (int?)null : g.DistinctOwners,
                Suppressed = g.DistinctOwners < threshold })
            .ToList();

        return Ok(new { MinCohortThreshold = threshold, Metric = "distinct-profile-owners", Cohorts = groups });
    }

    private sealed record DemandCohortAggregate(TransactionType TransactionType, int? MinBedrooms, int DistinctOwners);
}
