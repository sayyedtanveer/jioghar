using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.OffersAndDeals.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSocietyConfigsAndTransferItems : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "society_configs",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    society_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    society_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    transfer_fee_paise = table.Column<long>(type: "bigint", nullable: false),
                    timeline_days = table.Column<int>(type: "integer", nullable: false),
                    requirements_json = table.Column<string>(type: "jsonb", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_society_configs", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "society_transfer_items",
                schema: "deals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    deal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    document_code = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    rejection_reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_society_transfer_items", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ux_society_configs_code",
                schema: "deals",
                table: "society_configs",
                column: "society_code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_society_transfer_items_deal",
                schema: "deals",
                table: "society_transfer_items",
                column: "deal_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "society_configs",
                schema: "deals");

            migrationBuilder.DropTable(
                name: "society_transfer_items",
                schema: "deals");
        }
    }
}
