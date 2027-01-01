using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Catalogue.Domain;
using JioGhar.Modules.Catalogue.Infrastructure.Persistence;
using JioGhar.SharedKernel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Api.Controllers;

public sealed record RegisterImmersiveMediaRequest(
    string PrivateObjectKey,
    string MediaKind, // photo, floor_plan, panorama_360, video, reel
    string? Caption,
    int? WidthPx,
    int? HeightPx,
    string? ChecksumSha256,
    DateOnly? CaptureDate,
    int? DurationSeconds,
    bool HasCaptions,
    int SortOrder = 0,
    bool IsCover = false);

public sealed record CreateTourRequest(
    string Title,
    IReadOnlyList<TourSceneInput> Scenes,
    IReadOnlyList<TourHotspotInput>? Hotspots);

public sealed record TourSceneInput(
    Guid MediaAssetId,
    string RoomLabel,
    int SceneOrder,
    double InitialYawDeg = 0,
    double InitialPitchDeg = 0,
    double DefaultFovDeg = 90,
    double? FloorPlanX = null,
    double? FloorPlanY = null,
    DateOnly? CaptureDate = null);

public sealed record TourHotspotInput(
    int FromSceneOrder,
    int TargetSceneOrder,
    double YawDeg,
    double PitchDeg,
    string Label);

public sealed record MediaReviewDecisionRequest(bool Approve, string? Notes);

public sealed record UploadImmersiveMediaForm(
    IFormFile File,
    string MediaKind = "photo",
    string? Caption = null,
    int? WidthPx = null,
    int? HeightPx = null);

/// <summary>
/// BRD V3.1 Slice S4: JioGhar 360° Tours, Floor Plans, Reels & Media Security Review (SD-017..SD-021).
/// </summary>
[ApiController]
public sealed class ImmersiveMediaController(
    CatalogueDbContext db,
    IPrivateObjectStore objectStore,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider) : ControllerBase
{
    [HttpPost("/api/v1/listings/{listingId:guid}/media/upload")]
    [Authorize]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> UploadMediaBinary(
        Guid listingId,
        [FromForm] UploadImmersiveMediaForm form,
        CancellationToken ct = default)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var file = form.File;
        if (file is null || file.Length == 0) return BadRequest(new ProblemDetails { Title = "Empty file", Status = 400 });

        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var prop = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null || (prop.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("FieldExecutive") && !User.IsInRole("Administrator")))
            return Forbid();

        var kind = form.MediaKind.Trim().ToLowerInvariant();
        if (kind == "panorama_360")
        {
            if (!form.WidthPx.HasValue || !form.HeightPx.HasValue || form.HeightPx.Value <= 0 || Math.Abs((double)form.WidthPx.Value / form.HeightPx.Value - 2.0) > 0.1)
                return UnprocessableEntity(new ProblemDetails { Title = "Equirectangular 360 panoramas require 2:1 aspect ratio (SD-017)", Status = 422 });
        }

        await using var stream = file.OpenReadStream();
        var key = await objectStore.SaveQuarantineAsync(file.FileName, file.ContentType, stream, cancellationToken: ct);
        var asset = MediaAsset.Create(listingId, currentUser.UserId.Value, key, kind, form.Caption, 0, false, dateTimeProvider.UtcNow);
        asset.SetImmersiveMetadata(form.WidthPx, form.HeightPx, null, DateOnly.FromDateTime(dateTimeProvider.UtcNow.UtcDateTime), null, false);
        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/media/{asset.Id}/download", new
        {
            asset.Id,
            asset.MediaKind,
            ScanStatus = asset.ScanStatus.ToString(),
            ReviewStatus = asset.ReviewStatus.ToString()
        });
    }
    [HttpPost("/api/v1/listings/{listingId:guid}/media/upload-session")]
    [Authorize]
    public async Task<IActionResult> CreateUploadSession(Guid listingId, [FromQuery] string mediaKind = "photo", CancellationToken ct = default)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var prop = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null || (prop.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("FieldExecutive") && !User.IsInRole("Administrator")))
            return Forbid();

        var kind = mediaKind.Trim().ToLowerInvariant();
        var maxBytes = kind is "video" or "reel" ? 52_428_800L : 20_971_520L;
        var sessionId = Guid.NewGuid();
        var objectKey = $"listings/{listingId}/{kind}/{sessionId}";
        return Ok(new
        {
            UploadSessionId = sessionId,
            ListingId = listingId,
            MediaKind = kind,
            PrivateObjectKey = objectKey,
            MaxSizeBytes = maxBytes,
            AllowedMimeTypes = kind is "video" or "reel" ? new[] { "video/mp4", "video/webm" } : new[] { "image/jpeg", "image/png", "image/webp" },
            ExpiresAtUtc = dateTimeProvider.UtcNow.AddMinutes(15)
        });
    }

    [HttpPost("/api/v1/listings/{listingId:guid}/media/register")]
    [Authorize]
    public async Task<IActionResult> RegisterImmersiveMedia(Guid listingId, [FromBody] RegisterImmersiveMediaRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var prop = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null || (prop.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("FieldExecutive") && !User.IsInRole("Administrator")))
            return Forbid();

        var kind = req.MediaKind.Trim().ToLowerInvariant();
        if (kind == "panorama_360")
        {
            if (!req.WidthPx.HasValue || !req.HeightPx.HasValue || req.HeightPx.Value <= 0)
                return BadRequest(new ProblemDetails { Title = "Panorama requires explicit width/height dimensions (SD-017)", Status = 400 });
            var ratio = (double)req.WidthPx.Value / req.HeightPx.Value;
            if (Math.Abs(ratio - 2.0) > 0.1)
                return UnprocessableEntity(new ProblemDetails
                {
                    Title = "Flat photo cannot be registered as 360 panorama (SD-017)",
                    Status = 422,
                    Detail = $"Equirectangular 360 panoramas require 2:1 aspect ratio; got {req.WidthPx}x{req.HeightPx}."
                });
        }

        if (kind == "reel" && req.DurationSeconds is > 60)
            return BadRequest(new ProblemDetails { Title = "Property reels must be 60 seconds or less (SD-021)", Status = 400 });

        var asset = MediaAsset.Create(listingId, currentUser.UserId.Value, req.PrivateObjectKey, kind, req.Caption, req.SortOrder, req.IsCover, dateTimeProvider.UtcNow);
        asset.SetImmersiveMetadata(req.WidthPx, req.HeightPx, req.ChecksumSha256, req.CaptureDate, req.DurationSeconds, req.HasCaptions);
        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync(ct);

        return Created($"/api/v1/catalogue/listings/{listingId}/media", new
        {
            asset.Id,
            asset.MediaKind,
            ScanStatus = asset.ScanStatus.ToString(),
            ReviewStatus = asset.ReviewStatus.ToString()
        });
    }

    [HttpGet("/api/v1/media/queue")]
    [Authorize(Roles = "Administrator,OperationsManager,DocumentReviewer,VerificationReviewer")]
    public async Task<IActionResult> GetModerationQueue([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 50);

        var pendingMedia = await db.MediaAssets.AsNoTracking()
            .Where(m => m.ReviewStatus == MediaReviewStatus.Pending)
            .OrderBy(m => m.UploadedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(m => new
            {
                ItemType = "MediaAsset",
                m.Id,
                m.ListingId,
                m.MediaKind,
                ScanStatus = m.ScanStatus.ToString(),
                ReviewStatus = m.ReviewStatus.ToString(),
                m.WidthPx,
                m.HeightPx,
                m.CaptureDate,
                m.UploadedByUserId,
                PreviewUrl = $"/api/v1/media/{m.Id}/download",
                AllowedActions = m.UploadedByUserId == currentUser.UserId ? Array.Empty<string>() : new[] { "scan", "approve", "reject" }
            })
            .ToListAsync(ct);

        var pendingTours = await db.PropertyTours.AsNoTracking()
            .Where(t => t.ReviewStatus == MediaReviewStatus.Pending)
            .OrderBy(t => t.CreatedAt)
            .Take(pageSize)
            .Select(t => new
            {
                ItemType = "PropertyTour",
                t.Id,
                t.ListingId,
                t.ListingRevision,
                t.Title,
                ReviewStatus = t.ReviewStatus.ToString(),
                t.CreatedByUserId,
                AllowedActions = t.CreatedByUserId == currentUser.UserId ? Array.Empty<string>() : new[] { "approve", "reject" }
            })
            .ToListAsync(ct);

        return Ok(new { Page = page, PageSize = pageSize, Media = pendingMedia, Tours = pendingTours });
    }

    [HttpPost("/api/v1/media/{mediaId:guid}/scan")]
    [Authorize(Roles = "Administrator,OperationsManager,DocumentReviewer,VerificationReviewer")]
    public async Task<IActionResult> MarkScanned(
        Guid mediaId,
        [FromQuery] bool clean = true,
        [FromQuery] string? scannerEngine = null,
        [FromQuery] string? scanReportHash = null,
        CancellationToken ct = default)
    {
        if (clean && (string.IsNullOrWhiteSpace(scannerEngine) || string.IsNullOrWhiteSpace(scanReportHash)))
            return BadRequest(new ProblemDetails { Title = "Verified scannerEngine and scanReportHash are required to mark media clean (SD-018)", Status = 400 });

        var asset = await db.MediaAssets.FirstOrDefaultAsync(m => m.Id == mediaId, ct);
        if (asset is null) return NotFound();
        asset.MarkScanned(clean);
        await db.SaveChangesAsync(ct);
        return Ok(new { asset.Id, ScanStatus = asset.ScanStatus.ToString(), ReviewStatus = asset.ReviewStatus.ToString(), ScannerEngine = scannerEngine, ScanReportHash = scanReportHash });
    }

    [HttpPost("/api/v1/media/{mediaId:guid}/review")]
    [Authorize(Roles = "Administrator,OperationsManager,DocumentReviewer,VerificationReviewer")]
    public async Task<IActionResult> ReviewMedia(Guid mediaId, [FromBody] MediaReviewDecisionRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var asset = await db.MediaAssets.FirstOrDefaultAsync(m => m.Id == mediaId, ct);
        if (asset is null) return NotFound();
        if (asset.UploadedByUserId == currentUser.UserId.Value)
            return Forbid();
        if (req.Approve && asset.ScanStatus != MediaScanStatus.Clean)
            return Conflict(new ProblemDetails { Title = "Media must pass security scan before approval (SD-018)", Status = 409 });

        asset.Review(currentUser.UserId.Value, req.Approve, req.Notes);
        await db.SaveChangesAsync(ct);
        return Ok(new { asset.Id, ReviewStatus = asset.ReviewStatus.ToString() });
    }

    [HttpPost("/api/v1/listings/{listingId:guid}/tours")]
    [Authorize]
    public async Task<IActionResult> CreateTour(Guid listingId, [FromBody] CreateTourRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId, ct);
        if (listing is null) return NotFound();
        var prop = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
        if (prop is null || (prop.PrimaryOwnerUserId != currentUser.UserId.Value && !User.IsInRole("FieldExecutive") && !User.IsInRole("Administrator")))
            return Forbid();

        if (req.Scenes is null || req.Scenes.Count == 0)
            return BadRequest(new ProblemDetails { Title = "At least one panorama scene is required", Status = 400 });

        var assetIds = req.Scenes.Select(s => s.MediaAssetId).Distinct().ToList();
        var assets = await db.MediaAssets.AsNoTracking()
            .Where(m => m.ListingId == listingId && assetIds.Contains(m.Id))
            .ToListAsync(ct);
        if (assets.Count != assetIds.Count || assets.Any(a => a.MediaKind != "panorama_360"))
            return UnprocessableEntity(new ProblemDetails { Title = "All tour scenes must reference valid panorama_360 assets on this listing (SD-017)", Status = 422 });

        var tour = PropertyTour.Create(listingId, listing.Version, req.Title, currentUser.UserId.Value);
        db.PropertyTours.Add(tour);

        var orderToSceneId = new Dictionary<int, Guid>();
        foreach (var s in req.Scenes)
        {
            var scene = TourScene.Create(tour.Id, s.MediaAssetId, s.RoomLabel, s.SceneOrder, s.InitialYawDeg, s.InitialPitchDeg, s.DefaultFovDeg, s.FloorPlanX, s.FloorPlanY, s.CaptureDate);
            db.TourScenes.Add(scene);
            orderToSceneId[s.SceneOrder] = scene.Id;
        }

        if (req.Hotspots is not null)
        {
            foreach (var h in req.Hotspots)
            {
                if (!orderToSceneId.TryGetValue(h.FromSceneOrder, out var fromId) || !orderToSceneId.TryGetValue(h.TargetSceneOrder, out var targetId))
                    return BadRequest(new ProblemDetails { Title = "Hotspot must target scenes within the same tour (SD-020)", Status = 400 });
                db.TourHotspots.Add(TourHotspot.Create(tour.Id, fromId, targetId, h.YawDeg, h.PitchDeg, h.Label));
            }
        }

        await db.SaveChangesAsync(ct);
        return Created($"/api/v1/catalogue/listings/{listingId}/tour", new { tour.Id, tour.Title, ReviewStatus = tour.ReviewStatus.ToString(), SceneCount = req.Scenes.Count });
    }

    [HttpPost("/api/v1/tours/{tourId:guid}/review")]
    [Authorize(Roles = "Administrator,OperationsManager,DocumentReviewer,VerificationReviewer")]
    public async Task<IActionResult> ReviewTour(Guid tourId, [FromBody] MediaReviewDecisionRequest req, CancellationToken ct)
    {
        if (currentUser.UserId is null) return Unauthorized();
        var tour = await db.PropertyTours.FirstOrDefaultAsync(t => t.Id == tourId, ct);
        if (tour is null) return NotFound();
        if (tour.CreatedByUserId == currentUser.UserId.Value)
            return Forbid();

        if (req.Approve)
        {
            var sceneAssetIds = await db.TourScenes.AsNoTracking().Where(s => s.TourId == tourId).Select(s => s.MediaAssetId).ToListAsync(ct);
            var approvedCount = await db.MediaAssets.AsNoTracking()
                .CountAsync(m => sceneAssetIds.Contains(m.Id) && m.ScanStatus == MediaScanStatus.Clean && m.ReviewStatus == MediaReviewStatus.Approved, ct);
            if (approvedCount != sceneAssetIds.Count || sceneAssetIds.Count == 0)
                return Conflict(new ProblemDetails { Title = "All tour panorama assets must be scan-clean and approved before tour approval (SD-018)", Status = 409 });
        }

        tour.Review(currentUser.UserId.Value, req.Approve, req.Notes, dateTimeProvider.UtcNow);
        await db.SaveChangesAsync(ct);
        return Ok(new { tour.Id, ReviewStatus = tour.ReviewStatus.ToString(), tour.IsPublished });
    }

    [HttpGet("/api/v1/catalogue/listings/{listingId:guid}/tour")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicTour(Guid listingId, CancellationToken ct)
    {
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId && l.Status == ListingStatus.Published, ct);
        if (listing is null) return NotFound();

        PropertyTour? tour = null;
        try
        {
            tour = await db.PropertyTours.AsNoTracking()
                .Where(t => t.ListingId == listingId && t.ListingRevision == listing.Version && t.IsPublished && t.ReviewStatus == MediaReviewStatus.Approved)
                .OrderByDescending(t => t.CreatedAt)
                .FirstOrDefaultAsync(ct);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "42P01") { }

        if (tour is null)
            return Ok(new { ListingId = listingId, ListingRevision = listing.Version, Has360Tour = false, Fallback = "gallery" });

        var scenes = await db.TourScenes.AsNoTracking().Where(s => s.TourId == tour.Id).OrderBy(s => s.SceneOrder).ToListAsync(ct);
        var assetIds = scenes.Select(s => s.MediaAssetId).Distinct().ToList();
        var approvedAssets = await db.MediaAssets.AsNoTracking()
            .Where(m => m.ListingId == listingId && assetIds.Contains(m.Id) && m.MediaKind == "panorama_360"
                && m.ScanStatus == MediaScanStatus.Clean && m.ReviewStatus == MediaReviewStatus.Approved)
            .ToDictionaryAsync(m => m.Id, ct);

        var safeScenes = scenes
            .Where(s => approvedAssets.ContainsKey(s.MediaAssetId))
            .Select(s =>
            {
                var a = approvedAssets[s.MediaAssetId];
                return new
                {
                    s.Id,
                    s.MediaAssetId,
                    s.RoomLabel,
                    s.SceneOrder,
                    s.InitialYawDeg,
                    s.InitialPitchDeg,
                    s.DefaultFovDeg,
                    s.FloorPlanX,
                    s.FloorPlanY,
                    a.WidthPx,
                    a.HeightPx,
                    CaptureDate = s.CaptureDate ?? a.CaptureDate,
                    PanoramaUrl = $"/api/v1/media/{a.Id}/download"
                };
            })
            .ToList();

        if (safeScenes.Count == 0)
            return Ok(new { ListingId = listingId, ListingRevision = listing.Version, Has360Tour = false, Fallback = "gallery" });

        var validSceneIds = safeScenes.Select(s => s.Id).ToHashSet();
        var hotspots = (await db.TourHotspots.AsNoTracking().Where(h => h.TourId == tour.Id).ToListAsync(ct))
            .Where(h => validSceneIds.Contains(h.FromSceneId) && validSceneIds.Contains(h.TargetSceneId))
            .Select(h => new { h.Id, h.FromSceneId, h.TargetSceneId, h.YawDeg, h.PitchDeg, h.Label })
            .ToList();

        Response.Headers.ETag = $"\"tour-{tour.Id}-v{listing.Version}\"";
        return Ok(new { ListingId = listingId, Has360Tour = true, tour.Id, tour.Title, tour.ListingRevision, Scenes = safeScenes, Hotspots = hotspots });
    }

    [HttpGet("/api/v1/catalogue/listings/{listingId:guid}/media")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicApprovedMedia(Guid listingId, CancellationToken ct)
    {
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId && l.Status == ListingStatus.Published, ct);
        if (listing is null) return NotFound();

        List<object> media = [];
        try
        {
            media = (await db.MediaAssets.AsNoTracking()
                .Where(m => m.ListingId == listingId && m.ScanStatus == MediaScanStatus.Clean && m.ReviewStatus == MediaReviewStatus.Approved)
                .OrderBy(m => m.SortOrder)
                .Select(m => new
                {
                    m.Id, m.MediaKind, m.Caption, m.WidthPx, m.HeightPx, m.CaptureDate, m.DurationSeconds, m.HasCaptions, m.IsCover,
                    ThumbnailUrl = $"/api/v1/media/{m.Id}/download?variant=thumbnail",
                    DerivativeUrl = $"/api/v1/media/{m.Id}/download?variant=medium",
                    OriginalApprovedUrl = $"/api/v1/media/{m.Id}/download"
                })
                .ToListAsync(ct)).Cast<object>().ToList();
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState is "42P01" or "42703") { }

        Response.Headers.ETag = $"\"media-v{listing.Version}-{media.Count}\"";
        return Ok(media);
    }

    [HttpGet("/api/v1/media/{mediaId:guid}/download")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadApprovedMedia(Guid mediaId, [FromQuery] string? variant = null, CancellationToken ct = default)
    {
        var asset = await db.MediaAssets.AsNoTracking().FirstOrDefaultAsync(m => m.Id == mediaId, ct);
        if (asset is null) return NotFound();

        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == asset.ListingId, ct);
        if (listing is null) return NotFound();

        var isApprovedPublic = listing.Status == ListingStatus.Published
            && asset.ScanStatus == MediaScanStatus.Clean
            && asset.ReviewStatus == MediaReviewStatus.Approved;

        if (!isApprovedPublic)
        {
            if (currentUser.UserId is null) return Forbid();
            var prop = await db.Properties.AsNoTracking().FirstOrDefaultAsync(p => p.Id == listing.PropertyId, ct);
            var isOwnerOrStaff = (prop is not null && prop.PrimaryOwnerUserId == currentUser.UserId.Value)
                || User.IsInRole("Administrator") || User.IsInRole("OperationsManager") || User.IsInRole("DocumentReviewer");
            if (!isOwnerOrStaff) return Forbid();
        }

        try
        {
            var stream = await objectStore.OpenReadAsync(asset.PrivateObjectKey, ct);
            var ext = Path.GetExtension(asset.PrivateObjectKey).ToLowerInvariant();
            var contentType = ext switch
            {
                ".png" => "image/png",
                ".webp" => "image/webp",
                ".mp4" => "video/mp4",
                ".webm" => "video/webm",
                _ => "image/jpeg"
            };
            Response.Headers.ETag = $"\"media-{asset.Id}-v{listing.Version}-{variant ?? "orig"}\"";
            Response.Headers.CacheControl = isApprovedPublic ? "public, max-age=300" : "private, no-store";
            return File(stream, contentType, enableRangeProcessing: true);
        }
        catch (FileNotFoundException)
        {
            return NotFound(new ProblemDetails { Title = "Media binary not found in storage", Status = 404 });
        }
    }

    [HttpGet("/api/v1/catalogue/listings/{listingId:guid}/floor-plan")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicFloorPlans(Guid listingId, CancellationToken ct)
    {
        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId && l.Status == ListingStatus.Published, ct);
        if (listing is null) return NotFound();

        List<object> plans = [];
        try
        {
            plans = (await db.MediaAssets.AsNoTracking()
                .Where(m => m.ListingId == listingId && m.MediaKind == "floor_plan" && m.ScanStatus == MediaScanStatus.Clean && m.ReviewStatus == MediaReviewStatus.Approved)
                .Select(m => (object)new { m.Id, m.Caption, m.WidthPx, m.HeightPx, FloorPlanUrl = $"/api/v1/media/{m.Id}/download", ScaleDisclaimer = "Conceptual layout; verify physical measurements on site." })
                .ToListAsync(ct));
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState is "42P01" or "42703") { }
        return Ok(plans);
    }

    [HttpPost("/api/v1/admin/qa/seed-immersive-fixture/{listingId:guid}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> SeedQaImmersiveFixture(Guid listingId, CancellationToken ct)
    {
        var env = HttpContext.RequestServices.GetRequiredService<IWebHostEnvironment>();
        if (!env.IsDevelopment()) return NotFound();
        if (currentUser.UserId is null) return Unauthorized();

        var listing = await db.Listings.AsNoTracking().FirstOrDefaultAsync(l => l.Id == listingId && l.Status == ListingStatus.Published, ct);
        if (listing is null) return NotFound(new ProblemDetails { Title = "Published listing required for QA immersive fixture", Status = 404 });

        // Deterministic second reviewer ID so UploadedBy != ReviewedBy
        var uploaderId = Guid.Parse("11111111-1111-1111-1111-111111111199");
        var reviewerId = currentUser.UserId.Value == uploaderId ? Guid.NewGuid() : currentUser.UserId.Value;
        var now = dateTimeProvider.UtcNow;
        var captureDate = DateOnly.FromDateTime(now.UtcDateTime);

        // Minimal valid PNG bytes (2048x1024 solid equirectangular PNG for 360, 1280x720 for photos/floorplan)
        static byte[] BuildPng(int w, int h, byte r, byte g, byte b)
        {
            using var ms = new MemoryStream();
            ms.Write([137, 80, 78, 71, 13, 10, 26, 10]); // PNG signature
            static void WriteChunk(Stream s, string type, byte[] data)
            {
                Span<byte> len = stackalloc byte[4];
                System.Buffers.Binary.BinaryPrimitives.WriteInt32BigEndian(len, data.Length);
                s.Write(len);
                var typeBytes = System.Text.Encoding.ASCII.GetBytes(type);
                s.Write(typeBytes);
                s.Write(data);
                uint crc = 0xFFFFFFFF;
                foreach (var x in typeBytes) { crc ^= x; for (int k = 0; k < 8; k++) crc = (crc & 1) != 0 ? (crc >> 1) ^ 0xEDB88320 : crc >> 1; }
                foreach (var x in data) { crc ^= x; for (int k = 0; k < 8; k++) crc = (crc & 1) != 0 ? (crc >> 1) ^ 0xEDB88320 : crc >> 1; }
                crc ^= 0xFFFFFFFF;
                Span<byte> crcBytes = stackalloc byte[4];
                System.Buffers.Binary.BinaryPrimitives.WriteUInt32BigEndian(crcBytes, crc);
                s.Write(crcBytes);
            }
            var ihdr = new byte[13];
            System.Buffers.Binary.BinaryPrimitives.WriteInt32BigEndian(ihdr.AsSpan(0, 4), w);
            System.Buffers.Binary.BinaryPrimitives.WriteInt32BigEndian(ihdr.AsSpan(4, 4), h);
            ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
            WriteChunk(ms, "IHDR", ihdr);
            using var raw = new MemoryStream();
            var row = new byte[1 + w * 3];
            for (int x = 0; x < w; x++) { row[1 + x * 3] = r; row[2 + x * 3] = g; row[3 + x * 3] = b; }
            for (int y = 0; y < h; y++) raw.Write(row);
            using var zms = new MemoryStream();
            using (var zlib = new System.IO.Compression.ZLibStream(zms, System.IO.Compression.CompressionLevel.Fastest, leaveOpen: true))
                zlib.Write(raw.ToArray());
            WriteChunk(ms, "IDAT", zms.ToArray());
            WriteChunk(ms, "IEND", []);
            return ms.ToArray();
        }

        async Task<MediaAsset> AddApprovedAsync(string kind, string caption, int w, int h, byte[] bytes, int sortOrder, bool isCover)
        {
            using var s = new MemoryStream(bytes);
            var key = await objectStore.SaveQuarantineAsync($"{kind}_{sortOrder}.png", "image/png", s, cancellationToken: ct);
            var asset = MediaAsset.Create(listingId, uploaderId, key, kind, caption, sortOrder, isCover, now);
            asset.SetImmersiveMetadata(w, h, null, captureDate, null, false);
            asset.MarkScanned(true);
            asset.Review(reviewerId, true, "QA approved fixture");
            db.MediaAssets.Add(asset);
            return asset;
        }

        var photoBytes = BuildPng(640, 360, 46, 125, 180);
        var pano1Bytes = BuildPng(1024, 512, 34, 139, 120);
        var pano2Bytes = BuildPng(1024, 512, 160, 110, 75);

        var p1 = await AddApprovedAsync("photo", "Living Room Daylight", 640, 360, photoBytes, 1, true);
        var p2 = await AddApprovedAsync("photo", "Kitchen & Dining", 640, 360, photoBytes, 2, false);
        var p3 = await AddApprovedAsync("photo", "Master Bedroom", 640, 360, photoBytes, 3, false);
        var fp = await AddApprovedAsync("floor_plan", "2BHK Floor Plan", 640, 360, photoBytes, 4, false);
        var pano1 = await AddApprovedAsync("panorama_360", "Living Room 360", 1024, 512, pano1Bytes, 5, false);
        var pano2 = await AddApprovedAsync("panorama_360", "Master Bedroom 360", 1024, 512, pano2Bytes, 6, false);

        // Negative pending fixture (must NOT appear in public gallery/tour)
        using var pendingStream = new MemoryStream(photoBytes);
        var pendingKey = await objectStore.SaveQuarantineAsync("pending_negative.png", "image/png", pendingStream, cancellationToken: ct);
        var pendingAsset = MediaAsset.Create(listingId, uploaderId, pendingKey, "photo", "Pending Unapproved Fixture", 99, false, now);
        db.MediaAssets.Add(pendingAsset);

        var tour = PropertyTour.Create(listingId, listing.Version, "QA 360 Walkthrough", uploaderId);
        db.PropertyTours.Add(tour);
        var s1 = TourScene.Create(tour.Id, pano1.Id, "Living Room", 1, 0, 0, 90, 0.3, 0.4, captureDate);
        var s2 = TourScene.Create(tour.Id, pano2.Id, "Master Bedroom", 2, 45, 0, 90, 0.7, 0.6, captureDate);
        db.TourScenes.Add(s1);
        db.TourScenes.Add(s2);
        db.TourHotspots.Add(TourHotspot.Create(tour.Id, s1.Id, s2.Id, 45, 0, "Go to Master Bedroom"));
        db.TourHotspots.Add(TourHotspot.Create(tour.Id, s2.Id, s1.Id, -135, 0, "Back to Living Room"));
        tour.Review(reviewerId, true, "QA 360 tour approved", now);

        await db.SaveChangesAsync(ct);
        return Ok(new
        {
            ListingId = listingId,
            ListingRevision = listing.Version,
            TourId = tour.Id,
            ApprovedPhotoIds = new[] { p1.Id, p2.Id, p3.Id },
            FloorPlanId = fp.Id,
            PanoramaIds = new[] { pano1.Id, pano2.Id },
            PendingNegativeAssetId = pendingAsset.Id
        });
    }
}
