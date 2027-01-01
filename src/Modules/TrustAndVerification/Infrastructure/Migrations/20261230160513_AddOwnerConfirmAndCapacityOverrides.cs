using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.TrustAndVerification.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddOwnerConfirmAndCapacityOverrides : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "confirmed_listing_version",
                schema: "verification",
                table: "broker_risk_cases",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "owner_confirmed_at_utc",
                schema: "verification",
                table: "broker_risk_cases",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "owner_independently_confirmed",
                schema: "verification",
                table: "broker_risk_cases",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "representative_capacity_overrides",
                schema: "verification",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    representative_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    approved_max_properties = table.Column<int>(type: "integer", nullable: false),
                    reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    approved_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    approved_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_representative_capacity_overrides", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_rep_capacity_override_user",
                schema: "verification",
                table: "representative_capacity_overrides",
                column: "representative_user_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "representative_capacity_overrides",
                schema: "verification");

            migrationBuilder.DropColumn(
                name: "confirmed_listing_version",
                schema: "verification",
                table: "broker_risk_cases");

            migrationBuilder.DropColumn(
                name: "owner_confirmed_at_utc",
                schema: "verification",
                table: "broker_risk_cases");

            migrationBuilder.DropColumn(
                name: "owner_independently_confirmed",
                schema: "verification",
                table: "broker_risk_cases");
        }
    }
}
