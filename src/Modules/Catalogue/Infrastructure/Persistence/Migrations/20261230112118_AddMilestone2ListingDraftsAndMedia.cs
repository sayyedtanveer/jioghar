using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Catalogue.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddMilestone2ListingDraftsAndMedia : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "draft_payload_json",
                schema: "catalogue",
                table: "listings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "draft_step",
                schema: "catalogue",
                table: "listings",
                type: "integer",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.CreateTable(
                name: "listing_revisions",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    revision_number = table.Column<int>(type: "integer", nullable: false),
                    edited_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    change_summary = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    snapshot_json = table.Column<string>(type: "text", nullable: true),
                    recorded_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_listing_revisions", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "media_assets",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    listing_id = table.Column<Guid>(type: "uuid", nullable: false),
                    uploaded_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    private_object_key = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    media_kind = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    caption = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    is_cover = table.Column<bool>(type: "boolean", nullable: false),
                    uploaded_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_media_assets", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_listing_revisions_listing",
                schema: "catalogue",
                table: "listing_revisions",
                columns: new[] { "listing_id", "revision_number" });

            migrationBuilder.CreateIndex(
                name: "ix_media_assets_listing",
                schema: "catalogue",
                table: "media_assets",
                column: "listing_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "listing_revisions",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "media_assets",
                schema: "catalogue");

            migrationBuilder.DropColumn(
                name: "draft_payload_json",
                schema: "catalogue",
                table: "listings");

            migrationBuilder.DropColumn(
                name: "draft_step",
                schema: "catalogue",
                table: "listings");
        }
    }
}
