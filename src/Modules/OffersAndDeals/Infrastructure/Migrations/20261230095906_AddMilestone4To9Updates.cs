using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.OffersAndDeals.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddMilestone4To9Updates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "agreement_versions",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    deal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    revision_number = table.Column<int>(type: "integer", nullable: false),
                    template_code = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    owner_approved = table.Column<bool>(type: "boolean", nullable: false),
                    counterparty_approved = table.Column<bool>(type: "boolean", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_agreement_versions", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "external_funds_records",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    deal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    milestone_kind = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    amount_paise = table.Column<long>(type: "bigint", nullable: false),
                    amount_currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    masked_bank_reference = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_external_funds_records", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "handover_records",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    deal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    possession_date = table.Column<DateOnly>(type: "date", nullable: false),
                    meter_readings_json = table.Column<string>(type: "jsonb", nullable: false),
                    inventory_json = table.Column<string>(type: "jsonb", nullable: false),
                    owner_acknowledged = table.Column<bool>(type: "boolean", nullable: false),
                    counterparty_acknowledged = table.Column<bool>(type: "boolean", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_handover_records", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "legal_review_cases",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    deal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    assigned_advocate_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    conclusion = table.Column<int>(type: "integer", nullable: false),
                    findings_summary = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    reviewed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_legal_review_cases", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "loan_applications",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    deal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    buyer_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    lender_id = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    requested_amount_paise = table.Column<long>(type: "bigint", nullable: false),
                    requested_amount_currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    referral_disclosure_accepted = table.Column<bool>(type: "boolean", nullable: false),
                    status = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_loan_applications", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "rental_renewals",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    original_deal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    renewal_sequence = table.Column<int>(type: "integer", nullable: false),
                    new_monthly_rent_paise = table.Column<long>(type: "bigint", nullable: false),
                    new_monthly_rent_currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    term_start = table.Column<DateOnly>(type: "date", nullable: false),
                    term_end = table.Column<DateOnly>(type: "date", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_rental_renewals", x => x.id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "agreement_versions",
                schema: "deals");

            migrationBuilder.DropTable(
                name: "external_funds_records",
                schema: "deals");

            migrationBuilder.DropTable(
                name: "handover_records",
                schema: "deals");

            migrationBuilder.DropTable(
                name: "legal_review_cases",
                schema: "deals");

            migrationBuilder.DropTable(
                name: "loan_applications",
                schema: "deals");

            migrationBuilder.DropTable(
                name: "rental_renewals",
                schema: "deals");
        }
    }
}
