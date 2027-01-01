using JioGhar.SharedKernel;

namespace JioGhar.Modules.Catalogue.Domain;

public enum TransactionType { Sale = 1, Rent = 2 }
public enum PropertyCategory { ResidentialApartment = 1, IndependentHouse = 2, CommercialOfficeShop = 3 }
public enum ListingStatus
{
    Draft = 1,
    Verification = 2,
    ChangesRequested = 3,
    ReadyForOwnerApproval = 4,
    Published = 5,
    Paused = 6,
    UnderOffer = 7,
    Closed = 8,
    Rejected = 9,
    Archived = 10
}

public sealed class Property : AggregateRoot<Guid>
{
    public string BuildingOrSocietyName { get; private set; } = string.Empty;
    public string Locality { get; private set; } = string.Empty;
    public string Pincode { get; private set; } = string.Empty;
    public string PrivateUnitNumber { get; private set; } = string.Empty;
    public PropertyCategory Category { get; private set; }
    public PropertyArea Area { get; private set; } = null!;
    public double ApproxLatitude { get; private set; }
    public double ApproxLongitude { get; private set; }
    public Guid PrimaryOwnerUserId { get; private set; }

    private Property() { }

    public static Property Create(
        Guid primaryOwnerUserId,
        string buildingOrSocietyName,
        string locality,
        string pincode,
        string privateUnitNumber,
        PropertyCategory category,
        PropertyArea area,
        double approxLat,
        double approxLng)
    {
        if (string.IsNullOrWhiteSpace(buildingOrSocietyName)) throw new ArgumentException("Building/Society is required.");
        if (string.IsNullOrWhiteSpace(pincode)) throw new ArgumentException("Pincode is required.");

        return new Property
        {
            Id = Guid.NewGuid(),
            PrimaryOwnerUserId = primaryOwnerUserId,
            BuildingOrSocietyName = buildingOrSocietyName.Trim(),
            Locality = locality.Trim(),
            Pincode = pincode.Trim(),
            PrivateUnitNumber = privateUnitNumber.Trim(),
            Category = category,
            Area = area,
            ApproxLatitude = Math.Round(approxLat, 3),
            ApproxLongitude = Math.Round(approxLng, 3)
        };
    }
}

public sealed class Listing : AggregateRoot<Guid>
{
    public Guid PropertyId { get; private set; }
    public TransactionType TransactionType { get; private set; }
    public Money AskingAmount { get; private set; } = null!;
    public Money? MonthlyMaintenance { get; private set; }
    public Money? SecurityDeposit { get; private set; }
    public string Headline { get; private set; } = string.Empty;
    public ListingStatus Status { get; private set; } = ListingStatus.Draft;
    public bool OwnerApprovedCurrentRevision { get; private set; }
    public bool VerificationGatePassed { get; private set; }
    public bool BrokerRiskCleared { get; private set; }
    public DateTimeOffset? AvailabilityConfirmedAtUtc { get; private set; }
    public int DraftStep { get; private set; } = 1;
    public string? DraftPayloadJson { get; private set; }

    private Listing() { }

    public static Listing CreateDraft(
        Guid propertyId,
        TransactionType transactionType,
        Money askingAmount,
        string headline,
        Money? securityDeposit = null,
        Money? monthlyMaintenance = null)
    {
        if (string.IsNullOrWhiteSpace(headline)) throw new ArgumentException("Headline is required.");

        return new Listing
        {
            Id = Guid.NewGuid(),
            PropertyId = propertyId,
            TransactionType = transactionType,
            AskingAmount = askingAmount,
            SecurityDeposit = securityDeposit,
            MonthlyMaintenance = monthlyMaintenance,
            Headline = headline.Trim(),
            Status = ListingStatus.Draft
        };
    }

    public void SubmitForVerification()
    {
        if (Status != ListingStatus.Draft && Status != ListingStatus.ChangesRequested)
            throw new BusinessRuleValidationException(new InvalidListingTransitionRule(Status, ListingStatus.Verification));

        Status = ListingStatus.Verification;
        IncrementVersion();
    }

    public void ApproveOwnerRevision()
    {
        OwnerApprovedCurrentRevision = true;
        IncrementVersion();
    }

    public void UpdateDraft(int draftStep, string? draftPayloadJson, string? headline, Money? askingAmount)
    {
        if (Status is not (ListingStatus.Draft or ListingStatus.ChangesRequested or ListingStatus.Paused))
            throw new BusinessRuleValidationException(new InvalidListingTransitionRule(Status, ListingStatus.Draft));

        DraftStep = Math.Clamp(draftStep, 1, 10);
        if (draftPayloadJson is not null) DraftPayloadJson = draftPayloadJson;
        if (!string.IsNullOrWhiteSpace(headline)) Headline = headline.Trim();
        if (askingAmount is not null) AskingAmount = askingAmount;
        OwnerApprovedCurrentRevision = false;
        IncrementVersion();
    }

    public void RequestChanges()
    {
        if (Status != ListingStatus.Verification)
            throw new BusinessRuleValidationException(new InvalidListingTransitionRule(Status, ListingStatus.ChangesRequested));

        Status = ListingStatus.ChangesRequested;
        OwnerApprovedCurrentRevision = false;
        IncrementVersion();
    }

    public void Pause()
    {
        if (Status is not (ListingStatus.Published or ListingStatus.Draft))
            throw new BusinessRuleValidationException(new InvalidListingTransitionRule(Status, ListingStatus.Paused));

        Status = ListingStatus.Paused;
        IncrementVersion();
    }

    public void Withdraw()
    {
        if (Status == ListingStatus.Archived || Status == ListingStatus.Closed)
            throw new BusinessRuleValidationException(new InvalidListingTransitionRule(Status, ListingStatus.Archived));

        Status = ListingStatus.Archived;
        IncrementVersion();
    }

    public void ReconfirmAvailability(DateTimeOffset nowUtc)
    {
        if (Status != ListingStatus.Published && Status != ListingStatus.Paused)
            throw new BusinessRuleValidationException(new InvalidListingTransitionRule(Status, ListingStatus.Published));

        Status = ListingStatus.Published;
        AvailabilityConfirmedAtUtc = nowUtc;
        IncrementVersion();
    }

    public void MarkVerificationAndRiskPassed(DateTimeOffset nowUtc)
    {
        VerificationGatePassed = true;
        BrokerRiskCleared = true;
        if (!OwnerApprovedCurrentRevision)
            throw new BusinessRuleValidationException(new OwnerApprovalRequiredBeforePublishRule());

        Status = ListingStatus.Published;
        AvailabilityConfirmedAtUtc = nowUtc;
        IncrementVersion();
    }
}

public sealed class InvalidListingTransitionRule(ListingStatus from, ListingStatus to) : IBusinessRule
{
    public string Code => "INVALID_LISTING_TRANSITION";
    public string Message => $"Cannot transition listing from {from} to {to}.";
    public bool IsBroken() => true;
}

public sealed class OwnerApprovalRequiredBeforePublishRule : IBusinessRule
{
    public string Code => "OWNER_APPROVAL_REQUIRED";
    public string Message => "Owner must approve the current listing revision before publication (BFR-010).";
    public bool IsBroken() => true;
}

public sealed class ListingRevision : Entity<Guid>
{
    public Guid ListingId { get; private set; }
    public int RevisionNumber { get; private set; }
    public Guid EditedByUserId { get; private set; }
    public string ChangeSummary { get; private set; } = string.Empty;
    public string? SnapshotJson { get; private set; }
    public DateTimeOffset RecordedAtUtc { get; private set; }

    private ListingRevision() { }

    public static ListingRevision Record(Guid listingId, int revisionNumber, Guid editedByUserId, string changeSummary, string? snapshotJson, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            RevisionNumber = revisionNumber,
            EditedByUserId = editedByUserId,
            ChangeSummary = changeSummary.Trim(),
            SnapshotJson = snapshotJson,
            RecordedAtUtc = nowUtc
        };
}

public sealed class MediaAsset : Entity<Guid>
{
    public Guid ListingId { get; private set; }
    public Guid UploadedByUserId { get; private set; }
    public string PrivateObjectKey { get; private set; } = string.Empty;
    public string MediaKind { get; private set; } = "photo";
    public string? Caption { get; private set; }
    public int SortOrder { get; private set; }
    public bool IsCover { get; private set; }
    public DateTimeOffset UploadedAtUtc { get; private set; }
    public MediaScanStatus ScanStatus { get; private set; } = MediaScanStatus.Quarantined;
    public MediaReviewStatus ReviewStatus { get; private set; } = MediaReviewStatus.Pending;
    public int? WidthPx { get; private set; }
    public int? HeightPx { get; private set; }
    public string? ChecksumSha256 { get; private set; }
    public DateOnly? CaptureDate { get; private set; }
    public int? DurationSeconds { get; private set; }
    public bool HasCaptions { get; private set; }
    public Guid? ReviewedByUserId { get; private set; }
    public string? ReviewNotes { get; private set; }

    private MediaAsset() { }

    public static MediaAsset Create(Guid listingId, Guid uploadedByUserId, string privateObjectKey, string mediaKind, string? caption, int sortOrder, bool isCover, DateTimeOffset nowUtc) =>
        new()
        {
            Id = Guid.NewGuid(),
            ListingId = listingId,
            UploadedByUserId = uploadedByUserId,
            PrivateObjectKey = privateObjectKey,
            MediaKind = mediaKind.Trim().ToLowerInvariant(),
            Caption = caption?.Trim(),
            SortOrder = sortOrder,
            IsCover = isCover,
            UploadedAtUtc = nowUtc
        };

    public void SetImmersiveMetadata(int? widthPx, int? heightPx, string? checksumSha256, DateOnly? captureDate, int? durationSeconds, bool hasCaptions)
    {
        WidthPx = widthPx;
        HeightPx = heightPx;
        ChecksumSha256 = checksumSha256;
        CaptureDate = captureDate;
        DurationSeconds = durationSeconds;
        HasCaptions = hasCaptions;
    }

    public void MarkScanned(bool clean)
    {
        ScanStatus = clean ? MediaScanStatus.Clean : MediaScanStatus.Rejected;
        if (!clean) ReviewStatus = MediaReviewStatus.Rejected;
    }

    public void Review(Guid reviewerUserId, bool approve, string? notes)
    {
        if (reviewerUserId == UploadedByUserId && UploadedByUserId != Guid.Empty)
            throw new InvalidOperationException("INDEPENDENT_REVIEWER_REQUIRED: Uploader cannot self-approve media (SD-018).");
        if (approve && ScanStatus != MediaScanStatus.Clean)
            throw new InvalidOperationException("MEDIA_NOT_SCANNED_CLEAN: Media must pass security scan before approval.");
        ReviewedByUserId = reviewerUserId;
        ReviewNotes = notes?.Trim();
        ReviewStatus = approve ? MediaReviewStatus.Approved : MediaReviewStatus.Rejected;
    }

    public void Withdraw() => ReviewStatus = MediaReviewStatus.Withdrawn;
}
