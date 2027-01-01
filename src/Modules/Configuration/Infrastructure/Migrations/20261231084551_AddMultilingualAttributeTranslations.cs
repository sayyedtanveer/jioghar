using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Configuration.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddMultilingualAttributeTranslations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "translations_json",
                schema: "configuration",
                table: "property_attribute_definitions",
                type: "jsonb",
                nullable: false,
                defaultValue: "{}");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "translations_json",
                schema: "configuration",
                table: "property_attribute_definitions");
        }
    }
}
