using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Support.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddMilestone9SupportAssignment : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "assigned_staff_user_id",
                schema: "support",
                table: "tickets",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "resolution_notes",
                schema: "support",
                table: "tickets",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "assigned_staff_user_id",
                schema: "support",
                table: "tickets");

            migrationBuilder.DropColumn(
                name: "resolution_notes",
                schema: "support",
                table: "tickets");
        }
    }
}
