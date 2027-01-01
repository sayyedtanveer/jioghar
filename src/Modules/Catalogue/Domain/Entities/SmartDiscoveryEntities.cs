using JioGhar.SharedKernel;

namespace JioGhar.Modules.Catalogue.Domain;

public enum FactEvidenceStatus { Unknown = 0, OwnerDeclared = 1, ReviewPending = 2, Verified = 3, Expired = 4 }
public enum FurnishingLevel { Unknown = 0, Unfurnished = 1, SemiFurnished = 2, FullyFurnished = 3 }
public enum AccommodationArrangement { EntireUnit = 1, PrivateRoom = 2, SharedRoom = 3 }
public enum MediaScanStatus { Quarantined = 1, Clean = 2, Rejected = 3 }
public enum MediaReviewStatus { Pending = 1, Approved = 2, Rejected = 3, Withdrawn = 4 }
public enum ShortlistRole { Viewer = 1, Editor = 2 }

/// <summary>
/// Dynamic typed property attribute value bound to a listing revision (SD-002, SD-003).
/// </summary>
public sealed class ListingAttributeValue : Entity<Guid>
{
    public Guid ListingId { get; private set; }
    public int ListingRevision { get; private set; }
    public string AttributeKey { get; private set; } = string.Empty;
    public int DefinitionVersion { get; private set; }
    public string? StringValue { get; private set; }
    public decimal? NumericValue { get; private set; }
    public bool? BoolValue { get; private set; }
    public string? OptionsJson { get; private set; }
    public FactEvidenceStatus EvidenceStatus { get; private set; } = FactEvidenceStatus.OwnerDeclared;
    public DateTimeOffset UpdatedAtUtc { get; private set; }

    private ListingAttributeValue() { }

    public static ListingAttributeValue Set(
        Guid listingId,
        int listingRevision,
        string attributeKey,
        int definitionVersion,
        string? stringValue,
        decimal? numericValue,
        bool? boolValue,
        string? optionsJson,
        FactEvidenceStatus evidenceStatus,
        DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            ListingRevision = listingRevision,
            AttributeKey = attributeKey.Trim().ToLowerInvariant(),
            DefinitionVersion = definitionVersion,
            StringValue = stringValue?.Trim(),
            NumericValue = numericValue,
            BoolValue = boolValue,
            OptionsJson = optionsJson,
            EvidenceStatus = evidenceStatus,
            UpdatedAtUtc = nowUtc
        };
}

/// <summary>
/// Strongly-typed rental, configuration, building, parking, and neutral lifestyle terms (SD-003, SD-004, BRD V3.1 Sec 4).
/// </summary>
public sealed class ListingRentalTerms : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public long? MonthlyRentPaise { get; private set; }
    public long? RefundableDepositPaise { get; private set; }
    public long? MaintenancePaise { get; private set; }
    public bool MaintenanceIncluded { get; private set; }
    public int? AdvanceRentMonths { get; private set; }
    public string FeePayer { get; private set; } = "Owner";
    public bool Negotiable { get; private set; }
    public FurnishingLevel Furnishing { get; private set; } = FurnishingLevel.Unknown;
    public AccommodationArrangement Arrangement { get; private set; } = AccommodationArrangement.EntireUnit;
    public int? MaxOccupancy { get; private set; }
    public int? MinLeaseMonths { get; private set; }
    public int? MaxLeaseMonths { get; private set; }
    public int? LockInMonths { get; private set; }
    public int? NoticePeriodDays { get; private set; }
    public DateOnly? AvailableFrom { get; private set; }
    public int? Bedrooms { get; private set; }
    public int? Bathrooms { get; private set; }
    public int? Balconies { get; private set; }
    public int? FloorNumber { get; private set; }
    public int? TotalFloors { get; private set; }
    public int? PropertyAgeYears { get; private set; }
    public bool? HasLift { get; private set; }
    public int? CarParkingCount { get; private set; }
    public int? TwoWheelerParkingCount { get; private set; }
    public bool? HasEvCharging { get; private set; }
    public bool? HasStepFreeAccess { get; private set; }
    public bool? HasPowerBackup { get; private set; }
    public bool? PetFriendly { get; private set; }
    public bool? SmokeFree { get; private set; }
    public string? ParkingType { get; private set; } // Covered, Open, None
    public bool? HasRamp { get; private set; }
    public string? AmenitiesJson { get; private set; }
    public string? UtilitiesSummary { get; private set; }
    public string? SocietyRulesSummary { get; private set; }

    private ListingRentalTerms() { }

    public static ListingRentalTerms CreateOrUpdate(
        Guid listingId,
        long? monthlyRentPaise,
        long? refundableDepositPaise,
        long? maintenancePaise,
        bool maintenanceIncluded,
        int? advanceRentMonths,
        string? feePayer,
        bool negotiable,
        FurnishingLevel furnishing,
        AccommodationArrangement arrangement,
        int? maxOccupancy,
        int? minLeaseMonths,
        int? maxLeaseMonths,
        int? lockInMonths,
        int? noticePeriodDays,
        DateOnly? availableFrom,
        int? bedrooms,
        int? bathrooms,
        int? balconies,
        int? floorNumber,
        int? totalFloors,
        int? propertyAgeYears,
        bool? hasLift,
        int? carParkingCount,
        int? twoWheelerParkingCount,
        bool? hasEvCharging,
        bool? hasStepFreeAccess,
        bool? hasPowerBackup,
        bool? petFriendly,
        bool? smokeFree,
        string? utilitiesSummary,
        string? societyRulesSummary,
        string? parkingType = null,
        bool? hasRamp = null,
        string? amenitiesJson = null)
    {
        return new ListingRentalTerms
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            MonthlyRentPaise = monthlyRentPaise,
            RefundableDepositPaise = refundableDepositPaise,
            MaintenancePaise = maintenancePaise,
            MaintenanceIncluded = maintenanceIncluded,
            AdvanceRentMonths = advanceRentMonths,
            FeePayer = string.IsNullOrWhiteSpace(feePayer) ? "Owner" : feePayer.Trim(),
            Negotiable = negotiable,
            Furnishing = furnishing,
            Arrangement = arrangement,
            MaxOccupancy = maxOccupancy,
            MinLeaseMonths = minLeaseMonths,
            MaxLeaseMonths = maxLeaseMonths,
            LockInMonths = lockInMonths,
            NoticePeriodDays = noticePeriodDays,
            AvailableFrom = availableFrom,
            Bedrooms = bedrooms,
            Bathrooms = bathrooms,
            Balconies = balconies,
            FloorNumber = floorNumber,
            TotalFloors = totalFloors,
            PropertyAgeYears = propertyAgeYears,
            HasLift = hasLift,
            CarParkingCount = carParkingCount,
            TwoWheelerParkingCount = twoWheelerParkingCount,
            HasEvCharging = hasEvCharging,
            HasStepFreeAccess = hasStepFreeAccess,
            HasPowerBackup = hasPowerBackup,
            PetFriendly = petFriendly,
            SmokeFree = smokeFree,
            ParkingType = parkingType?.Trim(),
            HasRamp = hasRamp,
            AmenitiesJson = string.IsNullOrWhiteSpace(amenitiesJson) ? "[]" : amenitiesJson,
            UtilitiesSummary = utilitiesSummary?.Trim(),
            SocietyRulesSummary = societyRulesSummary?.Trim()
        };
    }

    public void Update(
        long? monthlyRentPaise, long? refundableDepositPaise, long? maintenancePaise, bool maintenanceIncluded,
        int? advanceRentMonths, string? feePayer, bool negotiable, FurnishingLevel furnishing,
        AccommodationArrangement arrangement, int? maxOccupancy, int? minLeaseMonths, int? maxLeaseMonths,
        int? lockInMonths, int? noticePeriodDays, DateOnly? availableFrom, int? bedrooms, int? bathrooms,
        int? balconies, int? floorNumber, int? totalFloors, int? propertyAgeYears, bool? hasLift,
        int? carParkingCount, int? twoWheelerParkingCount, bool? hasEvCharging, bool? hasStepFreeAccess,
        bool? hasPowerBackup, bool? petFriendly, bool? smokeFree, string? utilitiesSummary, string? societyRulesSummary,
        string? parkingType = null, bool? hasRamp = null, string? amenitiesJson = null)
    {
        MonthlyRentPaise = monthlyRentPaise;
        RefundableDepositPaise = refundableDepositPaise;
        MaintenancePaise = maintenancePaise;
        MaintenanceIncluded = maintenanceIncluded;
        AdvanceRentMonths = advanceRentMonths;
        FeePayer = string.IsNullOrWhiteSpace(feePayer) ? "Owner" : feePayer.Trim();
        Negotiable = negotiable;
        Furnishing = furnishing;
        Arrangement = arrangement;
        MaxOccupancy = maxOccupancy;
        MinLeaseMonths = minLeaseMonths;
        MaxLeaseMonths = maxLeaseMonths;
        LockInMonths = lockInMonths;
        NoticePeriodDays = noticePeriodDays;
        AvailableFrom = availableFrom;
        Bedrooms = bedrooms;
        Bathrooms = bathrooms;
        Balconies = balconies;
        FloorNumber = floorNumber;
        TotalFloors = totalFloors;
        PropertyAgeYears = propertyAgeYears;
        HasLift = hasLift;
        CarParkingCount = carParkingCount;
        TwoWheelerParkingCount = twoWheelerParkingCount;
        HasEvCharging = hasEvCharging;
        HasStepFreeAccess = hasStepFreeAccess;
        HasPowerBackup = hasPowerBackup;
        PetFriendly = petFriendly;
        SmokeFree = smokeFree;
        ParkingType = parkingType?.Trim();
        HasRamp = hasRamp;
        AmenitiesJson = string.IsNullOrWhiteSpace(amenitiesJson) ? "[]" : amenitiesJson;
        UtilitiesSummary = utilitiesSummary?.Trim();
        SocietyRulesSummary = societyRulesSummary?.Trim();
        IncrementVersion();
    }
}

/// <summary>
/// Named customer requirement profile with MustHave / NiceToHave / NoPreference criteria (SD-005, SD-008).
/// </summary>
public sealed class SavedRequirementProfile : AggregateRoot<Guid>
{
    public Guid UserId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public TransactionType TransactionType { get; private set; }
    public string LocalitiesJson { get; private set; } = "[]";
    public long? MinBudgetPaise { get; private set; }
    public long? MaxBudgetPaise { get; private set; }
    public decimal? MinAreaSqFt { get; private set; }
    public int? MinBedrooms { get; private set; }
    public string CriteriaJson { get; private set; } = "[]";
    public bool AlertsEnabled { get; private set; }
    public string AlertChannel { get; private set; } = "InApp";
    public string AlertFrequency { get; private set; } = "Daily";
    public bool ConsentRecorded { get; private set; }

    private SavedRequirementProfile() { }

    public static SavedRequirementProfile Create(
        Guid userId,
        string name,
        TransactionType transactionType,
        string localitiesJson,
        long? minBudgetPaise,
        long? maxBudgetPaise,
        decimal? minAreaSqFt,
        int? minBedrooms,
        string criteriaJson,
        bool alertsEnabled,
        string alertChannel,
        string alertFrequency,
        bool consentRecorded)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Profile name is required.");
        return new SavedRequirementProfile
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = name.Trim(),
            TransactionType = transactionType,
            LocalitiesJson = string.IsNullOrWhiteSpace(localitiesJson) ? "[]" : localitiesJson,
            MinBudgetPaise = minBudgetPaise,
            MaxBudgetPaise = maxBudgetPaise,
            MinAreaSqFt = minAreaSqFt,
            MinBedrooms = minBedrooms,
            CriteriaJson = string.IsNullOrWhiteSpace(criteriaJson) ? "[]" : criteriaJson,
            AlertsEnabled = alertsEnabled,
            AlertChannel = string.IsNullOrWhiteSpace(alertChannel) ? "InApp" : alertChannel.Trim(),
            AlertFrequency = string.IsNullOrWhiteSpace(alertFrequency) ? "Daily" : alertFrequency.Trim(),
            ConsentRecorded = consentRecorded
        };
    }

    public void Update(
        string name,
        TransactionType transactionType,
        string localitiesJson,
        long? minBudgetPaise,
        long? maxBudgetPaise,
        decimal? minAreaSqFt,
        int? minBedrooms,
        string criteriaJson,
        bool alertsEnabled,
        string alertChannel,
        string alertFrequency)
    {
        Name = name.Trim();
        TransactionType = transactionType;
        LocalitiesJson = string.IsNullOrWhiteSpace(localitiesJson) ? "[]" : localitiesJson;
        MinBudgetPaise = minBudgetPaise;
        MaxBudgetPaise = maxBudgetPaise;
        MinAreaSqFt = minAreaSqFt;
        MinBedrooms = minBedrooms;
        CriteriaJson = string.IsNullOrWhiteSpace(criteriaJson) ? "[]" : criteriaJson;
        AlertsEnabled = alertsEnabled;
        AlertChannel = string.IsNullOrWhiteSpace(alertChannel) ? "InApp" : alertChannel.Trim();
        AlertFrequency = string.IsNullOrWhiteSpace(alertFrequency) ? "Daily" : alertFrequency.Trim();
        IncrementVersion();
    }
}

/// <summary>
/// 360-degree virtual tour manifest bound to a listing revision (SD-017, SD-018, SD-020).
/// </summary>
public sealed class PropertyTour : AggregateRoot<Guid>
{
    public Guid ListingId { get; private set; }
    public int ListingRevision { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public MediaReviewStatus ReviewStatus { get; private set; } = MediaReviewStatus.Pending;
    public bool IsPublished { get; private set; }
    public Guid CreatedByUserId { get; private set; }
    public Guid? ReviewedByUserId { get; private set; }
    public DateTimeOffset? ReviewedAtUtc { get; private set; }
    public string? ReviewNotes { get; private set; }

    private PropertyTour() { }

    public static PropertyTour Create(Guid listingId, int listingRevision, string title, Guid createdByUserId) =>
        new()
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            ListingRevision = listingRevision,
            Title = string.IsNullOrWhiteSpace(title) ? "360 Virtual Tour" : title.Trim(),
            CreatedByUserId = createdByUserId
        };

    public void Review(Guid reviewerUserId, bool approve, string? notes, DateTimeOffset nowUtc)
    {
        if (reviewerUserId == CreatedByUserId && CreatedByUserId != Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED: Uploader cannot self-approve 360 tour (SD-018).");
        ReviewedByUserId = reviewerUserId;
        ReviewedAtUtc = nowUtc;
        ReviewNotes = notes?.Trim();
        ReviewStatus = approve ? MediaReviewStatus.Approved : MediaReviewStatus.Rejected;
        IsPublished = approve;
        IncrementVersion();
    }

    public void Withdraw()
    {
        ReviewStatus = MediaReviewStatus.Withdrawn;
        IsPublished = false;
        IncrementVersion();
    }
}

public sealed class TourScene : Entity<Guid>
{
    public Guid TourId { get; private set; }
    public Guid MediaAssetId { get; private set; }
    public string RoomLabel { get; private set; } = string.Empty;
    public int SceneOrder { get; private set; }
    public double InitialYawDeg { get; private set; }
    public double InitialPitchDeg { get; private set; }
    public double DefaultFovDeg { get; private set; } = 90;
    public double? FloorPlanX { get; private set; }
    public double? FloorPlanY { get; private set; }
    public DateOnly? CaptureDate { get; private set; }

    private TourScene() { }

    public static TourScene Create(
        Guid tourId,
        Guid mediaAssetId,
        string roomLabel,
        int sceneOrder,
        double initialYawDeg,
        double initialPitchDeg,
        double defaultFovDeg,
        double? floorPlanX,
        double? floorPlanY,
        DateOnly? captureDate) =>
        new()
        {
            Id = Guid.NewGuid(),
            TourId = tourId,
            MediaAssetId = mediaAssetId,
            RoomLabel = roomLabel.Trim(),
            SceneOrder = sceneOrder,
            InitialYawDeg = initialYawDeg,
            InitialPitchDeg = initialPitchDeg,
            DefaultFovDeg = defaultFovDeg <= 0 ? 90 : defaultFovDeg,
            FloorPlanX = floorPlanX,
            FloorPlanY = floorPlanY,
            CaptureDate = captureDate
        };
}

public sealed class TourHotspot : Entity<Guid>
{
    public Guid TourId { get; private set; }
    public Guid FromSceneId { get; private set; }
    public Guid TargetSceneId { get; private set; }
    public double YawDeg { get; private set; }
    public double PitchDeg { get; private set; }
    public string Label { get; private set; } = string.Empty;

    private TourHotspot() { }

    public static TourHotspot Create(Guid tourId, Guid fromSceneId, Guid targetSceneId, double yawDeg, double pitchDeg, string label) =>
        new()
        {
            Id = Guid.NewGuid(),
            TourId = tourId,
            FromSceneId = fromSceneId,
            TargetSceneId = targetSceneId,
            YawDeg = yawDeg,
            PitchDeg = pitchDeg,
            Label = label.Trim()
        };
}

/// <summary>
/// Shared property shortlist with scoped invitations and comments (SD-025).
/// </summary>
public sealed class SharedShortlist : AggregateRoot<Guid>
{
    public Guid OwnerUserId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; private set; }

    private SharedShortlist() { }

    public static SharedShortlist Create(Guid ownerUserId, string name, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            OwnerUserId = ownerUserId,
            Name = string.IsNullOrWhiteSpace(name) ? "Family Shortlist" : name.Trim(),
            CreatedAtUtc = nowUtc
        };
}

public sealed class SharedShortlistMember : Entity<Guid>
{
    public Guid ShortlistId { get; private set; }
    public Guid? MemberUserId { get; private set; }
    public string InviteTokenHash { get; private set; } = string.Empty;
    public ShortlistRole Role { get; private set; } = ShortlistRole.Viewer;
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public DateTimeOffset? RevokedAtUtc { get; private set; }

    private SharedShortlistMember() { }

    public static SharedShortlistMember Create(Guid shortlistId, Guid? memberUserId, string inviteTokenHash, ShortlistRole role, DateTimeOffset expiresAtUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ShortlistId = shortlistId,
            MemberUserId = memberUserId,
            InviteTokenHash = inviteTokenHash,
            Role = role,
            ExpiresAtUtc = expiresAtUtc
        };

    public void Accept(Guid userId) => MemberUserId = userId;
    public void Revoke(DateTimeOffset nowUtc) => RevokedAtUtc ??= nowUtc;
}

public sealed class SharedShortlistItem : Entity<Guid>
{
    public Guid ShortlistId { get; private set; }
    public Guid ListingId { get; private set; }
    public Guid AddedByUserId { get; private set; }
    public DateTimeOffset AddedAtUtc { get; private set; }

    private SharedShortlistItem() { }

    public static SharedShortlistItem Create(Guid shortlistId, Guid listingId, Guid addedByUserId, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ShortlistId = shortlistId,
            ListingId = listingId,
            AddedByUserId = addedByUserId,
            AddedAtUtc = nowUtc
        };
}

public sealed class SharedShortlistComment : Entity<Guid>
{
    public Guid ShortlistId { get; private set; }
    public Guid ListingId { get; private set; }
    public Guid AuthorUserId { get; private set; }
    public string Body { get; private set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; private set; }

    private SharedShortlistComment() { }

    public static SharedShortlistComment Create(Guid shortlistId, Guid listingId, Guid authorUserId, string body, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ShortlistId = shortlistId,
            ListingId = listingId,
            AuthorUserId = authorUserId,
            Body = body.Trim(),
            CreatedAtUtc = nowUtc
        };
}

/// <summary>
/// Approved Point of Interest for locality intelligence (SD-022, SD-023).
/// </summary>
public sealed class LocalityPoi : Entity<Guid>
{
    public string Category { get; private set; } = string.Empty; // Railway, Metro, School, Hospital, Park
    public string Name { get; private set; } = string.Empty;
    public string Locality { get; private set; } = string.Empty;
    public double Latitude { get; private set; }
    public double Longitude { get; private set; }
    public string SourceAttribution { get; private set; } = "OpenStreetMap / Municipal Registry";

    private LocalityPoi() { }

    public static LocalityPoi Create(string category, string name, string locality, double lat, double lng, string sourceAttribution) =>
        new()
        {
            Id = Guid.NewGuid(),
            Category = category.Trim(),
            Name = name.Trim(),
            Locality = locality.Trim(),
            Latitude = lat,
            Longitude = lng,
            SourceAttribution = sourceAttribution.Trim()
        };
}

/// <summary>
/// Deduplicated privacy-safe listing engagement event for Owner Insights (SD-016).
/// </summary>
public sealed class ListingInsightEvent : Entity<Guid>
{
    public Guid ListingId { get; private set; }
    public string EventType { get; private set; } = string.Empty; // View, Save
    public string DedupeKey { get; private set; } = string.Empty;
    public DateOnly EventDate { get; private set; }
    public DateTimeOffset RecordedAtUtc { get; private set; }

    private ListingInsightEvent() { }

    public static ListingInsightEvent Record(Guid listingId, string eventType, string dedupeKey, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            EventType = eventType.Trim(),
            DedupeKey = dedupeKey.Trim(),
            EventDate = DateOnly.FromDateTime(nowUtc.UtcDateTime),
            RecordedAtUtc = nowUtc
        };
}

public enum ImportBatchStatus { DryRun = 1, PendingApproval = 2, ApprovedExecuted = 3, Rejected = 4 }

/// <summary>
/// Immutable authorized bulk property import batch (BFR-059, UX-056).
/// </summary>
public sealed class ImportBatch : AggregateRoot<Guid>
{
    public string SourceName { get; private set; } = string.Empty;
    public string BatchHashSha256 { get; private set; } = string.Empty;
    public int TotalRows { get; private set; }
    public string RowsJson { get; private set; } = "[]";
    public ImportBatchStatus Status { get; private set; } = ImportBatchStatus.DryRun;
    public Guid SubmittedByUserId { get; private set; }
    public Guid? ApprovedByUserId { get; private set; }
    public DateTimeOffset? ApprovedAtUtc { get; private set; }
    public bool OwnerConsentVerified { get; private set; }
    public string? ResultSummaryJson { get; private set; }

    private ImportBatch() { }

    public static ImportBatch CreateDryRun(string sourceName, string batchHashSha256, int totalRows, string rowsJson, Guid submittedByUserId) =>
        new()
        {
            Id = Guid.NewGuid(),
            SourceName = sourceName.Trim(),
            BatchHashSha256 = batchHashSha256,
            TotalRows = totalRows,
            RowsJson = rowsJson,
            Status = ImportBatchStatus.DryRun,
            SubmittedByUserId = submittedByUserId
        };

    public void ExecuteApproved(Guid approverUserId, bool ownerConsentVerified, string resultSummaryJson, DateTimeOffset nowUtc)
    {
        if (approverUserId == SubmittedByUserId && SubmittedByUserId != Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED: Submitter cannot self-approve bulk import batch.");
        if (!ownerConsentVerified)
            throw new InvalidOperationException("OWNER_CONSENT_REQUIRED: Verified owner consent is required for bulk import.");
        if (Status == ImportBatchStatus.ApprovedExecuted)
            throw new InvalidOperationException("BATCH_ALREADY_EXECUTED: Import batch is immutable and already executed.");

        ApprovedByUserId = approverUserId;
        ApprovedAtUtc = nowUtc;
        OwnerConsentVerified = ownerConsentVerified;
        ResultSummaryJson = resultSummaryJson;
        Status = ImportBatchStatus.ApprovedExecuted;
        IncrementVersion();
    }
}
