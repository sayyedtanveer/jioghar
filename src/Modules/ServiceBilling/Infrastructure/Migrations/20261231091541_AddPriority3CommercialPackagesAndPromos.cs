using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.ServiceBilling.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPriority3CommercialPackagesAndPromos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "additional_charges_json",
                schema: "billing",
                table: "service_plans",
                type: "jsonb",
                nullable: false,
                defaultValue: "[]");

            migrationBuilder.AddColumn<string>(
                name: "cancellation_policy",
                schema: "billing",
                table: "service_plans",
                type: "character varying(400)",
                maxLength: 400,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "effective_from_utc",
                schema: "billing",
                table: "service_plans",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "effective_to_utc",
                schema: "billing",
                table: "service_plans",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "entitlements_json",
                schema: "billing",
                table: "service_plans",
                type: "jsonb",
                nullable: false,
                defaultValue: "[]");

            migrationBuilder.AddColumn<bool>(
                name: "is_free_tier",
                schema: "billing",
                table: "service_plans",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "is_retired",
                schema: "billing",
                table: "service_plans",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "refund_policy",
                schema: "billing",
                table: "service_plans",
                type: "character varying(400)",
                maxLength: 400,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "visit_allowance",
                schema: "billing",
                table: "service_plans",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "commercial_promo_rules",
                schema: "billing",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    promo_code = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    description = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: false),
                    discount_percent = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    max_discount_paise = table.Column<long>(type: "bigint", nullable: false),
                    usage_quota = table.Column<int>(type: "integer", nullable: false),
                    used_count = table.Column<int>(type: "integer", nullable: false),
                    effective_from_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    effective_to_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    approved_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_commercial_promo_rules", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ux_commercial_promo_code",
                schema: "billing",
                table: "commercial_promo_rules",
                column: "promo_code",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "commercial_promo_rules",
                schema: "billing");

            migrationBuilder.DropColumn(
                name: "additional_charges_json",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "cancellation_policy",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "effective_from_utc",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "effective_to_utc",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "entitlements_json",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "is_free_tier",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "is_retired",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "refund_policy",
                schema: "billing",
                table: "service_plans");

            migrationBuilder.DropColumn(
                name: "visit_allowance",
                schema: "billing",
                table: "service_plans");
        }
    }
}
