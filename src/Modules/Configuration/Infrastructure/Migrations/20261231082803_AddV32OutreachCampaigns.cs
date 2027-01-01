using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Configuration.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddV32OutreachCampaigns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "campaign_attribution_events",
                schema: "configuration",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    campaign_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    touch_type = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false),
                    channel = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    actor_key = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    dedupe_key = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    occurred_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_campaign_attribution_events", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "outreach_campaigns",
                schema: "configuration",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    campaign_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    society_name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    service_zone_code = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    permission_evidence_ref = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    channel = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    landing_route = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    promotion_quota = table.Column<int>(type: "integer", nullable: false),
                    claims_count = table.Column<int>(type: "integer", nullable: false),
                    budget_paise = table.Column<long>(type: "bigint", nullable: false),
                    effective_from_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    effective_to_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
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
                    table.PrimaryKey("PK_outreach_campaigns", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ux_campaign_attr_dedupe",
                schema: "configuration",
                table: "campaign_attribution_events",
                column: "dedupe_key",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ux_outreach_campaigns_code",
                schema: "configuration",
                table: "outreach_campaigns",
                column: "campaign_code",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "campaign_attribution_events",
                schema: "configuration");

            migrationBuilder.DropTable(
                name: "outreach_campaigns",
                schema: "configuration");
        }
    }
}
