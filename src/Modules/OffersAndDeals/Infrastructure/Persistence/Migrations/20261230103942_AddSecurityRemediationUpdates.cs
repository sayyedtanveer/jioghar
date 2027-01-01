using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.OffersAndDeals.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddSecurityRemediationUpdates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "buyer_user_id",
                schema: "deals",
                table: "deals",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<Guid>(
                name: "owner_user_id",
                schema: "deals",
                table: "deals",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "buyer_user_id",
                schema: "deals",
                table: "deals");

            migrationBuilder.DropColumn(
                name: "owner_user_id",
                schema: "deals",
                table: "deals");
        }
    }
}
