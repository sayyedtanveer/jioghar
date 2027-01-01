using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JioGhar.Modules.Configuration.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddV31PropertyAttributesAndMatchPolicy : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "match_policy_versions",
                schema: "configuration",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    policy_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    policy_version = table.Column<int>(type: "integer", nullable: false),
                    min_coverage_percent = table.Column<int>(type: "integer", nullable: false),
                    weights_json = table.Column<string>(type: "jsonb", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    published_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_match_policy_versions", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "property_attribute_definitions",
                schema: "configuration",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    attribute_key = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    definition_version = table.Column<int>(type: "integer", nullable: false),
                    display_name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    help_text = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    category = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    data_type = table.Column<int>(type: "integer", nullable: false),
                    unit = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    applicable_intents_json = table.Column<string>(type: "jsonb", nullable: false),
                    applicable_property_types_json = table.Column<string>(type: "jsonb", nullable: false),
                    applicable_zones_json = table.Column<string>(type: "jsonb", nullable: false),
                    allowed_options_json = table.Column<string>(type: "jsonb", nullable: false),
                    conditional_rule_json = table.Column<string>(type: "jsonb", nullable: true),
                    is_mandatory = table.Column<bool>(type: "boolean", nullable: false),
                    is_searchable = table.Column<bool>(type: "boolean", nullable: false),
                    is_facetable = table.Column<bool>(type: "boolean", nullable: false),
                    is_public = table.Column<bool>(type: "boolean", nullable: false),
                    display_order = table.Column<int>(type: "integer", nullable: false),
                    is_match_eligible = table.Column<bool>(type: "boolean", nullable: false),
                    match_weight = table.Column<int>(type: "integer", nullable: false),
                    min_numeric_value = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    max_numeric_value = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    requires_verified_evidence = table.Column<bool>(type: "boolean", nullable: false),
                    effective_from_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    effective_to_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    status = table.Column<int>(type: "integer", nullable: false),
                    created_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    reviewed_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    reviewed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    review_notes = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_property_attribute_definitions", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ux_match_policy_code_ver",
                schema: "configuration",
                table: "match_policy_versions",
                columns: new[] { "policy_code", "policy_version" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_prop_attr_pub_order",
                schema: "configuration",
                table: "property_attribute_definitions",
                columns: new[] { "status", "is_public", "display_order" });

            migrationBuilder.CreateIndex(
                name: "ux_prop_attr_key_ver",
                schema: "configuration",
                table: "property_attribute_definitions",
                columns: new[] { "attribute_key", "definition_version" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "match_policy_versions",
                schema: "configuration");

            migrationBuilder.DropTable(
                name: "property_attribute_definitions",
                schema: "configuration");
        }
    }
}
