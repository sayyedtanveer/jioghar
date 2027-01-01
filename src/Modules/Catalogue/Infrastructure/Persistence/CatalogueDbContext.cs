using JioGhar.Application.Abstractions;
using JioGhar.Infrastructure.Shared;
using JioGhar.Modules.Catalogue.Domain;
using Microsoft.EntityFrameworkCore;

namespace JioGhar.Modules.Catalogue.Infrastructure.Persistence;

public sealed class CatalogueDbContext(
    DbContextOptions<CatalogueDbContext> options,
    ICurrentUser currentUser,
    IDateTimeProvider dateTimeProvider)
    : ModuleDbContextBase(options, currentUser, dateTimeProvider)
{
    public DbSet<Property> Properties => Set<Property>();
    public DbSet<Listing> Listings => Set<Listing>();
    public DbSet<ListingRevision> ListingRevisions => Set<ListingRevision>();
    public DbSet<MediaAsset> MediaAssets => Set<MediaAsset>();
    public DbSet<SavedFavorite> SavedFavorites => Set<SavedFavorite>();
    public DbSet<BuyerRequirement> BuyerRequirements => Set<BuyerRequirement>();
    public DbSet<ListingAttributeValue> ListingAttributeValues => Set<ListingAttributeValue>();
    public DbSet<ListingRentalTerms> ListingRentalTerms => Set<ListingRentalTerms>();
    public DbSet<SavedRequirementProfile> SavedRequirementProfiles => Set<SavedRequirementProfile>();
    public DbSet<PropertyTour> PropertyTours => Set<PropertyTour>();
    public DbSet<TourScene> TourScenes => Set<TourScene>();
    public DbSet<TourHotspot> TourHotspots => Set<TourHotspot>();
    public DbSet<SharedShortlist> SharedShortlists => Set<SharedShortlist>();
    public DbSet<SharedShortlistMember> SharedShortlistMembers => Set<SharedShortlistMember>();
    public DbSet<SharedShortlistItem> SharedShortlistItems => Set<SharedShortlistItem>();
    public DbSet<SharedShortlistComment> SharedShortlistComments => Set<SharedShortlistComment>();
    public DbSet<LocalityPoi> LocalityPois => Set<LocalityPoi>();
    public DbSet<ListingInsightEvent> ListingInsightEvents => Set<ListingInsightEvent>();
    public DbSet<ImportBatch> ImportBatches => Set<ImportBatch>();
    public DbSet<OwnerAssistanceGrant> OwnerAssistanceGrants => Set<OwnerAssistanceGrant>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("catalogue");

        modelBuilder.Entity<Property>(b =>
        {
            b.ToTable("properties");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.PrimaryOwnerUserId).HasColumnName("primary_owner_user_id").IsRequired();
            b.Property(x => x.BuildingOrSocietyName).HasColumnName("building_or_society_name").HasMaxLength(200).IsRequired();
            b.Property(x => x.Locality).HasColumnName("locality").HasMaxLength(120).IsRequired();
            b.Property(x => x.Pincode).HasColumnName("pincode").HasMaxLength(10).IsRequired();
            b.Property(x => x.PrivateUnitNumber).HasColumnName("private_unit_number").HasMaxLength(40).IsRequired();
            b.Property(x => x.Category).HasColumnName("category").IsRequired();
            b.Property(x => x.ApproxLatitude).HasColumnName("approx_latitude");
            b.Property(x => x.ApproxLongitude).HasColumnName("approx_longitude");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.OwnsOne(x => x.Area, a =>
            {
                a.Property(p => p.Value).HasColumnName("area_value").HasPrecision(12, 2);
                a.Property(p => p.Basis).HasColumnName("area_basis");
                a.Property(p => p.Unit).HasColumnName("area_unit");
            });

            b.HasIndex(x => new { x.Pincode, x.BuildingOrSocietyName, x.PrivateUnitNumber })
                .HasDatabaseName("ix_properties_duplicate_lookup");
        });

        modelBuilder.Entity<Listing>(b =>
        {
            b.ToTable("listings");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.PropertyId).HasColumnName("property_id").IsRequired();
            b.Property(x => x.TransactionType).HasColumnName("transaction_type").IsRequired();
            b.Property(x => x.Headline).HasColumnName("headline").HasMaxLength(200).IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.OwnerApprovedCurrentRevision).HasColumnName("owner_approved_current_revision");
            b.Property(x => x.VerificationGatePassed).HasColumnName("verification_gate_passed");
            b.Property(x => x.BrokerRiskCleared).HasColumnName("broker_risk_cleared");
            b.Property(x => x.AvailabilityConfirmedAtUtc).HasColumnName("availability_confirmed_at_utc");
            b.Property(x => x.DraftStep).HasColumnName("draft_step").HasDefaultValue(1);
            b.Property(x => x.DraftPayloadJson).HasColumnName("draft_payload_json");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");

            b.OwnsOne(x => x.AskingAmount, m =>
            {
                m.Property(p => p.Paise).HasColumnName("asking_amount_paise");
                m.Property(p => p.Currency).HasColumnName("asking_amount_currency").HasMaxLength(3);
            });
            b.OwnsOne(x => x.SecurityDeposit, m =>
            {
                m.Property(p => p.Paise).HasColumnName("security_deposit_paise");
                m.Property(p => p.Currency).HasColumnName("security_deposit_currency").HasMaxLength(3);
            });
            b.OwnsOne(x => x.MonthlyMaintenance, m =>
            {
                m.Property(p => p.Paise).HasColumnName("monthly_maintenance_paise");
                m.Property(p => p.Currency).HasColumnName("monthly_maintenance_currency").HasMaxLength(3);
            });

            b.HasIndex(x => new { x.Status, x.TransactionType }).HasDatabaseName("ix_listings_status_type");
        });

        modelBuilder.Entity<SavedFavorite>(b =>
        {
            b.ToTable("saved_favorites");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.SavedAtUtc).HasColumnName("saved_at_utc");
            b.HasIndex(x => new { x.UserId, x.ListingId }).IsUnique().HasDatabaseName("ux_saved_favorites_user_listing");
        });

        modelBuilder.Entity<BuyerRequirement>(b =>
        {
            b.ToTable("buyer_requirements");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.BuyerUserId).HasColumnName("buyer_user_id").IsRequired();
            b.Property(x => x.TransactionType).HasColumnName("transaction_type").IsRequired();
            b.Property(x => x.PreferredLocality).HasColumnName("preferred_locality").HasMaxLength(120).IsRequired();
            b.Property(x => x.MinBedrooms).HasColumnName("min_bedrooms");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.OwnsOne(x => x.MaxBudget, m =>
            {
                m.Property(p => p.Paise).HasColumnName("max_budget_paise");
                m.Property(p => p.Currency).HasColumnName("max_budget_currency").HasMaxLength(3);
            });
        });

        modelBuilder.Entity<ListingRevision>(b =>
        {
            b.ToTable("listing_revisions");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.RevisionNumber).HasColumnName("revision_number").IsRequired();
            b.Property(x => x.EditedByUserId).HasColumnName("edited_by_user_id").IsRequired();
            b.Property(x => x.ChangeSummary).HasColumnName("change_summary").HasMaxLength(300).IsRequired();
            b.Property(x => x.SnapshotJson).HasColumnName("snapshot_json");
            b.Property(x => x.RecordedAtUtc).HasColumnName("recorded_at_utc");
            b.HasIndex(x => new { x.ListingId, x.RevisionNumber }).HasDatabaseName("ix_listing_revisions_listing");
        });

        modelBuilder.Entity<MediaAsset>(b =>
        {
            b.ToTable("media_assets");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.UploadedByUserId).HasColumnName("uploaded_by_user_id").IsRequired();
            b.Property(x => x.PrivateObjectKey).HasColumnName("private_object_key").HasMaxLength(300).IsRequired();
            b.Property(x => x.MediaKind).HasColumnName("media_kind").HasMaxLength(20).IsRequired();
            b.Property(x => x.Caption).HasColumnName("caption").HasMaxLength(200);
            b.Property(x => x.SortOrder).HasColumnName("sort_order");
            b.Property(x => x.IsCover).HasColumnName("is_cover");
            b.Property(x => x.UploadedAtUtc).HasColumnName("uploaded_at_utc");
            b.Property(x => x.ScanStatus).HasColumnName("scan_status").HasDefaultValue(MediaScanStatus.Quarantined);
            b.Property(x => x.ReviewStatus).HasColumnName("review_status").HasDefaultValue(MediaReviewStatus.Pending);
            b.Property(x => x.WidthPx).HasColumnName("width_px");
            b.Property(x => x.HeightPx).HasColumnName("height_px");
            b.Property(x => x.ChecksumSha256).HasColumnName("checksum_sha256").HasMaxLength(128);
            b.Property(x => x.CaptureDate).HasColumnName("capture_date");
            b.Property(x => x.DurationSeconds).HasColumnName("duration_seconds");
            b.Property(x => x.HasCaptions).HasColumnName("has_captions");
            b.Property(x => x.ReviewedByUserId).HasColumnName("reviewed_by_user_id");
            b.Property(x => x.ReviewNotes).HasColumnName("review_notes").HasMaxLength(400);
            b.HasIndex(x => x.ListingId).HasDatabaseName("ix_media_assets_listing");
        });

        modelBuilder.Entity<ListingAttributeValue>(b =>
        {
            b.ToTable("listing_attribute_values");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.ListingRevision).HasColumnName("listing_revision").IsRequired();
            b.Property(x => x.AttributeKey).HasColumnName("attribute_key").HasMaxLength(80).IsRequired();
            b.Property(x => x.DefinitionVersion).HasColumnName("definition_version").IsRequired();
            b.Property(x => x.StringValue).HasColumnName("string_value").HasMaxLength(300);
            b.Property(x => x.NumericValue).HasColumnName("numeric_value").HasPrecision(18, 4);
            b.Property(x => x.BoolValue).HasColumnName("bool_value");
            b.Property(x => x.OptionsJson).HasColumnName("options_json").HasColumnType("jsonb");
            b.Property(x => x.EvidenceStatus).HasColumnName("evidence_status").IsRequired();
            b.Property(x => x.UpdatedAtUtc).HasColumnName("updated_at_utc");
            b.HasIndex(x => new { x.ListingId, x.ListingRevision, x.AttributeKey }).IsUnique().HasDatabaseName("ux_listing_attr_rev_key");
            b.HasIndex(x => new { x.AttributeKey, x.BoolValue, x.NumericValue }).HasDatabaseName("ix_listing_attr_search");
        });

        modelBuilder.Entity<ListingRentalTerms>(b =>
        {
            b.ToTable("listing_rental_terms");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.MonthlyRentPaise).HasColumnName("monthly_rent_paise");
            b.Property(x => x.RefundableDepositPaise).HasColumnName("refundable_deposit_paise");
            b.Property(x => x.MaintenancePaise).HasColumnName("maintenance_paise");
            b.Property(x => x.MaintenanceIncluded).HasColumnName("maintenance_included");
            b.Property(x => x.AdvanceRentMonths).HasColumnName("advance_rent_months");
            b.Property(x => x.FeePayer).HasColumnName("fee_payer").HasMaxLength(32).IsRequired();
            b.Property(x => x.Negotiable).HasColumnName("negotiable");
            b.Property(x => x.Furnishing).HasColumnName("furnishing").IsRequired();
            b.Property(x => x.Arrangement).HasColumnName("arrangement").IsRequired();
            b.Property(x => x.MaxOccupancy).HasColumnName("max_occupancy");
            b.Property(x => x.MinLeaseMonths).HasColumnName("min_lease_months");
            b.Property(x => x.MaxLeaseMonths).HasColumnName("max_lease_months");
            b.Property(x => x.LockInMonths).HasColumnName("lock_in_months");
            b.Property(x => x.NoticePeriodDays).HasColumnName("notice_period_days");
            b.Property(x => x.AvailableFrom).HasColumnName("available_from");
            b.Property(x => x.Bedrooms).HasColumnName("bedrooms");
            b.Property(x => x.Bathrooms).HasColumnName("bathrooms");
            b.Property(x => x.Balconies).HasColumnName("balconies");
            b.Property(x => x.FloorNumber).HasColumnName("floor_number");
            b.Property(x => x.TotalFloors).HasColumnName("total_floors");
            b.Property(x => x.PropertyAgeYears).HasColumnName("property_age_years");
            b.Property(x => x.HasLift).HasColumnName("has_lift");
            b.Property(x => x.CarParkingCount).HasColumnName("car_parking_count");
            b.Property(x => x.TwoWheelerParkingCount).HasColumnName("two_wheeler_parking_count");
            b.Property(x => x.HasEvCharging).HasColumnName("has_ev_charging");
            b.Property(x => x.HasStepFreeAccess).HasColumnName("has_step_free_access");
            b.Property(x => x.HasPowerBackup).HasColumnName("has_power_backup");
            b.Property(x => x.PetFriendly).HasColumnName("pet_friendly");
            b.Property(x => x.SmokeFree).HasColumnName("smoke_free");
            b.Property(x => x.ParkingType).HasColumnName("parking_type").HasMaxLength(24);
            b.Property(x => x.HasRamp).HasColumnName("has_ramp");
            b.Property(x => x.AmenitiesJson).HasColumnName("amenities_json").HasColumnType("jsonb");
            b.Property(x => x.UtilitiesSummary).HasColumnName("utilities_summary").HasMaxLength(500);
            b.Property(x => x.SocietyRulesSummary).HasColumnName("society_rules_summary").HasMaxLength(500);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.ListingId).IsUnique().HasDatabaseName("ux_listing_rental_terms_listing");
        });

        modelBuilder.Entity<SavedRequirementProfile>(b =>
        {
            b.ToTable("saved_requirement_profiles");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id").IsRequired();
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
            b.Property(x => x.TransactionType).HasColumnName("transaction_type").IsRequired();
            b.Property(x => x.LocalitiesJson).HasColumnName("localities_json").HasColumnType("jsonb").IsRequired();
            b.Property(x => x.MinBudgetPaise).HasColumnName("min_budget_paise");
            b.Property(x => x.MaxBudgetPaise).HasColumnName("max_budget_paise");
            b.Property(x => x.MinAreaSqFt).HasColumnName("min_area_sqft").HasPrecision(12, 2);
            b.Property(x => x.MinBedrooms).HasColumnName("min_bedrooms");
            b.Property(x => x.CriteriaJson).HasColumnName("criteria_json").HasColumnType("jsonb").IsRequired();
            b.Property(x => x.AlertsEnabled).HasColumnName("alerts_enabled");
            b.Property(x => x.AlertChannel).HasColumnName("alert_channel").HasMaxLength(32).IsRequired();
            b.Property(x => x.AlertFrequency).HasColumnName("alert_frequency").HasMaxLength(32).IsRequired();
            b.Property(x => x.ConsentRecorded).HasColumnName("consent_recorded");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.UserId).HasDatabaseName("ix_saved_req_profiles_user");
        });

        modelBuilder.Entity<PropertyTour>(b =>
        {
            b.ToTable("property_tours");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.ListingRevision).HasColumnName("listing_revision").IsRequired();
            b.Property(x => x.Title).HasColumnName("title").HasMaxLength(160).IsRequired();
            b.Property(x => x.ReviewStatus).HasColumnName("review_status").IsRequired();
            b.Property(x => x.IsPublished).HasColumnName("is_published").IsRequired();
            b.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id");
            b.Property(x => x.ReviewedByUserId).HasColumnName("reviewed_by_user_id");
            b.Property(x => x.ReviewedAtUtc).HasColumnName("reviewed_at_utc");
            b.Property(x => x.ReviewNotes).HasColumnName("review_notes").HasMaxLength(400);
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => new { x.ListingId, x.ListingRevision }).HasDatabaseName("ix_property_tours_listing_rev");
        });

        modelBuilder.Entity<TourScene>(b =>
        {
            b.ToTable("tour_scenes");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.TourId).HasColumnName("tour_id").IsRequired();
            b.Property(x => x.MediaAssetId).HasColumnName("media_asset_id").IsRequired();
            b.Property(x => x.RoomLabel).HasColumnName("room_label").HasMaxLength(80).IsRequired();
            b.Property(x => x.SceneOrder).HasColumnName("scene_order").IsRequired();
            b.Property(x => x.InitialYawDeg).HasColumnName("initial_yaw_deg");
            b.Property(x => x.InitialPitchDeg).HasColumnName("initial_pitch_deg");
            b.Property(x => x.DefaultFovDeg).HasColumnName("default_fov_deg");
            b.Property(x => x.FloorPlanX).HasColumnName("floor_plan_x");
            b.Property(x => x.FloorPlanY).HasColumnName("floor_plan_y");
            b.Property(x => x.CaptureDate).HasColumnName("capture_date");
            b.HasIndex(x => new { x.TourId, x.SceneOrder }).IsUnique().HasDatabaseName("ux_tour_scenes_order");
        });

        modelBuilder.Entity<TourHotspot>(b =>
        {
            b.ToTable("tour_hotspots");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.TourId).HasColumnName("tour_id").IsRequired();
            b.Property(x => x.FromSceneId).HasColumnName("from_scene_id").IsRequired();
            b.Property(x => x.TargetSceneId).HasColumnName("target_scene_id").IsRequired();
            b.Property(x => x.YawDeg).HasColumnName("yaw_deg");
            b.Property(x => x.PitchDeg).HasColumnName("pitch_deg");
            b.Property(x => x.Label).HasColumnName("label").HasMaxLength(100).IsRequired();
            b.HasIndex(x => x.TourId).HasDatabaseName("ix_tour_hotspots_tour");
        });

        modelBuilder.Entity<SharedShortlist>(b =>
        {
            b.ToTable("shared_shortlists");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").IsRequired();
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
            b.Property(x => x.CreatedAtUtc).HasColumnName("created_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.OwnerUserId).HasDatabaseName("ix_shared_shortlists_owner");
        });

        modelBuilder.Entity<SharedShortlistMember>(b =>
        {
            b.ToTable("shared_shortlist_members");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ShortlistId).HasColumnName("shortlist_id").IsRequired();
            b.Property(x => x.MemberUserId).HasColumnName("member_user_id");
            b.Property(x => x.InviteTokenHash).HasColumnName("invite_token_hash").HasMaxLength(128).IsRequired();
            b.Property(x => x.Role).HasColumnName("role").IsRequired();
            b.Property(x => x.ExpiresAtUtc).HasColumnName("expires_at_utc");
            b.Property(x => x.RevokedAtUtc).HasColumnName("revoked_at_utc");
            b.HasIndex(x => x.ShortlistId).HasDatabaseName("ix_shortlist_members_list");
        });

        modelBuilder.Entity<SharedShortlistItem>(b =>
        {
            b.ToTable("shared_shortlist_items");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ShortlistId).HasColumnName("shortlist_id").IsRequired();
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.AddedByUserId).HasColumnName("added_by_user_id");
            b.Property(x => x.AddedAtUtc).HasColumnName("added_at_utc");
            b.HasIndex(x => new { x.ShortlistId, x.ListingId }).IsUnique().HasDatabaseName("ux_shortlist_items_list_listing");
        });

        modelBuilder.Entity<SharedShortlistComment>(b =>
        {
            b.ToTable("shared_shortlist_comments");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ShortlistId).HasColumnName("shortlist_id").IsRequired();
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.AuthorUserId).HasColumnName("author_user_id");
            b.Property(x => x.Body).HasColumnName("body").HasMaxLength(500).IsRequired();
            b.Property(x => x.CreatedAtUtc).HasColumnName("created_at_utc");
            b.HasIndex(x => new { x.ShortlistId, x.ListingId }).HasDatabaseName("ix_shortlist_comments_list_listing");
        });

        modelBuilder.Entity<LocalityPoi>(b =>
        {
            b.ToTable("locality_pois");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.Category).HasColumnName("category").HasMaxLength(40).IsRequired();
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(160).IsRequired();
            b.Property(x => x.Locality).HasColumnName("locality").HasMaxLength(120).IsRequired();
            b.Property(x => x.Latitude).HasColumnName("latitude");
            b.Property(x => x.Longitude).HasColumnName("longitude");
            b.Property(x => x.SourceAttribution).HasColumnName("source_attribution").HasMaxLength(200).IsRequired();
            b.HasIndex(x => new { x.Locality, x.Category }).HasDatabaseName("ix_locality_pois_loc_cat");
        });

        modelBuilder.Entity<ListingInsightEvent>(b =>
        {
            b.ToTable("listing_insight_events");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.EventType).HasColumnName("event_type").HasMaxLength(24).IsRequired();
            b.Property(x => x.DedupeKey).HasColumnName("dedupe_key").HasMaxLength(160).IsRequired();
            b.Property(x => x.EventDate).HasColumnName("event_date").IsRequired();
            b.Property(x => x.RecordedAtUtc).HasColumnName("recorded_at_utc");
            b.HasIndex(x => x.DedupeKey).IsUnique().HasDatabaseName("ux_listing_insight_dedupe");
            b.HasIndex(x => new { x.ListingId, x.EventDate }).HasDatabaseName("ix_listing_insight_listing_date");
        });

        modelBuilder.Entity<ImportBatch>(b =>
        {
            b.ToTable("import_batches");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.SourceName).HasColumnName("source_name").HasMaxLength(120).IsRequired();
            b.Property(x => x.BatchHashSha256).HasColumnName("batch_hash_sha256").HasMaxLength(128).IsRequired();
            b.Property(x => x.TotalRows).HasColumnName("total_rows").IsRequired();
            b.Property(x => x.RowsJson).HasColumnName("rows_json").HasColumnType("jsonb").IsRequired();
            b.Property(x => x.Status).HasColumnName("status").IsRequired();
            b.Property(x => x.SubmittedByUserId).HasColumnName("submitted_by_user_id").IsRequired();
            b.Property(x => x.ApprovedByUserId).HasColumnName("approved_by_user_id");
            b.Property(x => x.ApprovedAtUtc).HasColumnName("approved_at_utc");
            b.Property(x => x.OwnerConsentVerified).HasColumnName("owner_consent_verified");
            b.Property(x => x.ResultSummaryJson).HasColumnName("result_summary_json").HasColumnType("jsonb");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => x.BatchHashSha256).HasDatabaseName("ix_import_batches_hash");
        });

        modelBuilder.Entity<OwnerAssistanceGrant>(b =>
        {
            b.ToTable("owner_assistance_grants");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ListingId).HasColumnName("listing_id").IsRequired();
            b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").IsRequired();
            b.Property(x => x.AssistantUserId).HasColumnName("assistant_user_id").IsRequired();
            b.Property(x => x.Scope).HasColumnName("scope").HasMaxLength(40).IsRequired();
            b.Property(x => x.Purpose).HasColumnName("purpose").HasMaxLength(200).IsRequired();
            b.Property(x => x.ExpiresAtUtc).HasColumnName("expires_at_utc");
            b.Property(x => x.RevokedAtUtc).HasColumnName("revoked_at_utc");
            b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
            b.Property(x => x.CreatedAt).HasColumnName("created_at");
            b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            b.Property(x => x.CreatedBy).HasColumnName("created_by");
            b.Property(x => x.UpdatedBy).HasColumnName("updated_by");
            b.HasIndex(x => new { x.ListingId, x.AssistantUserId }).HasDatabaseName("ix_owner_assistance_listing_asst");
        });
    }
}
