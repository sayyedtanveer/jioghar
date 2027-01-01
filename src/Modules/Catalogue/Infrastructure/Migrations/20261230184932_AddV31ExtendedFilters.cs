using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Catalogue.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddV31ExtendedFilters : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "amenities_json",
                schema: "catalogue",
                table: "listing_rental_terms",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "has_ramp",
                schema: "catalogue",
                table: "listing_rental_terms",
                type: "boolean",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "parking_type",
                schema: "catalogue",
                table: "listing_rental_terms",
                type: "character varying(24)",
                maxLength: 24,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "amenities_json",
                schema: "catalogue",
                table: "listing_rental_terms");

            migrationBuilder.DropColumn(
                name: "has_ramp",
                schema: "catalogue",
                table: "listing_rental_terms");

            migrationBuilder.DropColumn(
                name: "parking_type",
                schema: "catalogue",
                table: "listing_rental_terms");
        }
    }
}
