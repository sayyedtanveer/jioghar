using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Documents.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddDocumentVersionCaseId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "case_id",
                schema: "documents",
                table: "document_versions",
                type: "uuid",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "case_id",
                schema: "documents",
                table: "document_versions");
        }
    }
}
