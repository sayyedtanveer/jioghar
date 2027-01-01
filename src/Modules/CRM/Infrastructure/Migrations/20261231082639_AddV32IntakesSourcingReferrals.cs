using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.CRM.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddV32IntakesSourcingReferrals : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "demand_sourcing_cases",
                schema: "crm",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    customer_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    profile_id = table.Column<Guid>(type: "uuid", nullable: true),
                    transaction_intent = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    localities_json = table.Column<string>(type: "jsonb", nullable: false),
                    min_budget_paise = table.Column<long>(type: "bigint", nullable: true),
                    max_budget_paise = table.Column<long>(type: "bigint", nullable: false),
                    configuration = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    desired_timing = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    contact_preference = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    assigned_rm_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    priority = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false),
                    next_follow_up_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    linked_listing_ids_json = table.Column<string>(type: "jsonb", nullable: true),
                    outcome_reason = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: true),
                    consent_recorded = table.Column<bool>(type: "boolean", nullable: false),
                    idempotency_key = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_demand_sourcing_cases", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "owner_intakes",
                schema: "crm",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    owner_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    verified_contact = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    transaction_intent = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    locality = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    pincode = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    configuration = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    indicative_amount_paise = table.Column<long>(type: "bigint", nullable: false),
                    assistance_requested = table.Column<bool>(type: "boolean", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    assigned_staff_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    linked_listing_id = table.Column<Guid>(type: "uuid", nullable: true),
                    source_channel = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    campaign_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    next_action = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    follow_up_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    outcome_notes = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    consent_recorded = table.Column<bool>(type: "boolean", nullable: false),
                    idempotency_key = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_owner_intakes", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "owner_referrals",
                schema: "crm",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    referrer_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    referral_code = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    referred_contact = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                    referred_owner_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    linked_intake_id = table.Column<Guid>(type: "uuid", nullable: true),
                    linked_listing_id = table.Column<Guid>(type: "uuid", nullable: true),
                    status = table.Column<int>(type: "integer", nullable: false),
                    reward_approved_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_owner_referrals", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ux_demand_sourcing_idem",
                schema: "crm",
                table: "demand_sourcing_cases",
                column: "idempotency_key",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ux_owner_intakes_idem",
                schema: "crm",
                table: "owner_intakes",
                column: "idempotency_key",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ux_owner_referrals_code",
                schema: "crm",
                table: "owner_referrals",
                column: "referral_code",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "demand_sourcing_cases",
                schema: "crm");

            migrationBuilder.DropTable(
                name: "owner_intakes",
                schema: "crm");

            migrationBuilder.DropTable(
                name: "owner_referrals",
                schema: "crm");
        }
    }
}
