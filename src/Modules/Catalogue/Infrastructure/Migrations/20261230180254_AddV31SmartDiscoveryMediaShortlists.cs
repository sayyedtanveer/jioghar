using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Catalogue.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddV31SmartDiscoveryMediaShortlists : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateOnly>(
                name: "capture_date",
                schema: "catalogue",
                table: "media_assets",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "checksum_sha256",
                schema: "catalogue",
                table: "media_assets",
                type: "character varying(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "duration_seconds",
                schema: "catalogue",
                table: "media_assets",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "has_captions",
                schema: "catalogue",
                table: "media_assets",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "height_px",
                schema: "catalogue",
                table: "media_assets",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "review_notes",
                schema: "catalogue",
                table: "media_assets",
                type: "character varying(400)",
                maxLength: 400,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "review_status",
                schema: "catalogue",
                table: "media_assets",
                type: "integer",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.AddColumn<Guid>(
                name: "reviewed_by_user_id",
                schema: "catalogue",
                table: "media_assets",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "scan_status",
                schema: "catalogue",
                table: "media_assets",
                type: "integer",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.AddColumn<int>(
                name: "width_px",
                schema: "catalogue",
                table: "media_assets",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "listing_attribute_values",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_revision = table.Column<int>(type: "integer", nullable: false),
                    attribute_key = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    definition_version = table.Column<int>(type: "integer", nullable: false),
                    string_value = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    numeric_value = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    bool_value = table.Column<bool>(type: "boolean", nullable: true),
                    options_json = table.Column<string>(type: "jsonb", nullable: true),
                    evidence_status = table.Column<int>(type: "integer", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_listing_attribute_values", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "listing_insight_events",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    event_type = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false),
                    dedupe_key = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    event_date = table.Column<DateOnly>(type: "date", nullable: false),
                    recorded_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_listing_insight_events", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "listing_rental_terms",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    monthly_rent_paise = table.Column<long>(type: "bigint", nullable: true),
                    refundable_deposit_paise = table.Column<long>(type: "bigint", nullable: true),
                    maintenance_paise = table.Column<long>(type: "bigint", nullable: true),
                    maintenance_included = table.Column<bool>(type: "boolean", nullable: false),
                    advance_rent_months = table.Column<int>(type: "integer", nullable: true),
                    fee_payer = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    negotiable = table.Column<bool>(type: "boolean", nullable: false),
                    furnishing = table.Column<int>(type: "integer", nullable: false),
                    arrangement = table.Column<int>(type: "integer", nullable: false),
                    max_occupancy = table.Column<int>(type: "integer", nullable: true),
                    min_lease_months = table.Column<int>(type: "integer", nullable: true),
                    max_lease_months = table.Column<int>(type: "integer", nullable: true),
                    lock_in_months = table.Column<int>(type: "integer", nullable: true),
                    notice_period_days = table.Column<int>(type: "integer", nullable: true),
                    available_from = table.Column<DateOnly>(type: "date", nullable: true),
                    bedrooms = table.Column<int>(type: "integer", nullable: true),
                    bathrooms = table.Column<int>(type: "integer", nullable: true),
                    balconies = table.Column<int>(type: "integer", nullable: true),
                    floor_number = table.Column<int>(type: "integer", nullable: true),
                    total_floors = table.Column<int>(type: "integer", nullable: true),
                    property_age_years = table.Column<int>(type: "integer", nullable: true),
                    has_lift = table.Column<bool>(type: "boolean", nullable: true),
                    car_parking_count = table.Column<int>(type: "integer", nullable: true),
                    two_wheeler_parking_count = table.Column<int>(type: "integer", nullable: true),
                    has_ev_charging = table.Column<bool>(type: "boolean", nullable: true),
                    has_step_free_access = table.Column<bool>(type: "boolean", nullable: true),
                    has_power_backup = table.Column<bool>(type: "boolean", nullable: true),
                    pet_friendly = table.Column<bool>(type: "boolean", nullable: true),
                    smoke_free = table.Column<bool>(type: "boolean", nullable: true),
                    utilities_summary = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    society_rules_summary = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_listing_rental_terms", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "locality_pois",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    category = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    locality = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    latitude = table.Column<double>(type: "double precision", nullable: false),
                    longitude = table.Column<double>(type: "double precision", nullable: false),
                    source_attribution = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_locality_pois", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "property_tours",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_revision = table.Column<int>(type: "integer", nullable: false),
                    title = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    review_status = table.Column<int>(type: "integer", nullable: false),
                    is_published = table.Column<bool>(type: "boolean", nullable: false),
                    created_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    reviewed_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    reviewed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    review_notes = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_property_tours", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "saved_requirement_profiles",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    transaction_type = table.Column<int>(type: "integer", nullable: false),
                    localities_json = table.Column<string>(type: "jsonb", nullable: false),
                    min_budget_paise = table.Column<long>(type: "bigint", nullable: true),
                    max_budget_paise = table.Column<long>(type: "bigint", nullable: true),
                    min_area_sqft = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: true),
                    min_bedrooms = table.Column<int>(type: "integer", nullable: true),
                    criteria_json = table.Column<string>(type: "jsonb", nullable: false),
                    alerts_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    alert_channel = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    alert_frequency = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    consent_recorded = table.Column<bool>(type: "boolean", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_saved_requirement_profiles", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "shared_shortlist_comments",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    shortlist_id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    author_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    body = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_shared_shortlist_comments", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "shared_shortlist_items",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    shortlist_id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    added_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    added_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_shared_shortlist_items", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "shared_shortlist_members",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    shortlist_id = table.Column<Guid>(type: "uuid", nullable: false),
                    member_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    invite_token_hash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    role = table.Column<int>(type: "integer", nullable: false),
                    expires_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    revoked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_shared_shortlist_members", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "shared_shortlists",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    owner_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_shared_shortlists", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "tour_hotspots",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tour_id = table.Column<Guid>(type: "uuid", nullable: false),
                    from_scene_id = table.Column<Guid>(type: "uuid", nullable: false),
                    target_scene_id = table.Column<Guid>(type: "uuid", nullable: false),
                    yaw_deg = table.Column<double>(type: "double precision", nullable: false),
                    pitch_deg = table.Column<double>(type: "double precision", nullable: false),
                    label = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tour_hotspots", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "tour_scenes",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tour_id = table.Column<Guid>(type: "uuid", nullable: false),
                    media_asset_id = table.Column<Guid>(type: "uuid", nullable: false),
                    room_label = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    scene_order = table.Column<int>(type: "integer", nullable: false),
                    initial_yaw_deg = table.Column<double>(type: "double precision", nullable: false),
                    initial_pitch_deg = table.Column<double>(type: "double precision", nullable: false),
                    default_fov_deg = table.Column<double>(type: "double precision", nullable: false),
                    floor_plan_x = table.Column<double>(type: "double precision", nullable: true),
                    floor_plan_y = table.Column<double>(type: "double precision", nullable: true),
                    capture_date = table.Column<DateOnly>(type: "date", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tour_scenes", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_listing_attr_search",
                schema: "catalogue",
                table: "listing_attribute_values",
                columns: new[] { "attribute_key", "bool_value", "numeric_value" });

            migrationBuilder.CreateIndex(
                name: "ux_listing_attr_rev_key",
                schema: "catalogue",
                table: "listing_attribute_values",
                columns: new[] { "listing_id", "listing_revision", "attribute_key" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_listing_insight_listing_date",
                schema: "catalogue",
                table: "listing_insight_events",
                columns: new[] { "listing_id", "event_date" });

            migrationBuilder.CreateIndex(
                name: "ux_listing_insight_dedupe",
                schema: "catalogue",
                table: "listing_insight_events",
                column: "dedupe_key",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ux_listing_rental_terms_listing",
                schema: "catalogue",
                table: "listing_rental_terms",
                column: "listing_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_locality_pois_loc_cat",
                schema: "catalogue",
                table: "locality_pois",
                columns: new[] { "locality", "category" });

            migrationBuilder.CreateIndex(
                name: "ix_property_tours_listing_rev",
                schema: "catalogue",
                table: "property_tours",
                columns: new[] { "listing_id", "listing_revision" });

            migrationBuilder.CreateIndex(
                name: "ix_saved_req_profiles_user",
                schema: "catalogue",
                table: "saved_requirement_profiles",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_shortlist_comments_list_listing",
                schema: "catalogue",
                table: "shared_shortlist_comments",
                columns: new[] { "shortlist_id", "listing_id" });

            migrationBuilder.CreateIndex(
                name: "ux_shortlist_items_list_listing",
                schema: "catalogue",
                table: "shared_shortlist_items",
                columns: new[] { "shortlist_id", "listing_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_shortlist_members_list",
                schema: "catalogue",
                table: "shared_shortlist_members",
                column: "shortlist_id");

            migrationBuilder.CreateIndex(
                name: "ix_shared_shortlists_owner",
                schema: "catalogue",
                table: "shared_shortlists",
                column: "owner_user_id");

            migrationBuilder.CreateIndex(
                name: "ix_tour_hotspots_tour",
                schema: "catalogue",
                table: "tour_hotspots",
                column: "tour_id");

            migrationBuilder.CreateIndex(
                name: "ux_tour_scenes_order",
                schema: "catalogue",
                table: "tour_scenes",
                columns: new[] { "tour_id", "scene_order" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "listing_attribute_values",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "listing_insight_events",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "listing_rental_terms",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "locality_pois",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "property_tours",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "saved_requirement_profiles",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "shared_shortlist_comments",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "shared_shortlist_items",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "shared_shortlist_members",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "shared_shortlists",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "tour_hotspots",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "tour_scenes",
                schema: "catalogue");

            migrationBuilder.DropColumn(
                name: "capture_date",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "checksum_sha256",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "duration_seconds",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "has_captions",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "height_px",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "review_notes",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "review_status",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "reviewed_by_user_id",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "scan_status",
                schema: "catalogue",
                table: "media_assets");

            migrationBuilder.DropColumn(
                name: "width_px",
                schema: "catalogue",
                table: "media_assets");
        }
    }
}
