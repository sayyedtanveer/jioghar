using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Catalogue.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "catalogue");

            migrationBuilder.CreateTable(
                name: "listings",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    property_id = table.Column<Guid>(type: "uuid", nullable: false),
                    transaction_type = table.Column<int>(type: "integer", nullable: false),
                    asking_amount_paise = table.Column<long>(type: "bigint", nullable: false),
                    asking_amount_currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    monthly_maintenance_paise = table.Column<long>(type: "bigint", nullable: true),
                    monthly_maintenance_currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: true),
                    security_deposit_paise = table.Column<long>(type: "bigint", nullable: true),
                    security_deposit_currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: true),
                    headline = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    owner_approved_current_revision = table.Column<bool>(type: "boolean", nullable: false),
                    verification_gate_passed = table.Column<bool>(type: "boolean", nullable: false),
                    broker_risk_cleared = table.Column<bool>(type: "boolean", nullable: false),
                    availability_confirmed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_listings", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "properties",
                schema: "catalogue",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    building_or_society_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    locality = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    pincode = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    private_unit_number = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    category = table.Column<int>(type: "integer", nullable: false),
                    area_value = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    area_basis = table.Column<int>(type: "integer", nullable: false),
                    area_unit = table.Column<int>(type: "integer", nullable: false),
                    approx_latitude = table.Column<double>(type: "double precision", nullable: false),
                    approx_longitude = table.Column<double>(type: "double precision", nullable: false),
                    primary_owner_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_properties", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_listings_status_type",
                schema: "catalogue",
                table: "listings",
                columns: new[] { "status", "transaction_type" });

            migrationBuilder.CreateIndex(
                name: "ix_properties_duplicate_lookup",
                schema: "catalogue",
                table: "properties",
                columns: new[] { "pincode", "building_or_society_name", "private_unit_number" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "listings",
                schema: "catalogue");

            migrationBuilder.DropTable(
                name: "properties",
                schema: "catalogue");
        }
    }
}
